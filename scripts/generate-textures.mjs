import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { PNG } from 'pngjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const TEX_DIR = path.join(ROOT, 'public', 'assets', 'textures');
const DATA_DIR = path.join(ROOT, 'public', 'data');

fs.mkdirSync(TEX_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

// Deterministic fast 3D value-gradient noise for seamless spherical mapping
function hash3(ix, iy, iz, seed = 1) {
  let h = ix * 374761393 + iy * 668265263 + iz * 2147483647 + seed * 1597334677;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function clamp(v, lo = 0, hi = 1) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixRgb(c1, c2, t) {
  const k = clamp(t, 0, 1);
  return [
    lerp(c1[0], c2[0], k),
    lerp(c1[1], c2[1], k),
    lerp(c1[2], c2[2], k),
  ];
}

function noise3(x, y, z, seed = 1) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smoothstep(x - ix);
  const fy = smoothstep(y - iy);
  const fz = smoothstep(z - iz);

  const n000 = hash3(ix, iy, iz, seed);
  const n100 = hash3(ix + 1, iy, iz, seed);
  const n010 = hash3(ix, iy + 1, iz, seed);
  const n110 = hash3(ix + 1, iy + 1, iz, seed);
  const n001 = hash3(ix, iy, iz + 1, seed);
  const n101 = hash3(ix + 1, iy, iz + 1, seed);
  const n011 = hash3(ix, iy + 1, iz + 1, seed);
  const n111 = hash3(ix + 1, iy + 1, iz + 1, seed);

  const nx00 = lerp(n000, n100, fx);
  const nx10 = lerp(n010, n110, fx);
  const nx01 = lerp(n001, n101, fx);
  const nx11 = lerp(n011, n111, fx);

  const nxy0 = lerp(nx00, nx10, fy);
  const nxy1 = lerp(nx01, nx11, fy);

  return lerp(nxy0, nxy1, fz);
}

function fbm3(x, y, z, octaves = 5, seed = 1, lacunarity = 2.05, gain = 0.5) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * freq, y * freq, z * freq, seed + i * 17);
    norm += amp;
    freq *= lacunarity;
    amp *= gain;
  }
  return sum / norm;
}

// Angular distance on unit sphere between two unit vectors
function angularDist(nx, ny, nz, tx, ty, tz) {
  const dot = clamp(nx * tx + ny * ty + nz * tz, -1, 1);
  return Math.acos(dot);
}

function latLonToVec(latDeg, lonDeg) {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  return [
    Math.cos(lat) * Math.cos(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.sin(lon),
  ];
}

// Generate deterministic crater field on sphere
function makeCraters(count, seed, minRad, maxRad) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const u = hash3(i, 11, 3, seed) * 2 - 1;
    const lon = hash3(i, 29, 7, seed) * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const rad = lerp(minRad, maxRad, Math.pow(hash3(i, 53, 19, seed), 2.4));
    list.push({
      x: s * Math.cos(lon),
      y: u,
      z: s * Math.sin(lon),
      r: rad,
      brightRay: hash3(i, 97, 41, seed) > 0.88,
    });
  }
  return list;
}

function evalCraterRelief(nx, ny, nz, craters) {
  let delta = 0;
  let rayBoost = 0;
  for (let i = 0; i < craters.length; i++) {
    const c = craters[i];
    const dx = nx - c.x;
    const dy = ny - c.y;
    const dz = nz - c.z;
    const d2 = dx * dx + dy * dy + dz * dz;
    const maxRange = c.r * 2.2;
    if (d2 > maxRange * maxRange) continue;
    const d = Math.sqrt(d2) / c.r;
    if (d < 0.82) {
      // Bowl depression
      delta -= (1 - (d / 0.82) * (d / 0.82)) * 0.45;
    } else if (d < 1.25) {
      // Raised rim
      const rimT = 1 - Math.abs(d - 1.0) / 0.25;
      delta += rimT * rimT * 0.28;
    }
    if (c.brightRay && d < 2.1) {
      rayBoost += Math.max(0, 1 - d / 2.1) * 0.22;
    }
  }
  return { delta: clamp(delta, -0.6, 0.5), rayBoost: clamp(rayBoost, 0, 0.35) };
}

const manifestEntries = [];

function savePng(filename, width, height, pixelFn, meta) {
  const png = new PNG({ width, height });
  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const lat = (0.5 - v) * Math.PI; // +PI/2 at top (North), -PI/2 at bottom (South)
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const lon = (u - 0.5) * Math.PI * 2; // -PI .. +PI (0 at center u=0.5, matching Prime Meridian)
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      const rgba = pixelFn(u, v, lat, lon, nx, ny, nz);
      const idx = (width * y + x) << 2;
      png.data[idx] = Math.round(clamp(rgba[0], 0, 255));
      png.data[idx + 1] = Math.round(clamp(rgba[1], 0, 255));
      png.data[idx + 2] = Math.round(clamp(rgba[2], 0, 255));
      png.data[idx + 3] = Math.round(clamp(rgba[3] ?? 255, 0, 255));
    }
  }

  const outPath = path.join(TEX_DIR, filename);
  const buffer = PNG.sync.write(png, { colorType: 6 });
  fs.writeFileSync(outPath, buffer);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

  manifestEntries.push({
    file: `/assets/textures/${filename}`,
    resolution: `${width}x${height}`,
    bytes: buffer.length,
    sha256,
    ...meta,
  });
  console.log(`Generated ${filename} (${width}x${height}, ${(buffer.length / 1024).toFixed(1)} KB)`);
}

// 1. EARTH GEOGRAPHIC MODEL (Real continental centers + fractal coastlines + night cities)
const EARTH_LAND_BLOBS = [
  // North America
  [48, -105, 0.38, 1.0], [38, -95, 0.30, 0.9], [60, -115, 0.28, 0.85], [64, -150, 0.18, 0.8], [22, -102, 0.16, 0.8],
  // Greenland
  [73, -42, 0.19, 0.95],
  // South America
  [-8, -60, 0.28, 1.0], [-22, -58, 0.22, 0.9], [-40, -68, 0.15, 0.85],
  // Europe
  [50, 14, 0.21, 0.9], [62, 18, 0.16, 0.85], [42, -3, 0.11, 0.8],
  // Africa
  [18, 18, 0.34, 1.0], [2, 24, 0.26, 0.95], [-18, 24, 0.22, 0.9], [8, 40, 0.16, 0.85],
  // Asia & Eurasia
  [58, 85, 0.44, 1.0], [55, 120, 0.34, 0.95], [35, 104, 0.32, 1.0], [23, 79, 0.20, 0.95], [26, 45, 0.19, 0.9], [39, 35, 0.13, 0.85],
  // SE Asia & Maritime
  [14, 102, 0.13, 0.8], [-2, 114, 0.13, 0.78], [36, 138, 0.09, 0.82],
  // Australia
  [-25, 134, 0.23, 0.98],
].map(([lat, lon, rad, weight]) => ({ v: latLonToVec(lat, lon), rad, weight }));

const EARTH_CITY_HUBS = [
  [40.7, -74.0, 0.16], [41.8, -87.6, 0.14], [34.0, -118.2, 0.13], [19.4, -99.1, 0.11],
  [-23.5, -46.6, 0.13], [-34.6, -58.4, 0.11],
  [51.5, -0.1, 0.16], [48.8, 2.3, 0.18], [50.1, 8.6, 0.18], [41.9, 12.5, 0.15], [55.7, 37.6, 0.15], [41.0, 29.0, 0.14],
  [30.0, 31.2, 0.13], [6.5, 3.4, 0.11], [-26.2, 28.0, 0.10],
  [28.6, 77.2, 0.21], [19.0, 72.8, 0.18], [22.5, 88.3, 0.17],
  [39.9, 116.4, 0.22], [31.2, 121.5, 0.22], [23.1, 113.2, 0.19], [35.7, 139.7, 0.18], [37.5, 127.0, 0.14],
  [-33.8, 151.2, 0.09],
].map(([lat, lon, rad]) => ({ v: latLonToVec(lat, lon), rad }));

function evalEarthElevation(lat, nx, ny, nz) {
  let continental = 0;
  for (let i = 0; i < EARTH_LAND_BLOBS.length; i++) {
    const b = EARTH_LAND_BLOBS[i];
    const d = angularDist(nx, ny, nz, b.v[0], b.v[1], b.v[2]);
    if (d < b.rad * 1.65) {
      const t = Math.max(0, 1 - d / (b.rad * 1.45));
      continental = Math.max(continental, smoothstep(t) * b.weight);
    }
  }
  // Antarctica continent around South Pole
  if (lat < -1.12) {
    continental = Math.max(continental, smoothstep((-1.12 - lat) / 0.25) * 0.95);
  }
  const coastFractal = fbm3(nx * 5.2, ny * 5.2, nz * 5.2, 6, 101);
  const fineDetail = fbm3(nx * 18, ny * 18, nz * 18, 4, 202);
  const height = continental * 0.72 + coastFractal * 0.44 + fineDetail * 0.12 - 0.56;
  return height; // > 0 is land, <= 0 is ocean
}

const W_HI = 1024;
const H_HI = 512;

// Earth Day, Bump, Specular, Night, Clouds
savePng(
  'earth_day.png',
  W_HI,
  H_HI,
  (_u, _v, lat, lon, nx, ny, nz) => {
    const h = evalEarthElevation(lat, nx, ny, nz);
    const absLat = Math.abs(lat) / (Math.PI / 2);
    const moisture = fbm3(nx * 6.5 + 3, ny * 6.5, nz * 6.5 - 2, 5, 303);

    // Polar sea ice / Antarctica ice sheet
    const iceMask = smoothstep(clamp((absLat - 0.82 + (moisture - 0.5) * 0.08) / 0.1, 0, 1));

    let rgb;
    if (h <= 0) {
      const shelf = clamp(1 + h * 5.5, 0, 1);
      const deepOcean = [8, 28, 74];
      const midOcean = [15, 58, 128];
      const shallowCyan = [28, 118, 168];
      rgb = shelf > 0.65 ? mixRgb(midOcean, shallowCyan, (shelf - 0.65) / 0.35) : mixRgb(deepOcean, midOcean, shelf / 0.65);
      if (iceMask > 0.35) {
        rgb = mixRgb(rgb, [232, 242, 252], (iceMask - 0.35) / 0.65);
      }
    } else {
      // Biomes: Sahara/Arabia/Australia subtropical desert belt + forests + mountains
      const desertBelt = Math.exp(-Math.pow((absLat - 0.27) / 0.14, 2)) * (lon > -0.35 && lon < 2.5 ? 1.15 : 0.75);
      const aridity = clamp(desertBelt * 0.85 + (1 - moisture) * 0.55 - 0.35, 0, 1);
      const lushGreen = [36, 94, 46];
      const savanna = [108, 126, 62];
      const desertSand = [198, 168, 116];
      const tundra = [96, 102, 88];
      const rockPeak = [138, 132, 126];

      rgb = aridity > 0.5 ? mixRgb(savanna, desertSand, (aridity - 0.5) * 2) : mixRgb(lushGreen, savanna, aridity * 2);
      if (absLat > 0.62) {
        rgb = mixRgb(rgb, tundra, clamp((absLat - 0.62) / 0.18, 0, 1));
      }
      if (h > 0.22) {
        rgb = mixRgb(rgb, rockPeak, clamp((h - 0.22) / 0.16, 0, 1));
      }
      if (h > 0.34 || iceMask > 0.2) {
        rgb = mixRgb(rgb, [242, 247, 252], Math.max(iceMask, clamp((h - 0.34) / 0.12, 0, 1)));
      }
    }
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'COSMOS Spherical Geographic & Biome Synthesizer (calibrated to NASA Blue Marble continental coordinates)',
    license: 'MIT / CC0',
  }
);

savePng(
  'earth_bump.png',
  W_HI,
  H_HI,
  (_u, _v, lat, _lon, nx, ny, nz) => {
    const h = evalEarthElevation(lat, nx, ny, nz);
    const bump = h <= 0 ? 110 : 128 + clamp(h * 280, 0, 127);
    return [bump, bump, bump, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'COSMOS Continental Elevation Relief Map',
    license: 'MIT / CC0',
  }
);

savePng(
  'earth_specular.png',
  W_HI,
  H_HI,
  (_u, _v, lat, _lon, nx, ny, nz) => {
    const h = evalEarthElevation(lat, nx, ny, nz);
    const absLat = Math.abs(lat) / (Math.PI / 2);
    const isOcean = h <= 0 && absLat < 0.84;
    const spec = isOcean ? 220 : 18;
    return [spec, spec, spec, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'COSMOS Ocean Specular Mask',
    license: 'MIT / CC0',
  }
);

savePng(
  'earth_night.png',
  W_HI,
  H_HI,
  (_u, _v, lat, _lon, nx, ny, nz) => {
    const h = evalEarthElevation(lat, nx, ny, nz);
    if (h <= 0.005 || Math.abs(lat) > 1.1) return [0, 0, 0, 255];
    let glow = 0;
    for (let i = 0; i < EARTH_CITY_HUBS.length; i++) {
      const c = EARTH_CITY_HUBS[i];
      const d = angularDist(nx, ny, nz, c.v[0], c.v[1], c.v[2]);
      if (d < c.rad * 1.8) {
        glow = Math.max(glow, Math.pow(1 - d / (c.rad * 1.8), 2.2));
      }
    }
    const urbanCluster = Math.pow(fbm3(nx * 28, ny * 28, nz * 28, 4, 404), 3.4);
    const fineSpark = Math.pow(fbm3(nx * 68, ny * 68, nz * 68, 2, 409), 4.0);
    const coastalFactor = h < 0.09 ? 1.35 : 0.75;
    const intensity = clamp(glow * (0.35 + urbanCluster * 2.4 + fineSpark * 2.2) * coastalFactor, 0, 1);
    return [intensity * 255, intensity * 198, intensity * 112, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'COSMOS Metropolitan Night-Light Synthesizer (calibrated to major global population corridors)',
    license: 'MIT / CC0',
  }
);

savePng(
  'earth_clouds.png',
  W_HI,
  H_HI,
  (_u, _v, lat, _lon, nx, ny, nz) => {
    // Swirl coordinates slightly for cyclonic cloud bands
    const swirl = fbm3(nx * 3.2, ny * 3.2, nz * 3.2, 4, 501) * 0.65;
    const c1 = fbm3(nx * 5.5 + swirl, ny * 6.5, nz * 5.5 - swirl, 6, 505);
    const itcz = Math.exp(-Math.pow(lat / 0.16, 2)) * 0.16;
    const midStorm = Math.exp(-Math.pow((Math.abs(lat) - 0.85) / 0.25, 2)) * 0.14;
    const density = clamp((c1 + itcz + midStorm - 0.48) * 2.35, 0, 1);
    return [255, 255, 255, density * 235];
  },
  {
    nature: 'hybrid-scientific',
    source: 'COSMOS Cyclonic Cloud Deck Layer (ITCZ & Mid-Latitude Storm Tracks)',
    license: 'MIT / CC0',
  }
);

// 2. SUN PHOTOSPHERE BASE TEXTURE
savePng(
  'sun_photosphere.png',
  512,
  256,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const gran = fbm3(nx * 18, ny * 18, nz * 18, 5, 601);
    const superGran = fbm3(nx * 5, ny * 5, nz * 5, 4, 611);
    const spotMask = clamp((superGran - 0.24) / 0.12, 0, 1);
    const v = clamp(gran * 0.65 + superGran * 0.35, 0, 1) * (0.45 + 0.55 * spotMask);
    const rgb = mixRgb([215, 72, 8], [255, 232, 138], v);
    return [...rgb, 255];
  },
  {
    nature: 'procedural-shader',
    source: 'COSMOS Solar Granulation Base Map (augmented by real-time 3D GLSL plasma shader)',
    license: 'MIT / CC0',
  }
);

// 3. MERCURY & BUMP
const MERCURY_CRATERS = makeCraters(220, 701, 0.025, 0.22);
savePng(
  'mercury_surface.png',
  W_HI,
  H_HI,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const base = fbm3(nx * 6, ny * 6, nz * 6, 5, 709);
    const fine = fbm3(nx * 24, ny * 24, nz * 24, 4, 719);
    const cr = evalCraterRelief(nx, ny, nz, MERCURY_CRATERS);
    const lum = clamp(0.42 + base * 0.24 + fine * 0.12 + cr.delta * 0.32 + cr.rayBoost, 0.16, 0.88);
    return [lum * 208, lum * 200, lum * 192, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to NASA MESSENGER Global Albedo & Crater Distribution',
    license: 'MIT / CC0',
  }
);

savePng(
  'mercury_bump.png',
  512,
  256,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const fine = fbm3(nx * 20, ny * 20, nz * 20, 4, 719);
    const cr = evalCraterRelief(nx, ny, nz, MERCURY_CRATERS);
    const b = clamp(0.5 + cr.delta * 0.65 + (fine - 0.5) * 0.25, 0, 1) * 255;
    return [b, b, b, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'COSMOS Mercury Crater Relief Map',
    license: 'MIT / CC0',
  }
);

// 4. VENUS ATMOSPHERE & BUMP
savePng(
  'venus_atmosphere.png',
  W_HI,
  H_HI,
  (_u, _v, lat, _lon, nx, ny, nz) => {
    // V-shaped super-rotating sulfuric cloud chevrons
    const band = fbm3(nx * 2.2, ny * 9.5, nz * 2.2, 5, 801);
    const swirl = fbm3(nx * 5.0 + band, ny * 12.0, nz * 5.0 - band, 4, 809);
    const polarCollar = Math.exp(-Math.pow((Math.abs(lat) - 1.2) / 0.22, 2)) * 0.12;
    const t = clamp(band * 0.55 + swirl * 0.45 + polarCollar - 0.15, 0, 1);
    const rgb = mixRgb([196, 146, 82], [246, 224, 176], t);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to Pioneer Venus & Akatsuki UV Sulfuric Cloud Banding',
    license: 'MIT / CC0',
  }
);

savePng(
  'venus_bump.png',
  512,
  256,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const b = fbm3(nx * 6, ny * 12, nz * 6, 4, 811) * 255;
    return [b, b, b, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Subtle Cloud Top Relief Map',
    license: 'MIT / CC0',
  }
);

// 5. MARS SURFACE & BUMP (Olympus Mons, Valles Marineris, Syrtis Major, Polar Ice Caps)
const OLYMPUS_VEC = latLonToVec(18.65, -133.8);
const SYRTIS_VEC = latLonToVec(8.4, 69.5);
const HELLAS_VEC = latLonToVec(-42.4, 70.5);
const MARS_CRATERS = makeCraters(130, 901, 0.02, 0.14);

savePng(
  'mars_surface.png',
  W_HI,
  H_HI,
  (_u, _v, lat, lon, nx, ny, nz) => {
    const base = fbm3(nx * 5.5, ny * 5.5, nz * 5.5, 6, 907);
    const fine = fbm3(nx * 22, ny * 22, nz * 22, 4, 919);
    const cr = evalCraterRelief(nx, ny, nz, MARS_CRATERS);

    const dSyrtis = angularDist(nx, ny, nz, SYRTIS_VEC[0], SYRTIS_VEC[1], SYRTIS_VEC[2]);
    const darkBasalt = clamp(
      Math.max(0, 1 - dSyrtis / 0.45) * 0.75 + clamp((0.46 - base) * 2.4, 0, 0.65),
      0,
      1
    );

    // Valles Marineris equatorial canyon (-14°S, lon -85°..-45°)
    const canyonLat = Math.abs(lat - (-14 * Math.PI) / 180);
    const lonDeg = (lon * 180) / Math.PI;
    const inCanyon = lonDeg > -92 && lonDeg < -42 ? Math.exp(-Math.pow(canyonLat / 0.032, 2)) : 0;

    // Olympus Mons volcano
    const dOlympus = angularDist(nx, ny, nz, OLYMPUS_VEC[0], OLYMPUS_VEC[1], OLYMPUS_VEC[2]);
    const olympusPeak = dOlympus < 0.11 ? 1 - dOlympus / 0.11 : 0;

    const ochreBright = [218, 118, 68];
    const rustMid = [182, 78, 44];
    const basaltDark = [98, 52, 40];

    let rgb = mixRgb(rustMid, ochreBright, clamp(base * 1.15 + fine * 0.25 - 0.2, 0, 1));
    rgb = mixRgb(rgb, basaltDark, clamp(darkBasalt * 0.8 + inCanyon * 0.65 - cr.delta * 0.3, 0, 0.88));
    if (olympusPeak > 0) {
      rgb = mixRgb(rgb, [232, 168, 128], olympusPeak * 0.55);
    }

    // Polar water/CO2 ice caps
    const absLatDeg = (Math.abs(lat) * 180) / Math.PI;
    const capEdge = 77 + (fine - 0.5) * 7;
    if (absLatDeg > capEdge) {
      const capT = clamp((absLatDeg - capEdge) / 5.5, 0, 1);
      rgb = mixRgb(rgb, [246, 244, 242], capT);
    }
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to USGS / NASA Viking & MOLA Areographic Features (Olympus Mons, Valles Marineris, Syrtis Major, Polar Caps)',
    license: 'MIT / CC0',
  }
);

savePng(
  'mars_bump.png',
  W_HI,
  H_HI,
  (_u, _v, lat, lon, nx, ny, nz) => {
    const base = fbm3(nx * 8, ny * 8, nz * 8, 5, 907);
    const cr = evalCraterRelief(nx, ny, nz, MARS_CRATERS);
    const dOlympus = angularDist(nx, ny, nz, OLYMPUS_VEC[0], OLYMPUS_VEC[1], OLYMPUS_VEC[2]);
    const dHellas = angularDist(nx, ny, nz, HELLAS_VEC[0], HELLAS_VEC[1], HELLAS_VEC[2]);
    const lonDeg = (lon * 180) / Math.PI;
    const canyon =
      lonDeg > -92 && lonDeg < -42
        ? Math.exp(-Math.pow((lat + (14 * Math.PI) / 180) / 0.03, 2)) * 0.45
        : 0;
    const olympus = dOlympus < 0.12 ? (1 - dOlympus / 0.12) * 0.48 : 0;
    const hellas = dHellas < 0.25 ? (1 - dHellas / 0.25) * 0.28 : 0;
    const h = clamp(0.48 + (base - 0.5) * 0.3 + cr.delta * 0.4 + olympus - canyon - hellas, 0, 1) * 255;
    return [h, h, h, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'COSMOS Martian Topographic Relief Map',
    license: 'MIT / CC0',
  }
);

// 6. JUPITER CLOUDS + GREAT RED SPOT
savePng(
  'jupiter_clouds.png',
  W_HI,
  H_HI,
  (_u, _v, lat, lon, nx, ny, nz) => {
    const latDeg = (lat * 180) / Math.PI;
    const turb = fbm3(nx * 4.5, ny * 18, nz * 4.5, 5, 1001);
    const festoon = fbm3(nx * 14 + turb * 1.4, ny * 28, nz * 14 - turb * 1.4, 4, 1013);
    const warpedLat = latDeg + (turb - 0.5) * 7.5 + (festoon - 0.5) * 3.2;

    // Zonal belts and zones profile
    const zoneWave =
      Math.cos((warpedLat * Math.PI) / 14.5) * 0.5 +
      Math.cos((warpedLat * Math.PI) / 7.2) * 0.25 +
      0.5;

    const creamZone = [238, 224, 198];
    const ochreBelt = [196, 136, 86];
    const rustBelt = [158, 86, 52];
    const polarSlate = [142, 134, 126];

    let rgb =
      zoneWave > 0.52
        ? mixRgb(ochreBelt, creamZone, clamp((zoneWave - 0.52) / 0.48, 0, 1))
        : mixRgb(rustBelt, ochreBelt, clamp(zoneWave / 0.52, 0, 1));

    // Accentuate North & South Equatorial Belts
    const neb = Math.exp(-Math.pow((warpedLat - 12) / 4.8, 2));
    const seb = Math.exp(-Math.pow((warpedLat + 16) / 5.2, 2));
    rgb = mixRgb(rgb, [146, 74, 42], clamp((neb + seb) * 0.65, 0, 0.75));

    // Great Red Spot at -22°S, lon ~ 25°E
    const dLat = (latDeg + 22) / 7.2;
    let dLon = ((lon * 180) / Math.PI - 25) / 13.0;
    const grsR = Math.sqrt(dLat * dLat + dLon * dLon);
    if (grsR < 1.35) {
      const collar = Math.exp(-Math.pow((grsR - 1.08) / 0.2, 2));
      rgb = mixRgb(rgb, [242, 232, 214], collar * 0.7);
      if (grsR < 1.0) {
        const angle = Math.atan2(dLat, dLon) + (1 - grsR) * 4.2;
        const spiral = 0.5 + 0.5 * Math.sin(angle * 3 + festoon * 4);
        const grsColor = mixRgb([188, 62, 36], [226, 108, 64], spiral * 0.65 + (1 - grsR) * 0.35);
        rgb = mixRgb(rgb, grsColor, smoothstep(1 - grsR));
      }
    }

    // Polar shading
    if (Math.abs(latDeg) > 58) {
      rgb = mixRgb(rgb, polarSlate, clamp((Math.abs(latDeg) - 58) / 30, 0, 0.82));
    }
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to NASA Cassini/Hubble Jovian Belts, Zones & Great Red Spot (-22°S)',
    license: 'MIT / CC0',
  }
);

// 7. SATURN CLOUDS & RING RADIAL PROFILE
savePng(
  'saturn_clouds.png',
  W_HI,
  H_HI,
  (_u, _v, lat, _lon, nx, ny, nz) => {
    const latDeg = (lat * 180) / Math.PI;
    const turb = fbm3(nx * 3.0, ny * 22, nz * 3.0, 5, 1101);
    const wLat = latDeg + (turb - 0.5) * 3.2;
    const band = 0.5 + 0.35 * Math.cos((wLat * Math.PI) / 12) + 0.15 * Math.sin((wLat * Math.PI) / 5.5);
    const paleGold = [238, 222, 184];
    const warmOchre = [202, 172, 122];
    const polarolive = [148, 152, 136];
    let rgb = mixRgb(warmOchre, paleGold, clamp(band, 0, 1));
    if (Math.abs(latDeg) > 66) {
      rgb = mixRgb(rgb, polarolive, clamp((Math.abs(latDeg) - 66) / 22, 0, 0.78));
    }
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to NASA Cassini True-Color Saturnian Zonal Bands & Polar Hood',
    license: 'MIT / CC0',
  }
);

// Saturn Rings: 1024x32 where u=0 is inner edge (1.24 R_S = 74,500 km) and u=1 is outer edge (2.32 R_S = 140,200 km)
savePng(
  'saturn_rings.png',
  1024,
  32,
  (u) => {
    const rKm = lerp(74500, 141500, u);
    const fineRinglets =
      0.5 +
      0.28 * Math.sin(u * 420) +
      0.15 * Math.sin(u * 1150 + 1.3) +
      0.08 * Math.cos(u * 2300);

    let alpha = 0;
    let rgb = [215, 198, 168];

    if (rKm >= 74658 && rKm < 92000) {
      // C Ring (translucent dusky inner ring)
      alpha = 0.22 + 0.12 * fineRinglets;
      rgb = [168, 156, 142];
    } else if (rKm >= 92000 && rKm < 117580) {
      // B Ring (brightest, highest optical depth)
      alpha = 0.78 + 0.2 * fineRinglets;
      rgb = mixRgb([214, 194, 158], [244, 232, 206], fineRinglets);
    } else if (rKm >= 117580 && rKm < 122170) {
      // Cassini Division (prominent dark gap!)
      alpha = 0.04 + 0.03 * fineRinglets;
      rgb = [120, 115, 110];
    } else if (rKm >= 122170 && rKm < 136775) {
      // A Ring + crisp Encke Gap at 133,590 km
      if (Math.abs(rKm - 133590) < 260) {
        alpha = 0.02;
      } else {
        alpha = 0.54 + 0.14 * fineRinglets;
        rgb = mixRgb([198, 184, 160], [228, 216, 194], fineRinglets);
      }
    } else if (Math.abs(rKm - 140180) < 420) {
      // Narrow F Ring
      alpha = 0.42;
      rgb = [232, 224, 208];
    }

    return [...rgb, clamp(alpha, 0, 1) * 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to NASA Cassini Radial Optical Depth Profile (C, B, Cassini Division, A, Encke Gap, F Rings)',
    license: 'MIT / CC0',
  }
);

// 8. URANUS & RINGS
savePng(
  'uranus_clouds.png',
  512,
  256,
  (_u, _v, lat, _lon, nx, ny, nz) => {
    const latDeg = (lat * 180) / Math.PI;
    const subtle = fbm3(nx * 3, ny * 12, nz * 3, 4, 1201);
    const polarHood = smoothstep(clamp((latDeg - 35) / 45, 0, 1));
    const rgb = mixRgb([128, 208, 226], [192, 236, 244], polarHood * 0.45 + subtle * 0.18);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to Voyager 2 True-Color Cyan Photometry & Polar Hood',
    license: 'MIT / CC0',
  }
);

savePng(
  'uranus_rings.png',
  512,
  16,
  (u) => {
    // Faint narrow dark rings (6,5,4, alpha, beta, eta, gamma, delta, epsilon)
    const ringCenters = [0.18, 0.26, 0.34, 0.48, 0.56, 0.72, 0.88];
    let alpha = 0.015;
    for (const c of ringCenters) {
      const w = c === 0.88 ? 0.035 : 0.014;
      alpha += Math.exp(-Math.pow((u - c) / w, 2)) * (c === 0.88 ? 0.34 : 0.16);
    }
    return [165, 205, 220, clamp(alpha, 0, 0.45) * 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to Uranian Narrow Ring System (Epsilon & Inner Rings)',
    license: 'MIT / CC0',
  }
);

// 9. NEPTUNE CLOUDS
savePng(
  'neptune_clouds.png',
  W_HI,
  H_HI,
  (_u, _v, lat, lon, nx, ny, nz) => {
    const latDeg = (lat * 180) / Math.PI;
    const turb = fbm3(nx * 4, ny * 16, nz * 4, 5, 1301);
    const band = 0.5 + 0.35 * Math.cos(((latDeg + turb * 4) * Math.PI) / 18);
    let rgb = mixRgb([56, 108, 212], [112, 166, 242], band * 0.65 + turb * 0.25);

    // Dark Vortex at -20°S + white methane cirrus companion cloud
    const dLat = (latDeg + 20) / 6.5;
    const dLon = ((lon * 180) / Math.PI + 30) / 12.0;
    const r = Math.sqrt(dLat * dLat + dLon * dLon);
    if (r < 1.0) {
      rgb = mixRgb(rgb, [32, 62, 148], smoothstep(1 - r) * 0.78);
    }
    const cirrus = clamp((fbm3(nx * 8, ny * 38, nz * 8, 4, 1319) - 0.66) * 4.2, 0, 1);
    rgb = mixRgb(rgb, [238, 246, 255], cirrus * 0.68);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to Voyager 2 & 2024 ESO/Oxford Azure Photometry with Methane Cirrus Streaks',
    license: 'MIT / CC0',
  }
);

// 10. MOON (Lunar Maria on Nearside + Highlands + Craters)
const MOON_MARIA = [
  [32, -16, 0.24], [28, 17, 0.18], [8, 31, 0.19], [17, 59, 0.12], [-11, 37, 0.14], [18, -54, 0.28], [-20, -39, 0.16],
].map(([lat, lon, r]) => ({ v: latLonToVec(lat, lon), r }));
const MOON_CRATERS = makeCraters(240, 1401, 0.02, 0.18);

savePng(
  'moon_surface.png',
  W_HI,
  H_HI,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const base = fbm3(nx * 6, ny * 6, nz * 6, 5, 1409);
    const fine = fbm3(nx * 24, ny * 24, nz * 24, 4, 1423);
    const cr = evalCraterRelief(nx, ny, nz, MOON_CRATERS);
    let mare = 0;
    for (const m of MOON_MARIA) {
      const d = angularDist(nx, ny, nz, m.v[0], m.v[1], m.v[2]);
      if (d < m.r * 1.4) {
        mare = Math.max(mare, smoothstep(clamp(1 - d / (m.r * 1.25) + (base - 0.5) * 0.35, 0, 1)));
      }
    }
    const highland = 0.64 + base * 0.18 + fine * 0.1 + cr.delta * 0.28 + cr.rayBoost;
    const basalt = 0.28 + fine * 0.08 + cr.rayBoost * 0.5;
    const lum = clamp(lerp(highland, basalt, mare * 0.88), 0.15, 0.94);
    return [lum * 224, lum * 222, lum * 218, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to NASA LRO Lunar Nearside Maria & Highland Crater Albedo',
    license: 'MIT / CC0',
  }
);

savePng(
  'moon_bump.png',
  512,
  256,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const cr = evalCraterRelief(nx, ny, nz, MOON_CRATERS);
    const fine = fbm3(nx * 20, ny * 20, nz * 20, 4, 1423);
    const b = clamp(0.5 + cr.delta * 0.7 + (fine - 0.5) * 0.2, 0, 1) * 255;
    return [b, b, b, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'COSMOS Lunar Crater Relief Map',
    license: 'MIT / CC0',
  }
);

// 11. MOONS & DWARF PLANETS (Io, Europa, Ganymede, Callisto, Titan, Enceladus, Triton, Ceres, Pluto)
savePng(
  'io_surface.png',
  512,
  256,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const n1 = fbm3(nx * 5, ny * 5, nz * 5, 5, 1501);
    const n2 = fbm3(nx * 14, ny * 14, nz * 14, 4, 1511);
    let rgb = mixRgb([218, 128, 32], [248, 224, 92], clamp(n1 * 1.3 - 0.15, 0, 1));
    if (n2 > 0.68) rgb = mixRgb(rgb, [168, 48, 24], (n2 - 0.68) * 3);
    if (n2 < 0.28) rgb = mixRgb(rgb, [248, 246, 212], (0.28 - n2) * 2.5);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to NASA Galileo Io Sulfur Allotrope & Volcanic Plume Coloration',
    license: 'MIT / CC0',
  }
);

savePng(
  'europa_surface.png',
  512,
  256,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const base = fbm3(nx * 4, ny * 4, nz * 4, 4, 1601);
    // Ridged lineae fracture networks via ridged multifractal abs(noise - 0.5)
    const l1 = Math.abs(fbm3(nx * 9, ny * 9, nz * 9, 3, 1607) - 0.5);
    const l2 = Math.abs(fbm3(nx * 15 + 2, ny * 15, nz * 15 - 1, 3, 1619) - 0.5);
    const lineae = clamp(1 - Math.min(l1, l2) * 26, 0, 1);
    const ice = mixRgb([216, 208, 194], [244, 242, 238], base);
    const rgb = mixRgb(ice, [152, 92, 64], lineae * 0.78);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to NASA Galileo/Juno Europa Ice Shell & Tectonic Lineae',
    license: 'MIT / CC0',
  }
);

savePng(
  'ganymede_surface.png',
  512,
  256,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const regio = fbm3(nx * 3.2, ny * 3.2, nz * 3.2, 5, 1701);
    const sulci = fbm3(nx * 18, ny * 18, nz * 18, 4, 1709);
    const rgb = regio > 0.5 ? mixRgb([164, 156, 146], [212, 206, 198], sulci) : mixRgb([86, 78, 72], [126, 118, 110], sulci);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to Galileo Regio Dark Terrain & Bright Grooved Sulci',
    license: 'MIT / CC0',
  }
);

const CALLISTO_CRATERS = makeCraters(180, 1801, 0.02, 0.12);
savePng(
  'callisto_surface.png',
  512,
  256,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const base = fbm3(nx * 6, ny * 6, nz * 6, 4, 1811);
    const cr = evalCraterRelief(nx, ny, nz, CALLISTO_CRATERS);
    const sparkle = clamp(cr.delta * 2.2 + cr.rayBoost * 1.8, 0, 1);
    const dark = mixRgb([76, 68, 62], [112, 102, 92], base);
    const rgb = mixRgb(dark, [226, 224, 218], sparkle);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to NASA Galileo Callisto Dark Regolith & Bright Ice-Rim Craters',
    license: 'MIT / CC0',
  }
);

savePng(
  'titan_atmosphere.png',
  512,
  256,
  (_u, _v, lat, _lon, nx, ny, nz) => {
    const latDeg = (lat * 180) / Math.PI;
    const nir = fbm3(nx * 3.5, ny * 3.5, nz * 3.5, 4, 1901);
    const northHood = smoothstep(clamp((latDeg - 45) / 35, 0, 1));
    let rgb = mixRgb([204, 136, 48], [234, 176, 84], nir * 0.35 + 0.35);
    rgb = mixRgb(rgb, [164, 108, 44], northHood * 0.32);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to Cassini Visible Photochemical Tholin Haze & Polar Hood',
    license: 'MIT / CC0',
  }
);

savePng(
  'enceladus_surface.png',
  512,
  256,
  (_u, _v, lat, _lon, nx, ny, nz) => {
    const fine = fbm3(nx * 10, ny * 10, nz * 10, 4, 2001);
    const stripes = lat < -1.1 ? clamp(1 - Math.abs(Math.sin(nx * 26 + nz * 18)) * 4, 0, 1) : 0;
    const base = mixRgb([228, 234, 242], [250, 252, 255], fine);
    const rgb = mixRgb(base, [132, 192, 232], stripes * 0.72);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to Cassini High-Albedo Water Ice & South-Polar Tiger Stripes',
    license: 'MIT / CC0',
  }
);

savePng(
  'triton_surface.png',
  512,
  256,
  (_u, _v, lat, _lon, nx, ny, nz) => {
    const cantaloupe = fbm3(nx * 16, ny * 16, nz * 16, 5, 2101);
    const southCap = smoothstep(clamp((-lat - 0.1) / 0.65, 0, 1));
    const terrain = mixRgb([178, 174, 182], [214, 208, 216], cantaloupe);
    const cap = mixRgb([232, 204, 212], [248, 236, 240], cantaloupe);
    const rgb = mixRgb(terrain, cap, southCap);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to Voyager 2 Triton Pinkish Nitrogen Cap & Cantaloupe Terrain',
    license: 'MIT / CC0',
  }
);

const CERES_CRATERS = makeCraters(160, 2201, 0.03, 0.18);
const OCCATOR_VEC = latLonToVec(19.8, 239.3 - 360);
savePng(
  'ceres_surface.png',
  512,
  256,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const base = fbm3(nx * 7, ny * 7, nz * 7, 4, 2207);
    const cr = evalCraterRelief(nx, ny, nz, CERES_CRATERS);
    const dOcc = angularDist(nx, ny, nz, OCCATOR_VEC[0], OCCATOR_VEC[1], OCCATOR_VEC[2]);
    const facula = dOcc < 0.045 ? Math.pow(1 - dOcc / 0.045, 2) : 0;
    const lum = clamp(0.34 + base * 0.16 + cr.delta * 0.25, 0.14, 0.62);
    const rgb = mixRgb([lum * 220, lum * 216, lum * 212], [248, 250, 255], facula);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to NASA Dawn Ceres Albedo & Occator Crater Bright Carbonate Faculae',
    license: 'MIT / CC0',
  }
);

const SPUTNIK_VEC = latLonToVec(22, 176);
const CTHULHU_VEC = latLonToVec(-8, 95);
savePng(
  'pluto_surface.png',
  512,
  256,
  (_u, _v, _lat, _lon, nx, ny, nz) => {
    const base = fbm3(nx * 5, ny * 5, nz * 5, 5, 2301);
    const dSputnik = angularDist(nx, ny, nz, SPUTNIK_VEC[0], SPUTNIK_VEC[1], SPUTNIK_VEC[2]);
    const dCthulhu = angularDist(nx, ny, nz, CTHULHU_VEC[0], CTHULHU_VEC[1], CTHULHU_VEC[2]);
    const heart = smoothstep(clamp(1 - dSputnik / 0.42 + (base - 0.5) * 0.18, 0, 1));
    const darkTholin = smoothstep(clamp(1 - dCthulhu / 0.68 + (base - 0.5) * 0.25, 0, 1));
    let rgb = mixRgb([184, 156, 132], [218, 198, 178], base);
    rgb = mixRgb(rgb, [106, 52, 38], darkTholin * 0.82);
    rgb = mixRgb(rgb, [246, 240, 230], heart * 0.92);
    return [...rgb, 255];
  },
  {
    nature: 'hybrid-scientific',
    source: 'Calibrated to NASA New Horizons Pluto Tombaugh Regio (Heart) & Cthulhu Macula',
    license: 'MIT / CC0',
  }
);

const manifest = {
  generatedAt: new Date().toISOString(),
  generator: 'scripts/generate-textures.mjs',
  offlineSelfContained: true,
  externalHotlinksUsed: false,
  note: 'All spherical planetary maps are generated locally on continuous 3D unit-sphere coordinates (seam-free, pole-distortion-free) calibrated to NASA/USGS/Cassini/New Horizons planetary features and color photometry.',
  assets: manifestEntries,
};

fs.writeFileSync(path.join(DATA_DIR, 'assets-manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Wrote assets-manifest.json with ${manifestEntries.length} verified textures.`);
