/**
 * Astronomical Time Utilities
 * Reference Epoch: J2000.0 = 2000-01-01T12:00:00.000Z = JD 2451545.0
 */

export const J2000_UTC_MS = Date.UTC(2000, 0, 1, 12, 0, 0, 0);
export const J2000_JD = 2451545.0;
export const MS_PER_DAY = 86_400_000;
export const DAYS_PER_JULIAN_CENTURY = 36_525;

export const MIN_SIM_UTC_MS = Date.UTC(1800, 0, 1, 0, 0, 0);
export const MAX_SIM_UTC_MS = Date.UTC(2100, 11, 31, 23, 59, 59);

/**
 * Speed multipliers (simulated seconds per real second) spanning real-time
 * up to multi-year/sec collective outer-planet orbital motion.
 */
export const TIME_SPEED_PRESETS = [
  1, // 1 sec/sec (Live)
  100, // 100x
  3_600, // 1 hour/sec (Axial rotation showcase)
  86_400, // 1 day/sec (Moon & Galilean moons orbit)
  604_800, // 1 week/sec (Inner planets flow)
  2_592_000, // 1 month/sec (Collective inner + mid Solar System orbit!)
  15_778_800, // 6 months/sec (Inner + Jupiter/Saturn dance)
  31_557_600, // 1 year/sec (Jupiter 12s/orbit, Saturn 29s/orbit, Uranus/Neptune visible!)
  157_788_000, // 5 years/sec (Full outer Solar System + Kuiper Belt orbit!)
] as const;

export type TimeSpeedMultiplier = number;

export interface SpeedPresetMeta {
  value: number;
  shortLabel: { tr: string; en: string };
  description: { tr: string; en: string };
}

export const SPEED_PRESET_OPTIONS: SpeedPresetMeta[] = [
  {
    value: 1,
    shortLabel: { tr: '1x (Canlı)', en: '1x (Live)' },
    description: { tr: 'Gerçek zamanlı akış (1 sn/sn)', en: 'Real-time (1 sec/sec)' },
  },
  {
    value: 3_600,
    shortLabel: { tr: '1 Saat / sn', en: '1 Hour / s' },
    description: { tr: 'Dünya ve gezegen eksen dönüşü', en: 'Planetary day/night rotation' },
  },
  {
    value: 86_400,
    shortLabel: { tr: '1 Gün / sn', en: '1 Day / s' },
    description: { tr: 'Ay ve uyduların yörünge hareketi', en: 'Moon & satellite orbits' },
  },
  {
    value: 604_800,
    shortLabel: { tr: '1 Hafta / sn', en: '1 Week / s' },
    description: { tr: 'İç gezegenlerin akıcı yörünge dönüşü', en: 'Smooth inner planet orbits' },
  },
  {
    value: 2_592_000,
    shortLabel: { tr: '1 Ay / sn', en: '1 Month / s' },
    description: { tr: 'Toplu gezegen yörünge akışı (Dünya: 12 sn/tur)', en: 'Collective planet flow (Earth: 12s/orbit)' },
  },
  {
    value: 15_778_800,
    shortLabel: { tr: '6 Ay / sn', en: '6 Months / s' },
    description: { tr: 'İç ve dev gezegenlerin toplu dönüşü', en: 'Inner & gas giant orbital dance' },
  },
  {
    value: 31_557_600,
    shortLabel: { tr: '1 Yıl / sn', en: '1 Year / s' },
    description: { tr: 'Jüpiter, Satürn, Uranüs ve Neptün toplu dönüşü', en: 'Full Solar System collective motion' },
  },
  {
    value: 157_788_000,
    shortLabel: { tr: '5 Yıl / sn', en: '5 Years / s' },
    description: { tr: 'En dış gezegenler ve Plüton hızlı yörünge turu', en: 'Outer ice giants & Pluto rapid orbit' },
  },
];

export function msToJulianDate(utcMs: number): number {
  return J2000_JD + (utcMs - J2000_UTC_MS) / MS_PER_DAY;
}

export function julianDateToMs(jd: number): number {
  return J2000_UTC_MS + (jd - J2000_JD) * MS_PER_DAY;
}

export function msToDaysSinceJ2000(utcMs: number): number {
  return (utcMs - J2000_UTC_MS) / MS_PER_DAY;
}

export function msToJulianCenturiesJ2000(utcMs: number): number {
  return msToDaysSinceJ2000(utcMs) / DAYS_PER_JULIAN_CENTURY;
}

/**
 * Advances simulation time deterministically independent of frame rate.
 * Clamps huge tab-background deltas and keeps dates within J2000 ephemeris validity.
 */
export function stepSimulationTimeMs(
  currentSimMs: number,
  realDeltaSeconds: number,
  speedMultiplier: number,
  direction: 1 | -1,
  isPlaying: boolean
): number {
  if (!isPlaying || realDeltaSeconds <= 0) {
    return currentSimMs;
  }
  const clampedDeltaSec = Math.min(realDeltaSeconds, 0.25);
  const next = currentSimMs + clampedDeltaSec * 1000 * speedMultiplier * direction;
  if (next > MAX_SIM_UTC_MS) return MIN_SIM_UTC_MS + ((next - MAX_SIM_UTC_MS) % (MAX_SIM_UTC_MS - MIN_SIM_UTC_MS));
  if (next < MIN_SIM_UTC_MS) return MAX_SIM_UTC_MS - ((MIN_SIM_UTC_MS - next) % (MAX_SIM_UTC_MS - MIN_SIM_UTC_MS));
  return next;
}
