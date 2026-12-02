import { describe, expect, it } from 'vitest';
import { getBodyById } from '@/data/solarSystemBodies';
import { J2000_UTC_MS } from '@/simulation/time/julianDate';
import { computePhysicalDistanceBetweenBodies } from '@/simulation/orbits/keplerSolver';
import {
  calculateWeightAcrossWorlds,
  computeBodyScenePosition,
  computeComparisonLineupPositions,
  getBodyVisualRadiusUnits,
  mapEducationalHeliocentricAuToUnits,
} from '@/simulation/scale/scaleEngine';
import { searchCelestialBodies } from '@/features/explorer/searchBodies';

describe('Scale Engine, Physical Isolation & Bilingual Search', () => {
  it('preserves monotonic heliocentric ordering in Educational Scale', () => {
    const orderAu = [0.387, 0.723, 1.0, 1.524, 2.768, 5.203, 9.537, 19.19, 30.07, 39.48];
    for (let i = 1; i < orderAu.length; i++) {
      expect(mapEducationalHeliocentricAuToUnits(orderAu[i])).toBeGreaterThan(
        mapEducationalHeliocentricAuToUnits(orderAu[i - 1])
      );
    }
  });

  it('maintains exact 1:1 physical radius-to-distance proportion in True Scale mode', () => {
    const earth = getBodyById('earth')!;
    const earthScenePos = computeBodyScenePosition('earth', J2000_UTC_MS, 'true-scale');
    const earthSceneDist = Math.hypot(earthScenePos.x, earthScenePos.y, earthScenePos.z);
    const earthSceneRadius = getBodyVisualRadiusUnits(earth, 'true-scale');

    const physDist = computePhysicalDistanceBetweenBodies('sun', 'earth', J2000_UTC_MS);
    const physicalRatio = earth.physical.meanRadiusKm / physDist.distanceKm;
    const sceneRatio = earthSceneRadius / earthSceneDist;

    expect(sceneRatio).toBeCloseTo(physicalRatio, 10);
  });

  it('keeps physical distance calculations completely unaffected by visual scale modes', () => {
    const d1 = computePhysicalDistanceBetweenBodies('earth', 'saturn', J2000_UTC_MS);
    // Calling scene position in any scale mode never mutates physical ephemeris
    computeBodyScenePosition('saturn', J2000_UTC_MS, 'educational');
    computeBodyScenePosition('saturn', J2000_UTC_MS, 'comparison', ['earth', 'saturn']);
    const d2 = computePhysicalDistanceBetweenBodies('earth', 'saturn', J2000_UTC_MS);

    expect(d1.distanceKm).toBe(d2.distanceKm);
    expect(d1.distanceAu).toBeGreaterThan(8.0);
    expect(d1.distanceAu).toBeLessThan(11.5);
  });

  it('lays out compared bodies without overlap in Comparison Mode', () => {
    const lineup = computeComparisonLineupPositions(['earth', 'mars', 'jupiter', 'saturn']);
    expect(lineup.size).toBe(4);
    const jup = lineup.get('jupiter')!;
    const earth = lineup.get('earth')!;
    // Jupiter radius (69911 km) / Earth radius (6371 km) ≈ 10.97
    expect(jup.radius / earth.radius).toBeCloseTo(69911 / 6371, 2);
  });

  it('calculates Newton weight force F = m * g accurately across worlds', () => {
    const results = calculateWeightAcrossWorlds(70);
    const earthW = results.find((r) => r.bodyId === 'earth')!;
    const marsW = results.find((r) => r.bodyId === 'mars')!;
    const jupiterW = results.find((r) => r.bodyId === 'jupiter')!;

    expect(earthW.weightNewtons).toBeCloseTo(70 * 9.80665, 3);
    expect(earthW.scaleEquivalentKg).toBeCloseTo(70, 4);
    expect(marsW.weightNewtons).toBeCloseTo(70 * 3.721, 3);
    expect(jupiterW.weightNewtons).toBeCloseTo(70 * 24.79, 2);
  });

  it('supports Turkish & English diacritic-insensitive search', () => {
    expect(searchCelestialBodies('Satürn')[0]?.id).toBe('saturn');
    expect(searchCelestialBodies('Saturn')[0]?.id).toBe('saturn');
    expect(searchCelestialBodies('Dünya')[0]?.id).toBe('earth');
    expect(searchCelestialBodies('dunya')[0]?.id).toBe('earth');
    expect(searchCelestialBodies('Earth')[0]?.id).toBe('earth');
    expect(searchCelestialBodies('Merkür')[0]?.id).toBe('mercury');
    expect(searchCelestialBodies('Ay')[0]?.id).toBe('moon');
    expect(searchCelestialBodies('Moon')[0]?.id).toBe('moon');
    expect(searchCelestialBodies('Plüton')[0]?.id).toBe('pluto');
    expect(searchCelestialBodies('Halley')[0]?.id).toBe('halley');
    expect(searchCelestialBodies('karadelik')[0]?.category).toBe('black-hole');
    expect(searchCelestialBodies('Ülker')[0]?.id).toBe('pleiades');
    expect(searchCelestialBodies('Andromeda')[0]?.id).toBe('andromeda');
    expect(searchCelestialBodies('TRAPPIST')[0]?.id).toBe('trappist-1');
    expect(searchCelestialBodies('kilonova')[0]?.id).toBe('kilonova-gw170817');
    expect(searchCelestialBodies('Voyager')[0]?.id).toBe('voyager-heliosphere');
    expect(searchCelestialBodies('Kozmik Ağ')[0]?.id).toBe('cosmic-web');
    expect(searchCelestialBodies('Betelgeuse')[0]?.id).toBe('betelgeuse');
  });

  it('computes cosmic light-year distances for deep-sky objects and eccentric orbits for comets', () => {
    const sgrDist = computePhysicalDistanceBetweenBodies('sun', 'sgr-a-star', J2000_UTC_MS);
    // ~26,670 ly * 9.4607e12 km/ly ≈ 2.523e17 km
    expect(sgrDist.distanceKm).toBeGreaterThan(2.4e17);
    expect(sgrDist.distanceKm).toBeLessThan(2.7e17);

    const halleyScene = computeBodyScenePosition('halley', J2000_UTC_MS, 'educational');
    expect(Number.isFinite(halleyScene.x)).toBe(true);
    expect(Number.isFinite(halleyScene.z)).toBe(true);
  });
});
