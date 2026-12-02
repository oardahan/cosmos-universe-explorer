import type { Language } from '@/data/types';

export function formatNumber(
  value: number,
  lang: Language,
  maximumFractionDigits = 2
): string {
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatScientific(value: number, lang: Language, digits = 3): string {
  if (value === 0) return '0';
  const exp = Math.floor(Math.log10(Math.abs(value)));
  if (exp >= -2 && exp < 6) {
    return formatNumber(value, lang, 2);
  }
  const mantissa = value / Math.pow(10, exp);
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  const formattedMantissa = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: digits,
  }).format(mantissa);
  return `${formattedMantissa} × 10^${exp}`;
}

const LIGHT_YEAR_KM = 9_460_730_472_580.8;

export function formatDistanceKmAndAu(
  distanceKm: number,
  distanceAu: number,
  lang: Language
): { primary: string; secondary: string } {
  if (distanceKm >= LIGHT_YEAR_KM * 0.1) {
    const ly = distanceKm / LIGHT_YEAR_KM;
    if (ly >= 1_000_000) {
      const mly = ly / 1_000_000;
      return {
        primary:
          lang === 'tr'
            ? `${formatNumber(mly, lang, 2)} Milyon Işık Yılı`
            : `${formatNumber(mly, lang, 2)} Million ly`,
        secondary: `${formatNumber(ly / 3.26156, lang, 0)} pc`,
      };
    }
    return {
      primary:
        lang === 'tr'
          ? `${formatNumber(ly, lang, ly < 100 ? 2 : 0)} Işık Yılı`
          : `${formatNumber(ly, lang, ly < 100 ? 2 : 0)} light-years`,
      secondary: `${formatNumber(ly / 3.26156, lang, 1)} parsek`,
    };
  }
  if (distanceKm < 2_500_000) {
    return {
      primary: `${formatNumber(distanceKm, lang, 0)} km`,
      secondary: `${formatNumber(distanceAu, lang, 5)} AU`,
    };
  }
  if (distanceKm >= 1_000_000_000) {
    const billions = distanceKm / 1_000_000_000;
    const unit = lang === 'tr' ? 'milyar km' : 'billion km';
    return {
      primary: `${formatNumber(distanceAu, lang, 3)} AU`,
      secondary: `${formatNumber(billions, lang, 2)} ${unit}`,
    };
  }
  const millions = distanceKm / 1_000_000;
  const unit = lang === 'tr' ? 'milyon km' : 'million km';
  return {
    primary: `${formatNumber(distanceAu, lang, 3)} AU`,
    secondary: `${formatNumber(millions, lang, 2)} ${unit}`,
  };
}

export function formatLightTime(seconds: number, lang: Language): string {
  const yearSec = 31_557_600;
  if (seconds >= yearSec * 0.5) {
    const yrs = seconds / yearSec;
    if (yrs >= 1_000_000) {
      return lang === 'tr'
        ? `${formatNumber(yrs / 1_000_000, lang, 2)} milyon yıl ışık yolculuğu`
        : `${formatNumber(yrs / 1_000_000, lang, 2)} Myr light-travel`;
    }
    return lang === 'tr'
      ? `${formatNumber(yrs, lang, 0)} yıl ışık yolculuğu`
      : `${formatNumber(yrs, lang, 0)} yrs light-travel`;
  }
  if (seconds < 60) {
    return lang === 'tr'
      ? `${formatNumber(seconds, lang, 2)} ışık saniyesi`
      : `${formatNumber(seconds, lang, 2)} light-sec`;
  }
  const minutes = Math.floor(seconds / 60);
  const remSec = Math.round(seconds % 60);
  if (minutes < 60) {
    return lang === 'tr'
      ? `${minutes} dk ${remSec} sn ışık süresi`
      : `${minutes}m ${remSec}s light-time`;
  }
  const hours = Math.floor(minutes / 60);
  const remMin = minutes % 60;
  return lang === 'tr'
    ? `${hours} sa ${remMin} dk ışık süresi`
    : `${hours}h ${remMin}m light-time`;
}

export function kelvinToCelsius(kelvin: number): number {
  return kelvin - 273.15;
}

export function formatTemperature(kelvin: number, lang: Language): string {
  const c = kelvinToCelsius(kelvin);
  return `${formatNumber(c, lang, 0)} °C (${formatNumber(kelvin, lang, 0)} K)`;
}

export function formatRotationPeriod(hours: number, lang: Language): string {
  const isRetrograde = hours < 0;
  const absH = Math.abs(hours);
  const retroLabel = isRetrograde
    ? lang === 'tr'
      ? ' (Ters / Retrograd)'
      : ' (Retrograde)'
    : '';

  if (absH < 48) {
    const h = Math.floor(absH);
    const m = Math.round((absH - h) * 60);
    return lang === 'tr'
      ? `${h} sa ${m} dk${retroLabel}`
      : `${h}h ${m}m${retroLabel}`;
  }
  const days = absH / 24;
  return lang === 'tr'
    ? `${formatNumber(days, lang, 2)} Dünya günü${retroLabel}`
    : `${formatNumber(days, lang, 2)} Earth days${retroLabel}`;
}

export function formatOrbitalPeriod(days: number, lang: Language): string {
  if (days > 1_000_000) {
    return lang === 'tr' ? '~225 milyon yıl (Galaktik)' : '~225 Myr (Galactic)';
  }
  if (days < 400) {
    return lang === 'tr'
      ? `${formatNumber(days, lang, 2)} gün`
      : `${formatNumber(days, lang, 2)} days`;
  }
  const years = days / 365.25636;
  return lang === 'tr'
    ? `${formatNumber(years, lang, 2)} yıl (${formatNumber(days, lang, 0)} gün)`
    : `${formatNumber(years, lang, 2)} yrs (${formatNumber(days, lang, 0)} d)`;
}

export function formatSimulationDateTime(utcMs: number, lang: Language): string {
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }).format(new Date(utcMs)) + ' UTC';
}
