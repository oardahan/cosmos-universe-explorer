import type { CelestialBodyData, ScaleMode } from '@/data/types';
import { CELESTIAL_BODIES, getBodyById } from '@/data/solarSystemBodies';
import { raDecToSceneDirection } from '@/data/brightStarsCatalog';
import {
  AU_IN_KM,
  computeBodyPhysicalPositionKm,
  computeSatelliteOffsetSceneKm,
  type Vector3D,
} from '@/simulation/orbits/keplerSolver';

/**
 * True-Scale unit ratio: 1 scene unit = 100,000 km.
 * Both distances AND radii use this exact same divisor in 'true-scale' mode,
 * preserving 1:1 physical proportions across the entire Solar System.
 */
export const TRUE_SCALE_KM_PER_UNIT = 100_000;

/**
 * Monotonic compressed radial mapping for Educational Mode.
 * Preserves orbital order, eccentricity variation, inclination, and heliocentric direction
 * while ensuring moons, rings, and inner/outer planets are comfortably navigable.
 */
export function mapEducationalHeliocentricAuToUnits(distanceAu: number): number {
  if (distanceAu <= 0) return 0;
  return 14 + 36 * Math.pow(distanceAu, 0.62);
}

/**
 * Maps any physical heliocentric position vector (in km) into 3D scene units
 * according to the active ScaleMode (for 'educational' and 'true-scale').
 */
export function mapHeliocentricVectorKmToScene(
  vecKm: Vector3D,
  scaleMode: Exclude<ScaleMode, 'comparison'>
): Vector3D {
  if (scaleMode === 'true-scale') {
    return {
      x: vecKm.x / TRUE_SCALE_KM_PER_UNIT,
      y: vecKm.y / TRUE_SCALE_KM_PER_UNIT,
      z: vecKm.z / TRUE_SCALE_KM_PER_UNIT,
    };
  }

  const rKm = Math.sqrt(vecKm.x * vecKm.x + vecKm.y * vecKm.y + vecKm.z * vecKm.z);
  if (rKm === 0) return { x: 0, y: 0, z: 0 };

  const rAu = rKm / AU_IN_KM;
  const rScene = mapEducationalHeliocentricAuToUnits(rAu);
  const factor = rScene / rKm;

  return {
    x: vecKm.x * factor,
    y: vecKm.y * factor,
    z: vecKm.z * factor,
  };
}

/**
 * Computes visual 3D radius in scene units for a body under the active ScaleMode.
 */
export function getBodyVisualRadiusUnits(
  body: CelestialBodyData,
  scaleMode: ScaleMode,
  comparisonBodies?: CelestialBodyData[]
): number {
  if (body.orbital?.kind === 'deep-sky-j2000' && scaleMode !== 'comparison') {
    return scaleMode === 'true-scale'
      ? body.visual.educationalRadius * 18
      : body.visual.educationalRadius;
  }

  if (scaleMode === 'true-scale') {
    return Math.max(0.008, body.physical.meanRadiusKm / TRUE_SCALE_KM_PER_UNIT);
  }

  if (scaleMode === 'comparison') {
    const list = comparisonBodies && comparisonBodies.length > 0 ? comparisonBodies : [body];
    const maxRadiusKm = Math.max(...list.map((b) => b.physical.meanRadiusKm), 1);
    // Common physical proportion normalized so largest compared body has radius 5.5 units
    // Minimum clamp is purely 0.015 units so tiny bodies next to the Sun still render sub-pixel/visible mesh without distorting math
    return Math.max(0.015, (body.physical.meanRadiusKm / maxRadiusKm) * 5.5);
  }

  return body.visual.educationalRadius;
}

/**
 * Computes side-by-side X-axis lineup positions for Size Comparison Mode
 * using a shared physical scale.
 */
export function computeComparisonLineupPositions(
  bodyIds: string[]
): Map<string, { position: Vector3D; radius: number }> {
  const bodies = bodyIds
    .map((id) => getBodyById(id))
    .filter((b): b is CelestialBodyData => Boolean(b));

  const result = new Map<string, { position: Vector3D; radius: number }>();
  if (bodies.length === 0) return result;

  const radii = bodies.map((b) => {
    const baseR = getBodyVisualRadiusUnits(b, 'comparison', bodies);
    const ringFactor = b.visual.ringOuterRatio ? Math.max(1, b.visual.ringOuterRatio * 0.85) : 1;
    return { body: b, meshRadius: baseR, footprintRadius: baseR * ringFactor };
  });

  const gap = 2.2;
  const totalWidth =
    radii.reduce((acc, item) => acc + item.footprintRadius * 2, 0) +
    gap * Math.max(0, radii.length - 1);

  let cursorX = -totalWidth / 2;
  for (const item of radii) {
    const centerX = cursorX + item.footprintRadius;
    result.set(item.body.id, {
      position: { x: centerX, y: 0, z: 0 },
      radius: item.meshRadius,
    });
    cursorX += item.footprintRadius * 2 + gap;
  }

  return result;
}

/**
 * Computes the 3D scene position of any celestial body at `utcMs` for the active `scaleMode`.
 */
export function computeBodyScenePosition(
  bodyId: string,
  utcMs: number,
  scaleMode: ScaleMode,
  comparisonBodyIds: string[] = []
): Vector3D {
  if (scaleMode === 'comparison') {
    const lineup = computeComparisonLineupPositions(comparisonBodyIds);
    const entry = lineup.get(bodyId);
    return entry ? entry.position : { x: 0, y: -9999, z: 0 };
  }

  const body = getBodyById(bodyId);
  if (!body || !body.orbital) {
    return { x: 0, y: 0, z: 0 };
  }

  if (body.orbital.kind === 'deep-sky-j2000') {
    const dir = raDecToSceneDirection(body.orbital.raDeg, body.orbital.decDeg);
    const r =
      scaleMode === 'true-scale' ? 52000 : body.orbital.sceneHorizonRadius;
    return {
      x: dir.x * r,
      y: dir.y * r,
      z: dir.z * r,
    };
  }

  if (body.orbital.kind === 'heliocentric-j2000') {
    const physKm = computeBodyPhysicalPositionKm(body.id, utcMs);
    return mapHeliocentricVectorKmToScene(physKm, scaleMode);
  }

  // Satellite position around parent in scene coordinates
  const parent = body.parentId ? getBodyById(body.parentId) : undefined;
  const parentScenePos = parent
    ? computeBodyScenePosition(parent.id, utcMs, scaleMode, comparisonBodyIds)
    : { x: 0, y: 0, z: 0 };
  const parentTilt = parent ? parent.physical.axialTiltDeg : 0;
  const satOffsetKm = computeSatelliteOffsetSceneKm(body.orbital, parentTilt, utcMs);

  if (scaleMode === 'true-scale') {
    return {
      x: parentScenePos.x + satOffsetKm.x / TRUE_SCALE_KM_PER_UNIT,
      y: parentScenePos.y + satOffsetKm.y / TRUE_SCALE_KM_PER_UNIT,
      z: parentScenePos.z + satOffsetKm.z / TRUE_SCALE_KM_PER_UNIT,
    };
  }

  // Educational mode: preserve satellite direction & eccentricity scaled to educationalOrbitRadius
  const rKm = Math.sqrt(
    satOffsetKm.x * satOffsetKm.x + satOffsetKm.y * satOffsetKm.y + satOffsetKm.z * satOffsetKm.z
  );
  const scaleFactor =
    rKm > 0
      ? (body.orbital.educationalOrbitRadius * (rKm / body.orbital.semiMajorAxisKm)) / rKm
      : 0;

  return {
    x: parentScenePos.x + satOffsetKm.x * scaleFactor,
    y: parentScenePos.y + satOffsetKm.y * scaleFactor,
    z: parentScenePos.z + satOffsetKm.z * scaleFactor,
  };
}

export interface WeightCalculationResult {
  bodyId: string;
  bodyName: { tr: string; en: string };
  gravityMs2: number;
  gravityRatioEarth: number;
  weightNewtons: number;
  scaleEquivalentKg: number;
}

/**
 * Calculates gravitational weight Force (N = m * g) and Earth-calibrated scale reading (kgf)
 * across major Solar System bodies. Mass (kg) remains invariant everywhere.
 */
export function calculateWeightAcrossWorlds(massKg: number): WeightCalculationResult[] {
  const safeMass = Math.max(0, Number.isFinite(massKg) ? massKg : 0);
  const earthG = 9.80665;
  const targetIds = [
    'sun',
    'mercury',
    'venus',
    'earth',
    'moon',
    'mars',
    'jupiter',
    'saturn',
    'uranus',
    'neptune',
    'pluto',
  ];

  return targetIds
    .map((id) => CELESTIAL_BODIES.find((b) => b.id === id))
    .filter((b): b is CelestialBodyData => Boolean(b))
    .map((body) => {
      const g = body.physical.surfaceGravityMs2;
      const weightNewtons = safeMass * g;
      const gravityRatioEarth = g / earthG;
      return {
        bodyId: body.id,
        bodyName: body.names,
        gravityMs2: g,
        gravityRatioEarth,
        weightNewtons,
        scaleEquivalentKg: safeMass * gravityRatioEarth,
      };
    });
}
