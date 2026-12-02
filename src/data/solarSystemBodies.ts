import type { CelestialBodyData } from './types';
import { SOLAR_SYSTEM_MAIN_BODIES } from './solarSystemPlanets';
import { SOLAR_SYSTEM_MOONS_AND_DWARFS } from './solarSystemMoonsAndDwarfs';
import { COMETS_AND_DEEP_SKY_BODIES } from './cometsAndDeepSkyData';
import { COSMIC_DISCOVERIES_BODIES } from './cosmicDiscoveriesData';

export const CELESTIAL_BODIES: CelestialBodyData[] = [
  ...SOLAR_SYSTEM_MAIN_BODIES,
  ...SOLAR_SYSTEM_MOONS_AND_DWARFS,
  ...COMETS_AND_DEEP_SKY_BODIES,
  ...COSMIC_DISCOVERIES_BODIES,
];

export const CELESTIAL_BODY_MAP: ReadonlyMap<string, CelestialBodyData> = new Map(
  CELESTIAL_BODIES.map((body) => [body.id, body])
);

export function getBodyById(id: string): CelestialBodyData | undefined {
  return CELESTIAL_BODY_MAP.get(id);
}

export function getChildMoons(parentId: string): CelestialBodyData[] {
  return CELESTIAL_BODIES.filter((b) => b.parentId === parentId && b.category === 'moon').sort(
    (a, b) => a.orderFromSun - b.orderFromSun
  );
}

export interface GuidedTourStop {
  bodyId: string;
  durationSec: number;
  title: { tr: string; en: string };
  narration: { tr: string; en: string };
}

export const SOLAR_SYSTEM_GUIDED_TOUR: GuidedTourStop[] = [
  {
    bodyId: 'sun',
    durationSec: 10,
    title: { tr: '1. Yıldızımız: Güneş', en: '1. Our Star: The Sun' },
    narration: {
      tr: 'Yolculuğumuz Güneş Sistemi kütlesinin %99,86’sını oluşturan Güneş’te başlıyor. Çekirdeğindeki hidrojen füzyonu, sekiz gezegenin tamamını ısıtır ve yörüngede tutar.',
      en: 'Our journey begins at the Sun, holding 99.86% of the Solar System’s mass. Core hydrogen fusion illuminates and binds every world we are about to visit.',
    },
  },
  {
    bodyId: 'mercury',
    durationSec: 9,
    title: { tr: '2. Aşırı Uçların Dünyası: Merkür', en: '2. World of Extremes: Mercury' },
    narration: {
      tr: 'Güneş’e en yakın gezegen Merkür’de koruyucu bir atmosfer yoktur; gündüzleri 430 °C’ye çıkan yüzey geceleri -180 °C’ye düşer.',
      en: 'Closest to the Sun, airless Mercury swings from 430 °C by day to -180 °C at night above an enormous iron core.',
    },
  },
  {
    bodyId: 'venus',
    durationSec: 9,
    title: { tr: '3. Kontrolsüz Sera Etkisi: Venüs', en: '3. Runaway Greenhouse: Venus' },
    narration: {
      tr: 'Kalın sülfürik asit bulutları ve 92 barlık karbondioksit atmosferi Venüs’ü 464 °C yüzey sıcaklığıyla Güneş Sistemi’nin en sıcak gezegeni yapar.',
      en: 'Thick sulfuric acid clouds and a 92-bar CO₂ atmosphere trap heat relentlessly, locking Venus’s surface around 464 °C.',
    },
  },
  {
    bodyId: 'earth',
    durationSec: 11,
    title: { tr: '4. Soluk Mavi Nokta: Dünya ve Ay', en: '4. Pale Blue Dot: Earth & Moon' },
    narration: {
      tr: 'Sıvı su okyanusları, dinamik atmosferi, gece şehir ışıkları ve sadık uydusu Ay ile Dünya, evrende yaşam barındırdığı bilinen tek yuvamızdır.',
      en: 'With liquid oceans, protective atmosphere, glowing night cities, and stabilizing Moon, Earth remains our only known living world.',
    },
  },
  {
    bodyId: 'mars',
    durationSec: 10,
    title: { tr: '5. Kızıl Gezegen: Mars', en: '5. The Red Planet: Mars' },
    narration: {
      tr: 'Olympus Mons volkanı, Valles Marineris kanyonu ve antik göl yataklarıyla Mars, insanlığın robotik kaşiflerle en yoğun incelediği gezegendir.',
      en: 'Home to Olympus Mons and Valles Marineris, Mars preserves ancient river deltas actively explored by robotic rovers.',
    },
  },
  {
    bodyId: 'jupiter',
    durationSec: 11,
    title: { tr: '6. Gezegenlerin Kralı: Jüpiter', en: '6. King of Planets: Jupiter' },
    narration: {
      tr: 'Asteroit Kuşağı’nı aştığımızda dev Jüpiter ve dört büyük Galilei uydusu (Io, Europa, Ganymede, Callisto) karşımıza çıkar.',
      en: 'Beyond the Asteroid Belt rises colossal Jupiter, orbited by volcanic Io and ocean-bearing Europa, Ganymede, and Callisto.',
    },
  },
  {
    bodyId: 'saturn',
    durationSec: 12,
    title: { tr: '7. Halkaların Efendisi: Satürn', en: '7. Jewel of the Solar System: Saturn' },
    narration: {
      tr: 'Milyarlarca su buzu kristaliyle parlayan Satürn halkaları, puslu Titan ve gayzerli okyanus uydusu Enceladus ile çevrilidir.',
      en: 'Saturn’s crystalline water-ice rings span 282,000 km, accompanied by hazy Titan and plume-venting Enceladus.',
    },
  },
  {
    bodyId: 'uranus',
    durationSec: 9,
    title: { tr: '8. Yan Yatmış Buz Devi: Uranüs', en: '8. Sideways Ice Giant: Uranus' },
    narration: {
      tr: '97,77° eksen eğikliğiyle yörüngesinde yan yatmış halde dolanan Uranüs, metan gazının verdiği sakin camgöbeği tonuyla parlar.',
      en: 'Tilted 97.77° onto its side, cyan Uranus experiences extreme 42-year polar summers and winters.',
    },
  },
  {
    bodyId: 'neptune',
    durationSec: 10,
    title: { tr: '9. Süpersonik Sınır: Neptün ve Ötesi', en: '9. Supersonic Frontier: Neptune' },
    narration: {
      tr: 'Güneş’ten 4,5 milyar km uzaktaki Neptün’de saatte 2.100 km hızla esen rüzgârlar ve ters yörüngeli uydusu Triton bizi Kuiper Kuşağı’nın eşiğine ulaştırır.',
      en: '4.5 billion km from the Sun, supersonic winds sweep azure Neptune while captured Triton heralds the Kuiper Belt beyond.',
    },
  },
];
