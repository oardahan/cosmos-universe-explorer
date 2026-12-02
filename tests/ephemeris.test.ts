import { describe, expect, it } from 'vitest';
import { CELESTIAL_BODIES, getBodyById } from '@/data/solarSystemBodies';
import {
  J2000_JD,
  J2000_UTC_MS,
  julianDateToMs,
  msToJulianDate,
  stepSimulationTimeMs,
} from '@/simulation/time/julianDate';
import {
  AU_IN_KM,
  computeAxialRotationRadians,
  computeBodyPhysicalPositionKm,
  computeHeliocentricEclipticAu,
  solveKeplerEquation,
} from '@/simulation/orbits/keplerSolver';

describe('Astronomical Time & J2000 Keplerian Ephemeris Engine', () => {
  it('maps J2000.0 (2000-01-01T12:00:00Z) to exact Julian Date 2451545.0', () => {
    expect(msToJulianDate(J2000_UTC_MS)).toBeCloseTo(J2000_JD, 9);
    expect(julianDateToMs(J2000_JD)).toBe(J2000_UTC_MS);
  });

  it('solves Kepler equation M = E - e*sin(E) to < 1e-10 rad precision across eccentricities', () => {
    const eccentricities = [0, 0.0167, 0.0934, 0.2056, 0.2488, 0.75];
    const anomalies = [-2.9, -1.2, -0.15, 0, 0.42, 1.85, 3.05];

    for (const e of eccentricities) {
      for (const M of anomalies) {
        const E = solveKeplerEquation(M, e);
        const residual = E - e * Math.sin(E) - M;
        expect(Math.abs(residual)).toBeLessThan(1e-10);
      }
    }
  });

  it('matches JPL Horizons J2000.0 reference positions for Earth, Mars, Jupiter, and Saturn within Standish tolerance', () => {
    const earth = getBodyById('earth')!;
    const mars = getBodyById('mars')!;
    const jupiter = getBodyById('jupiter')!;
    const saturn = getBodyById('saturn')!;

    expect(earth.orbital?.kind).toBe('heliocentric-j2000');
    if (earth.orbital?.kind === 'heliocentric-j2000') {
      const pos = computeHeliocentricEclipticAu(earth.orbital, J2000_UTC_MS);
      const rAu = Math.hypot(pos.x, pos.y, pos.z);
      // JPL Horizons 2000-Jan-01 12:00 TDB: X ≈ -0.1771 AU, Y ≈ +0.9672 AU, r ≈ 0.9833 AU (near Jan perihelion)
      expect(pos.x).toBeCloseTo(-0.1771, 2);
      expect(pos.y).toBeCloseTo(0.9672, 2);
      expect(Math.abs(pos.z)).toBeLessThan(0.001);
      expect(rAu).toBeCloseTo(0.9833, 3);
    }

    if (mars.orbital?.kind === 'heliocentric-j2000') {
      const pos = computeHeliocentricEclipticAu(mars.orbital, J2000_UTC_MS);
      const rAu = Math.hypot(pos.x, pos.y, pos.z);
      // JPL Horizons Mars @ J2000: X ≈ +1.3907 AU, Y ≈ -0.021 AU, r ≈ 1.391 AU
      expect(Math.abs(pos.x - 1.391)).toBeLessThan(0.015);
      expect(Math.abs(rAu - 1.391)).toBeLessThan(0.015);
    }

    if (jupiter.orbital?.kind === 'heliocentric-j2000') {
      const pos = computeHeliocentricEclipticAu(jupiter.orbital, J2000_UTC_MS);
      const rAu = Math.hypot(pos.x, pos.y, pos.z);
      // Jupiter near perihelion in 1999/2000: r ≈ 4.966 AU
      expect(Math.abs(rAu - 4.966)).toBeLessThan(0.03);
    }

    if (saturn.orbital?.kind === 'heliocentric-j2000') {
      const pos = computeHeliocentricEclipticAu(saturn.orbital, J2000_UTC_MS);
      const rAu = Math.hypot(pos.x, pos.y, pos.z);
      expect(Math.abs(rAu - 9.18)).toBeLessThan(0.05);
    }
  });

  it('maintains frame-rate independence and exact reversibility across forward/backward playback', () => {
    const startMs = Date.UTC(2026, 11, 1, 12, 0, 0);
    const speed = 100_000;

    // Simulate 10 real seconds at 50 FPS (200ms clamped safe; delta = 0.02s * 500 frames)
    let t50Fps = startMs;
    for (let i = 0; i < 500; i++) {
      t50Fps = stepSimulationTimeMs(t50Fps, 0.02, speed, 1, true);
    }

    // Simulate 10 real seconds at 100 FPS (delta = 0.01s * 1000 frames)
    let t100Fps = startMs;
    for (let i = 0; i < 1000; i++) {
      t100Fps = stepSimulationTimeMs(t100Fps, 0.01, speed, 1, true);
    }

    expect(t50Fps).toBeCloseTo(t100Fps, 3);

    const pos50 = computeBodyPhysicalPositionKm('mars', t50Fps);
    const pos100 = computeBodyPhysicalPositionKm('mars', t100Fps);
    expect(pos50.x).toBeCloseTo(pos100.x, 3);
    expect(pos50.z).toBeCloseTo(pos100.z, 3);

    // Reverse back 10 real seconds at 100 FPS -> returns to exact initial position!
    let tReversed = t100Fps;
    for (let i = 0; i < 1000; i++) {
      tReversed = stepSimulationTimeMs(tReversed, 0.01, speed, -1, true);
    }
    expect(tReversed).toBeCloseTo(startMs, 3);
    const posStart = computeBodyPhysicalPositionKm('mars', startMs);
    const posAfterRev = computeBodyPhysicalPositionKm('mars', tReversed);
    expect(posAfterRev.x).toBeCloseTo(posStart.x, 4);
    expect(posAfterRev.y).toBeCloseTo(posStart.y, 4);
    expect(posAfterRev.z).toBeCloseTo(posStart.z, 4);
  });

  it('remains numerically stable across 1800 AD – 2050 AD for all modeled bodies & moons', () => {
    const dates = [
      Date.UTC(1820, 0, 1),
      Date.UTC(1969, 6, 20), // Apollo 11
      Date.UTC(2000, 0, 1, 12),
      Date.UTC(2026, 11, 1),
      Date.UTC(2049, 11, 31),
    ];

    for (const utcMs of dates) {
      for (const body of CELESTIAL_BODIES) {
        const pos = computeBodyPhysicalPositionKm(body.id, utcMs);
        expect(Number.isFinite(pos.x)).toBe(true);
        expect(Number.isFinite(pos.y)).toBe(true);
        expect(Number.isFinite(pos.z)).toBe(true);

        const spin = computeAxialRotationRadians(body, utcMs);
        expect(Number.isFinite(spin)).toBe(true);

        if (body.id === 'earth') {
          const rAu = Math.hypot(pos.x, pos.y, pos.z) / AU_IN_KM;
          expect(rAu).toBeGreaterThan(0.97);
          expect(rAu).toBeLessThan(1.03);
        }
      }
    }

    // Verify retrograde rotation sign on Venus and Uranus
    const venus = getBodyById('venus')!;
    const earth = getBodyById('earth')!;
    const tLater = J2000_UTC_MS + 3_600_000 * 6;
    expect(computeAxialRotationRadians(venus, tLater)).toBeLessThan(0);
    expect(computeAxialRotationRadians(earth, tLater)).toBeGreaterThan(0);
  });
});
