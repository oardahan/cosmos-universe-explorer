import { CELESTIAL_BODIES } from '@/data/solarSystemBodies';
import type { CelestialBodyData } from '@/data/types';

export function normalizeSearchQuery(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim();
}

export function searchCelestialBodies(query: string): CelestialBodyData[] {
  const norm = normalizeSearchQuery(query);
  if (!norm) {
    return CELESTIAL_BODIES;
  }

  const scored = CELESTIAL_BODIES.map((body) => {
    const trNorm = normalizeSearchQuery(body.names.tr);
    const enNorm = normalizeSearchQuery(body.names.en);
    const aliases = body.searchAliases.map(normalizeSearchQuery);
    const classTr = normalizeSearchQuery(body.classificationLabel.tr);
    const classEn = normalizeSearchQuery(body.classificationLabel.en);

    let score = 0;
    if (trNorm === norm || enNorm === norm || body.id === norm) score = 100;
    else if (trNorm.startsWith(norm) || enNorm.startsWith(norm)) score = 85;
    else if (aliases.some((a) => a === norm)) score = 80;
    else if (aliases.some((a) => a.startsWith(norm))) score = 70;
    else if (trNorm.includes(norm) || enNorm.includes(norm)) score = 60;
    else if (aliases.some((a) => a.includes(norm))) score = 50;
    else if (classTr.includes(norm) || classEn.includes(norm)) score = 35;

    return { body, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.body.orderFromSun - b.body.orderFromSun);

  return scored.map((entry) => entry.body);
}
