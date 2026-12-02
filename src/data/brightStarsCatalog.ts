/**
 * Real Brightest Naked-Eye Stars Catalog (Hipparcos / Yale Bright Star J2000.0)
 * Coordinates: Right Ascension (deg), Declination (deg), Visual Magnitude V, Color (B-V calibrated RGB)
 */
export interface CatalogStar {
  name: string;
  raDeg: number;
  decDeg: number;
  mag: number;
  colorHex: string;
}

export const BRIGHT_STARS_J2000: CatalogStar[] = [
  { name: 'Sirius', raDeg: 101.287, decDeg: -16.716, mag: -1.46, colorHex: '#dce8ff' },
  { name: 'Canopus', raDeg: 95.988, decDeg: -52.696, mag: -0.74, colorHex: '#fff6e8' },
  { name: 'Rigil Kentaurus', raDeg: 219.902, decDeg: -60.834, mag: -0.27, colorHex: '#fff1d6' },
  { name: 'Arcturus', raDeg: 213.915, decDeg: 19.182, mag: -0.05, colorHex: '#ffc882' },
  { name: 'Vega', raDeg: 279.235, decDeg: 38.784, mag: 0.03, colorHex: '#d6e6ff' },
  { name: 'Capella', raDeg: 79.172, decDeg: 45.998, mag: 0.08, colorHex: '#ffeed2' },
  { name: 'Rigel', raDeg: 78.634, decDeg: -8.202, mag: 0.13, colorHex: '#b8d4ff' },
  { name: 'Procyon', raDeg: 114.825, decDeg: 5.225, mag: 0.34, colorHex: '#fff5e4' },
  { name: 'Achernar', raDeg: 24.429, decDeg: -57.237, mag: 0.46, colorHex: '#bfd8ff' },
  { name: 'Betelgeuse', raDeg: 88.793, decDeg: 7.407, mag: 0.50, colorHex: '#ff9456' },
  { name: 'Hadar', raDeg: 210.956, decDeg: -60.373, mag: 0.61, colorHex: '#b5d0ff' },
  { name: 'Altair', raDeg: 297.696, decDeg: 8.868, mag: 0.76, colorHex: '#e6f0ff' },
  { name: 'Acrux', raDeg: 186.650, decDeg: -63.099, mag: 0.77, colorHex: '#b0ccff' },
  { name: 'Aldebaran', raDeg: 68.980, decDeg: 16.509, mag: 0.86, colorHex: '#ffa868' },
  { name: 'Antares', raDeg: 247.352, decDeg: -26.432, mag: 0.96, colorHex: '#ff8548' },
  { name: 'Spica', raDeg: 201.298, decDeg: -11.161, mag: 0.97, colorHex: '#b2ceff' },
  { name: 'Pollux', raDeg: 116.329, decDeg: 28.026, mag: 1.14, colorHex: '#ffd298' },
  { name: 'Fomalhaut', raDeg: 344.413, decDeg: -29.622, mag: 1.16, colorHex: '#e2ecff' },
  { name: 'Deneb', raDeg: 310.358, decDeg: 45.280, mag: 1.25, colorHex: '#ddeaff' },
  { name: 'Mimosa', raDeg: 191.930, decDeg: -59.689, mag: 1.25, colorHex: '#b4d0ff' },
  { name: 'Regulus', raDeg: 152.093, decDeg: 11.967, mag: 1.36, colorHex: '#cadeff' },
  { name: 'Adhara', raDeg: 104.656, decDeg: -28.972, mag: 1.50, colorHex: '#b4d0ff' },
  { name: 'Castor', raDeg: 113.650, decDeg: 31.888, mag: 1.58, colorHex: '#e4eeff' },
  { name: 'Gacrux', raDeg: 187.791, decDeg: -57.113, mag: 1.63, colorHex: '#ff9658' },
  { name: 'Shaula', raDeg: 263.402, decDeg: -37.104, mag: 1.62, colorHex: '#b6d2ff' },
  // Orion's Belt & Shoulder
  { name: 'Bellatrix', raDeg: 81.283, decDeg: 6.350, mag: 1.64, colorHex: '#b8d4ff' },
  { name: 'Alnilam', raDeg: 84.053, decDeg: -1.202, mag: 1.69, colorHex: '#b5d2ff' },
  { name: 'Alnitak', raDeg: 85.190, decDeg: -1.943, mag: 1.77, colorHex: '#b2ceff' },
  { name: 'Mintaka', raDeg: 83.002, decDeg: -0.299, mag: 2.23, colorHex: '#b4d0ff' },
  { name: 'Polaris', raDeg: 37.955, decDeg: 89.264, mag: 1.98, colorHex: '#fff0d4' },
  // Big Dipper & Cassiopeia anchors
  { name: 'Dubhe', raDeg: 165.932, decDeg: 61.751, mag: 1.79, colorHex: '#ffd49a' },
  { name: 'Alioth', raDeg: 193.507, decDeg: 55.960, mag: 1.77, colorHex: '#e4eeff' },
  { name: 'Alkaid', raDeg: 206.885, decDeg: 49.313, mag: 1.86, colorHex: '#bcd6ff' },
];

const DEG_TO_RAD = Math.PI / 180;
/** Mean J2000 obliquity of the ecliptic */
const OBLIQUITY_J2000_RAD = 23.4392911 * DEG_TO_RAD;

/**
 * Converts J2000 Equatorial (RA, Dec) into a unit direction vector in COSMOS's
 * right-handed Three.js Ecliptic Y-up scene frame (x = X_ecl, y = Z_ecl, z = -Y_ecl).
 */
export function raDecToSceneDirection(
  raDeg: number,
  decDeg: number
): { x: number; y: number; z: number } {
  const ra = raDeg * DEG_TO_RAD;
  const dec = decDeg * DEG_TO_RAD;

  // Equatorial unit vector
  const xEq = Math.cos(dec) * Math.cos(ra);
  const yEq = Math.cos(dec) * Math.sin(ra);
  const zEq = Math.sin(dec);

  // Rotate around +X by +obliquity to transform Equatorial -> Ecliptic
  const cosEps = Math.cos(OBLIQUITY_J2000_RAD);
  const sinEps = Math.sin(OBLIQUITY_J2000_RAD);
  const xEcl = xEq;
  const yEcl = yEq * cosEps + zEq * sinEps;
  const zEcl = -yEq * sinEps + zEq * cosEps;

  // Map Ecliptic -> Three.js Y-up (x = X_ecl, y = Z_ecl, z = -Y_ecl)
  return { x: xEcl, y: zEcl, z: -yEcl };
}
