import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { usePlanetTexture } from '@/scene/celestial-bodies/textureCache';
import { BRIGHT_STARS_J2000, raDecToSceneDirection } from '@/data/brightStarsCatalog';
import {
  STARFIELD_FRAGMENT_SHADER,
  STARFIELD_VERTEX_SHADER,
} from '@/scene/shaders/starfieldShader';

interface CosmicBackdropProps {
  starCount: number;
  reducedMotion: boolean;
}

// Realistic Planckian blackbody stellar spectral classes (O, B, A, F, G, K, M)
const BLACKBODY_SPECTRA = [
  { color: new THREE.Color('#9bb2ff'), weight: 0.03 }, // O/B hot blue-white (25,000 K)
  { color: new THREE.Color('#bfd4ff'), weight: 0.09 }, // B/A blue-white (11,000 K)
  { color: new THREE.Color('#eef3ff'), weight: 0.18 }, // A pure white (8,500 K)
  { color: new THREE.Color('#fff8ee'), weight: 0.22 }, // F yellow-white (6,500 K)
  { color: new THREE.Color('#fff1d8'), weight: 0.22 }, // G solar warm white (5,800 K)
  { color: new THREE.Color('#ffd49e'), weight: 0.16 }, // K orange-gold (4,400 K)
  { color: new THREE.Color('#ffa268'), weight: 0.10 }, // M ruby-amber (3,200 K)
];

function pickBlackbodyColor(u: number): THREE.Color {
  let acc = 0;
  for (const s of BLACKBODY_SPECTRA) {
    acc += s.weight;
    if (u <= acc) return s.color;
  }
  return BLACKBODY_SPECTRA[4].color;
}

export function CosmicBackdrop({ starCount, reducedMotion }: CosmicBackdropProps) {
  const skyGroupRef = useRef<THREE.Group>(null);
  const { gl } = useThree();
  const milkyWayTex = usePlanetTexture('/assets/textures/real/milky_way_2k.jpg', true, '#03050a');

  const starGeometry = useMemo(() => {
    const total = starCount + BRIGHT_STARS_J2000.length;
    const positions = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    const sizes = new Float32Array(total);
    const phases = new Float32Array(total);
    const spikes = new Float32Array(total);

    const sphereRadius = 59000;

    // 1. Real J2000 Brightest Catalog Stars (Sirius, Vega, Betelgeuse, Rigel, Orion's Belt, Polaris, etc.)
    BRIGHT_STARS_J2000.forEach((star, idx) => {
      const dir = raDecToSceneDirection(star.raDeg, star.decDeg);
      positions[idx * 3] = dir.x * sphereRadius;
      positions[idx * 3 + 1] = dir.y * sphereRadius;
      positions[idx * 3 + 2] = dir.z * sphereRadius;

      const c = new THREE.Color(star.colorHex);
      colors[idx * 3] = c.r;
      colors[idx * 3 + 1] = c.g;
      colors[idx * 3 + 2] = c.b;

      // Convert apparent magnitude (-1.46 .. +2.2) into crisp point size & diffraction spikes
      const lumFactor = Math.max(0.25, (2.6 - star.mag) / 4.0);
      sizes[idx] = 8.5 + lumFactor * 14.0;
      phases[idx] = idx * 1.73;
      spikes[idx] = Math.min(1.0, 0.45 + lumFactor * 0.65);
    });

    // 2. Power-law Magnitude Background & Galactic-Plane-Concentrated Starfield
    const offset = BRIGHT_STARS_J2000.length;
    // Galactic North Pole direction in scene frame (RA 192.86°, Dec +27.13°)
    const galPole = new THREE.Vector3(
      ...Object.values(raDecToSceneDirection(192.86, 27.13))
    ).normalize();

    for (let i = 0; i < starCount; i++) {
      const idx = offset + i;
      const r1 = (((Math.sin(i * 12.9898 + 78.233) * 43758.5453) % 1) + 1) % 1;
      const r2 = (((Math.sin(i * 93.9898 + 19.133) * 24634.6345) % 1) + 1) % 1;
      const r3 = (((Math.sin(i * 41.1234 + 53.719) * 19532.8172) % 1) + 1) % 1;
      const r4 = (((Math.sin(i * 67.8912 + 11.417) * 31415.9265) % 1) + 1) % 1;

      // 42% of stars concentrated along the Milky Way band, 58% isotropic all-sky
      let vx: number;
      let vy: number;
      let vz: number;
      if (r4 < 0.42) {
        // Sample near Galactic plane (dot(v, galPole) ~ 0)
        const lon = r1 * Math.PI * 2;
        const lat = (r2 + r3 - 1.0) * 0.28;
        const local = new THREE.Vector3(
          Math.cos(lat) * Math.cos(lon),
          Math.sin(lat),
          Math.cos(lat) * Math.sin(lon)
        );
        const quat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          galPole
        );
        local.applyQuaternion(quat);
        vx = local.x;
        vy = local.y;
        vz = local.z;
      } else {
        const u = r1 * 2 - 1;
        const theta = r2 * Math.PI * 2;
        const sq = Math.sqrt(Math.max(0, 1 - u * u));
        vx = sq * Math.cos(theta);
        vy = u;
        vz = sq * Math.sin(theta);
      }

      const dist = sphereRadius * (0.9 + 0.1 * r3);
      positions[idx * 3] = vx * dist;
      positions[idx * 3 + 1] = vy * dist;
      positions[idx * 3 + 2] = vz * dist;

      // Realistic power-law magnitude: mostly faint diamond pinpoints, rare bright stars
      const lum = Math.pow(r3, 3.6);
      const specColor = pickBlackbodyColor(r4);
      const dimFactor = 0.42 + 0.58 * Math.pow(r3, 1.1);

      colors[idx * 3] = specColor.r * dimFactor;
      colors[idx * 3 + 1] = specColor.g * dimFactor;
      colors[idx * 3 + 2] = specColor.b * dimFactor;

      sizes[idx] = 2.4 + lum * 11.5;
      phases[idx] = r1 * Math.PI * 2;
      spikes[idx] = lum > 0.62 ? (lum - 0.62) * 2.2 : 0.0;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geom.setAttribute('aSpikeStrength', new THREE.BufferAttribute(spikes, 1));
    return geom;
  }, [starCount]);

  const starMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
      },
      vertexShader: STARFIELD_VERTEX_SHADER,
      fragmentShader: STARFIELD_FRAGMENT_SHADER,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [gl, reducedMotion]);

  useEffect(() => {
    return () => {
      starGeometry.dispose();
      starMaterial.dispose();
    };
  }, [starGeometry, starMaterial]);

  useFrame(({ camera, clock }) => {
    if (skyGroupRef.current) {
      skyGroupRef.current.position.copy(camera.position);
    }
    starMaterial.uniforms.uTime.value = clock.getElapsedTime();
    starMaterial.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
  });

  return (
    <group ref={skyGroupRef}>
      {/* Real 2K 360-degree Milky Way Panorama Dome inclined 60.2 deg to the Ecliptic */}
      <mesh rotation={[1.05, 0.42, 0.28]} frustumCulled={false} renderOrder={-10}>
        <sphereGeometry args={[64000, 48, 32]} />
        <meshBasicMaterial
          map={milkyWayTex}
          side={THREE.BackSide}
          depthWrite={false}
          toneMapped={false}
          color="#7c96ba"
          transparent
          opacity={0.68}
        />
      </mesh>

      {/* Catalog + Planckian Blackbody Airy-Disk & Diffraction-Spike Starfield */}
      <points
        geometry={starGeometry}
        material={starMaterial}
        frustumCulled={false}
        renderOrder={-9}
      />
    </group>
  );
}
