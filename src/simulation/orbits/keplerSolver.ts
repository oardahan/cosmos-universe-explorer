import type {
  CelestialBodyData,
  HeliocentricOrbitalElements,
  SatelliteOrbitalElements,
} from '@/data/types';
import { getBodyById } from '@/data/solarSystemBodies';
import { raDecToSceneDirection } from '@/data/brightStarsCatalog';
import { msToDaysSinceJ2000, msToJulianCenturiesJ2000 } from '@/simulation/time/julianDate';

/** Exact IAU 2012 definition of 1 Astronomical Unit in kilometers */
export const AU_IN_KM = 149_597_870.7;

/** 1 Julian Light-Year in kilometers */
export const LIGHT_YEAR_IN_KM = 9_460_730_472_580.8;

/** Speed of light in vacuum (km/s) */
export const SPEED_OF_LIGHT_KMS = 299_792.458;

/** Standard gravitational parameter of the Sun (km³/s²) */
export const SUN_MU_KM3_S2 = 1.32712440018e11;

const DEG_TO_RAD = Math.PI / 180;
const TWO_PI = Math.PI * 2;

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

/** Wraps an angle in radians into [-PI, +PI] */
export function normalizeRadiansSigned(rad: number): number {
  let r = rad % TWO_PI;
  if (r > Math.PI) r -= TWO_PI;
  if (r < -Math.PI) r += TWO_PI;
  return r;
}

/**
 * Solves Kepler's Equation M = E - e * sin(E) for Eccentric Anomaly E (radians)
 * using Newton-Raphson iteration to < 1e-11 rad tolerance.
 */
export function solveKeplerEquation(meanAnomalyRad: number, eccentricity: number): number {
  const e = Math.max(0, Math.min(0.999999, eccentricity));
  const M = normalizeRadiansSigned(meanAnomalyRad);

  let E = e < 0.8 ? M + e * Math.sin(M) : M >= 0 ? Math.PI : -Math.PI;

  for (let iter = 0; iter < 25; iter++) {
    const f = E - e * Math.sin(E) - M;
    const fPrime = 1 - e * Math.cos(E);
    const delta = f / fPrime;
    E -= delta;
    if (Math.abs(delta) < 1e-12) {
      break;
    }
  }

  return E;
}

/**
 * Evaluates J2000 heliocentric ecliptic coordinates (X_ecl, Y_ecl, Z_ecl) in AU
 * following NASA JPL Standish (1800 AD - 2050 AD) formulation.
 */
export function computeHeliocentricEclipticAu(
  orbital: HeliocentricOrbitalElements,
  utcMs: number
): Vector3D {
  const T = msToJulianCenturiesJ2000(utcMs);

  const a = orbital.a0 + orbital.aDot * T;
  const e = Math.max(0, Math.min(0.99, orbital.e0 + orbital.eDot * T));
  const I = (orbital.i0 + orbital.iDot * T) * DEG_TO_RAD;
  const L = orbital.L0 + orbital.LDot * T;
  const longPeri = orbital.longPeri0 + orbital.longPeriDot * T;
  const longNode = orbital.longNode0 + orbital.longNodeDot * T;

  const argPeri = (longPeri - longNode) * DEG_TO_RAD;
  const nodeRad = longNode * DEG_TO_RAD;
  const meanAnomalyRad = normalizeRadiansSigned((L - longPeri) * DEG_TO_RAD);

  const E = solveKeplerEquation(meanAnomalyRad, e);

  // Heliocentric coordinates in the orbital plane (x' toward perihelion)
  const xPrime = a * (Math.cos(E) - e);
  const yPrime = a * Math.sqrt(1 - e * e) * Math.sin(E);

  const cosW = Math.cos(argPeri);
  const sinW = Math.sin(argPeri);
  const cosO = Math.cos(nodeRad);
  const sinO = Math.sin(nodeRad);
  const cosI = Math.cos(I);
  const sinI = Math.sin(I);

  // Rotate to J2000 Ecliptic (X toward vernal equinox, Z toward North Ecliptic Pole)
  const xEcl =
    (cosW * cosO - sinW * sinO * cosI) * xPrime +
    (-sinW * cosO - cosW * sinO * cosI) * yPrime;
  const yEcl =
    (cosW * sinO + sinW * cosO * cosI) * xPrime +
    (-sinW * sinO + cosW * cosO * cosI) * yPrime;
  const zEcl = sinW * sinI * xPrime + cosW * sinI * yPrime;

  return { x: xEcl, y: yEcl, z: zEcl };
}

/**
 * Converts Astronomical Ecliptic (X_ecl, Y_ecl, Z_ecl) to right-handed Three.js Y-up
 * scene orientation (x = X_ecl, y = Z_ecl, z = -Y_ecl) preserving Euclidean distance
 * and counter-clockwise prograde motion viewed from North Ecliptic Pole (+Y).
 */
export function eclipticToSceneOrientation(ecl: Vector3D): Vector3D {
  return {
    x: ecl.x,
    y: ecl.z,
    z: -ecl.y,
  };
}

/**
 * Computes planetocentric physical offset (km) in Three.js Y-up orientation
 * for a natural satellite around its parent planet.
 */
export function computeSatelliteOffsetSceneKm(
  orbital: SatelliteOrbitalElements,
  parentAxialTiltDeg: number,
  utcMs: number
): Vector3D {
  const days = msToDaysSinceJ2000(utcMs);

  const a = orbital.semiMajorAxisKm;
  const e = orbital.eccentricity;
  const incRad = orbital.inclinationDeg * DEG_TO_RAD;
  const argPeri = orbital.argPeriapsisDeg * DEG_TO_RAD;
  const nodeRad = orbital.longAscendingNodeDeg * DEG_TO_RAD;

  const meanLongDeg = orbital.meanLongitudeJ2000Deg + orbital.meanMotionDegPerDay * days;
  const meanAnomalyRad = normalizeRadiansSigned(
    (meanLongDeg - orbital.argPeriapsisDeg - orbital.longAscendingNodeDeg) * DEG_TO_RAD
  );

  const E = solveKeplerEquation(meanAnomalyRad, e);
  const xPrime = a * (Math.cos(E) - e);
  const yPrime = a * Math.sqrt(1 - e * e) * Math.sin(E);

  const cosW = Math.cos(argPeri);
  const sinW = Math.sin(argPeri);
  const cosO = Math.cos(nodeRad);
  const sinO = Math.sin(nodeRad);
  const cosI = Math.cos(incRad);
  const sinI = Math.sin(incRad);

  const xEq =
    (cosW * cosO - sinW * sinO * cosI) * xPrime +
    (-sinW * cosO - cosW * sinO * cosI) * yPrime;
  const yEq =
    (cosW * sinO + sinW * cosO * cosI) * xPrime +
    (-sinW * sinO + cosW * cosO * cosI) * yPrime;
  const zEq = sinW * sinI * xPrime + cosW * sinI * yPrime;

  // Apply parent planet's obliquity if satellite orbits in Laplace/equatorial plane (excluding Earth's Moon which is near ecliptic)
  const useParentTilt = orbital.coordinateFrame !== 'Ecliptic J2000 (Geocentric)';
  const tiltRad = useParentTilt ? Math.min(parentAxialTiltDeg, 180 - parentAxialTiltDeg) * DEG_TO_RAD : 0;
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);

  const yTilted = yEq * cosT - zEq * sinT;
  const zTilted = yEq * sinT + zEq * cosT;

  return eclipticToSceneOrientation({ x: xEq, y: yTilted, z: zTilted });
}

/**
 * Computes exact physical heliocentric position in kilometers (in Three.js orientation)
 * completely independent of any visual compression or scale mode.
 */
export function computeBodyPhysicalPositionKm(bodyId: string, utcMs: number): Vector3D {
  const body = getBodyById(bodyId);
  if (!body || !body.orbital) {
    return { x: 0, y: 0, z: 0 };
  }

  if (body.orbital.kind === 'heliocentric-j2000') {
    const eclAu = computeHeliocentricEclipticAu(body.orbital, utcMs);
    const sceneAu = eclipticToSceneOrientation(eclAu);
    return {
      x: sceneAu.x * AU_IN_KM,
      y: sceneAu.y * AU_IN_KM,
      z: sceneAu.z * AU_IN_KM,
    };
  }

  if (body.orbital.kind === 'deep-sky-j2000') {
    const dir = raDecToSceneDirection(body.orbital.raDeg, body.orbital.decDeg);
    const distKm = body.orbital.distanceLightYears * LIGHT_YEAR_IN_KM;
    return {
      x: dir.x * distKm,
      y: dir.y * distKm,
      z: dir.z * distKm,
    };
  }

  // Natural satellite: parent physical position + satellite offset
  const parent = body.parentId ? getBodyById(body.parentId) : undefined;
  const parentPosKm = parent ? computeBodyPhysicalPositionKm(parent.id, utcMs) : { x: 0, y: 0, z: 0 };
  const parentTilt = parent ? parent.physical.axialTiltDeg : 0;
  const satOffsetKm = computeSatelliteOffsetSceneKm(body.orbital, parentTilt, utcMs);

  return {
    x: parentPosKm.x + satOffsetKm.x,
    y: parentPosKm.y + satOffsetKm.y,
    z: parentPosKm.z + satOffsetKm.z,
  };
}

export interface PhysicalDistanceTelemetry {
  distanceKm: number;
  distanceAu: number;
  lightTimeSeconds: number;
}

/**
 * Computes physical distance and light-travel time between any two Solar System bodies
 * strictly from physical ephemeris coordinates.
 */
export function computePhysicalDistanceBetweenBodies(
  bodyAId: string,
  bodyBId: string,
  utcMs: number
): PhysicalDistanceTelemetry {
  if (bodyAId === bodyBId) {
    return { distanceKm: 0, distanceAu: 0, lightTimeSeconds: 0 };
  }
  const posA = computeBodyPhysicalPositionKm(bodyAId, utcMs);
  const posB = computeBodyPhysicalPositionKm(bodyBId, utcMs);
  const dx = posA.x - posB.x;
  const dy = posA.y - posB.y;
  const dz = posA.z - posB.z;
  const distanceKm = Math.sqrt(dx * dx + dy * dy + dz * dz);
  return {
    distanceKm,
    distanceAu: distanceKm / AU_IN_KM,
    lightTimeSeconds: distanceKm / SPEED_OF_LIGHT_KMS,
  };
}

/**
 * Computes instantaneous orbital speed (km/s) via the Vis-Viva equation.
 */
export function computeInstantaneousOrbitalSpeedKms(
  body: CelestialBodyData,
  utcMs: number
): number {
  if (!body.orbital) {
    return body.physical.meanOrbitalSpeedKms;
  }
  if (body.orbital.kind === 'heliocentric-j2000') {
    const posKm = computeBodyPhysicalPositionKm(body.id, utcMs);
    const rKm = Math.sqrt(posKm.x * posKm.x + posKm.y * posKm.y + posKm.z * posKm.z);
    const aKm = body.orbital.a0 * AU_IN_KM;
    if (rKm <= 0 || aKm <= 0) return body.physical.meanOrbitalSpeedKms;
    return Math.sqrt(Math.max(0, SUN_MU_KM3_S2 * (2 / rKm - 1 / aKm)));
  }
  return body.physical.meanOrbitalSpeedKms;
}

/**
 * Computes deterministic axial rotation angle (radians) at a given simulation time.
 */
export function computeAxialRotationRadians(body: CelestialBodyData, utcMs: number): number {
  const rotHours = body.physical.siderealRotationHours;
  if (!rotHours || rotHours === 0) return 0;
  const hoursSinceJ2000 = msToDaysSinceJ2000(utcMs) * 24;
  const turns = hoursSinceJ2000 / rotHours;
  return (turns % 1) * TWO_PI;
}

/**
 * Samples full closed 3D orbital ellipse in physical kilometers for orbit line rendering.
 */
export function sampleFullOrbitPhysicalKm(
  body: CelestialBodyData,
  utcMs: number,
  segments = 192
): Vector3D[] {
  if (!body.orbital || body.orbital.kind === 'deep-sky-j2000') return [];
  const points: Vector3D[] = [];
  const periodMs = body.physical.siderealOrbitDays * 86_400_000;

  if (body.orbital.kind === 'heliocentric-j2000') {
    const T = msToJulianCenturiesJ2000(utcMs);
    const a = (body.orbital.a0 + body.orbital.aDot * T) * AU_IN_KM;
    const e = Math.max(0, Math.min(0.99, body.orbital.e0 + body.orbital.eDot * T));
    const I = (body.orbital.i0 + body.orbital.iDot * T) * DEG_TO_RAD;
    const longPeri = body.orbital.longPeri0 + body.orbital.longPeriDot * T;
    const longNode = body.orbital.longNode0 + body.orbital.longNodeDot * T;
    const argPeri = (longPeri - longNode) * DEG_TO_RAD;
    const nodeRad = longNode * DEG_TO_RAD;

    const cosW = Math.cos(argPeri);
    const sinW = Math.sin(argPeri);
    const cosO = Math.cos(nodeRad);
    const sinO = Math.sin(nodeRad);
    const cosI = Math.cos(I);
    const sinI = Math.sin(I);

    for (let i = 0; i <= segments; i++) {
      const E = (i / segments) * TWO_PI;
      const xPrime = a * (Math.cos(E) - e);
      const yPrime = a * Math.sqrt(1 - e * e) * Math.sin(E);

      const xEcl =
        (cosW * cosO - sinW * sinO * cosI) * xPrime +
        (-sinW * cosO - cosW * sinO * cosI) * yPrime;
      const yEcl =
        (cosW * sinO + sinW * cosO * cosI) * xPrime +
        (-sinW * sinO + cosW * cosO * cosI) * yPrime;
      const zEcl = sinW * sinI * xPrime + cosW * sinI * yPrime;

      points.push(eclipticToSceneOrientation({ x: xEcl, y: yEcl, z: zEcl }));
    }
    return points;
  }

  // Satellite relative orbit around parent
  const parent = body.parentId ? getBodyById(body.parentId) : undefined;
  const parentTilt = parent ? parent.physical.axialTiltDeg : 0;
  for (let i = 0; i <= segments; i++) {
    const sampleTime = utcMs + (i / segments) * periodMs;
    points.push(computeSatelliteOffsetSceneKm(body.orbital, parentTilt, sampleTime));
  }
  return points;
}
