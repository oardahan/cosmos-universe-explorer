export type Language = 'tr' | 'en';

export interface LocalizedText {
  tr: string;
  en: string;
}

export type CelestialBodyCategory =
  | 'star'
  | 'planet'
  | 'dwarf-planet'
  | 'moon'
  | 'comet'
  | 'spacecraft'
  | 'exoplanet-system'
  | 'black-hole'
  | 'star-cluster'
  | 'nebula'
  | 'galaxy'
  | 'cosmology';

export type CelestialBodySubClass =
  | 'yellow-dwarf'
  | 'red-supergiant'
  | 'terrestrial'
  | 'gas-giant'
  | 'ice-giant'
  | 'dwarf-planet'
  | 'natural-satellite'
  | 'periodic-comet'
  | 'interstellar-probe'
  | 'exoplanet-trap'
  | 'supermassive-black-hole'
  | 'kilonova-gw'
  | 'gravitational-lens'
  | 'open-cluster'
  | 'globular-cluster'
  | 'emission-nebula'
  | 'planetary-nebula'
  | 'supernova-remnant'
  | 'spiral-galaxy'
  | 'interacting-galaxies'
  | 'cosmic-web-cmb';

/**
 * JPL Approximate Positions of the Planets (J2000.0 Ecliptic Frame)
 * Reference: Standish, E.M. / NASA JPL Solar System Dynamics (1800 AD - 2050 AD)
 */
export interface HeliocentricOrbitalElements {
  kind: 'heliocentric-j2000';
  /** Semi-major axis at J2000 (AU) */
  a0: number;
  /** Secular rate of semi-major axis (AU / Julian century) */
  aDot: number;
  /** Eccentricity at J2000 */
  e0: number;
  /** Secular rate of eccentricity (1 / Julian century) */
  eDot: number;
  /** Inclination to J2000 ecliptic (deg) */
  i0: number;
  /** Secular rate of inclination (deg / Julian century) */
  iDot: number;
  /** Mean longitude at J2000 (deg) */
  L0: number;
  /** Mean motion / secular rate of mean longitude (deg / Julian century) */
  LDot: number;
  /** Longitude of perihelion at J2000 (deg) */
  longPeri0: number;
  /** Secular rate of longitude of perihelion (deg / Julian century) */
  longPeriDot: number;
  /** Longitude of ascending node at J2000 (deg) */
  longNode0: number;
  /** Secular rate of longitude of ascending node (deg / Julian century) */
  longNodeDot: number;
  epoch: string;
  coordinateFrame: string;
  validityRange: string;
}

/**
 * Planetocentric Keplerian orbital elements for natural satellites (J2000.0)
 */
export interface SatelliteOrbitalElements {
  kind: 'planetocentric-j2000';
  /** Semi-major axis around parent planet (km) */
  semiMajorAxisKm: number;
  /** Orbital eccentricity */
  eccentricity: number;
  /** Inclination relative to parent equator/orbital plane (deg) */
  inclinationDeg: number;
  /** Mean longitude at J2000 (deg) */
  meanLongitudeJ2000Deg: number;
  /** Mean orbital motion (deg / day), negative if retrograde (e.g. Triton) */
  meanMotionDegPerDay: number;
  /** Argument of periapsis (deg) */
  argPeriapsisDeg: number;
  /** Longitude of ascending node (deg) */
  longAscendingNodeDeg: number;
  /** Visual orbital distance around parent in Educational Scale mode */
  educationalOrbitRadius: number;
  epoch: string;
  coordinateFrame: string;
}

export interface DeepSkyPositionModel {
  kind: 'deep-sky-j2000';
  /** J2000 Right Ascension (deg) */
  raDeg: number;
  /** J2000 Declination (deg) */
  decDeg: number;
  /** Physical distance in light-years */
  distanceLightYears: number;
  /** Scene placement radius on the outer cosmic horizon in Educational Mode */
  sceneHorizonRadius: number;
  epoch: string;
  coordinateFrame: string;
}

export type OrbitalModel =
  | HeliocentricOrbitalElements
  | SatelliteOrbitalElements
  | DeepSkyPositionModel
  | null;

export interface AtmosphereComponent {
  formula: string;
  name: LocalizedText;
  percentage: number;
  color: string;
}

export interface AtmosphereData {
  hasSubstantialAtmosphere: boolean;
  summary: LocalizedText;
  surfacePressureBar: number | null;
  scaleHeightKm: number | null;
  components: AtmosphereComponent[];
}

export interface InternalLayer {
  id: string;
  name: LocalizedText;
  depthOrThicknessKm: string;
  temperatureRangeK: string;
  composition: LocalizedText;
  color: string;
  /** Outer radius fraction (0..1) for concentric cross-section diagram */
  outerRadiusRatio: number;
  isTheoretical?: boolean;
}

export interface SpaceMissionInfo {
  name: string;
  agency: string;
  launchYear: number;
  status: 'active' | 'completed' | 'en-route';
  summary: LocalizedText;
}

export interface PhysicalProperties {
  meanRadiusKm: number;
  equatorialRadiusKm: number;
  diameterKm: number;
  massKg: number;
  earthMassRatio: number;
  volumeKm3: number;
  densityGcm3: number;
  surfaceGravityMs2: number;
  escapeVelocityKms: number;
  /** Sidereal rotation period in hours; negative indicates retrograde rotation */
  siderealRotationHours: number;
  solarDayHours: number | null;
  axialTiltDeg: number;
  meanOrbitalSpeedKms: number;
  siderealOrbitDays: number;
  semiMajorAxisAu: number | null;
  semiMajorAxisKm: number;
  perihelionKm: number | null;
  aphelionKm: number | null;
  orbitalEccentricity: number;
  orbitalInclinationDeg: number;
  temperatureK: {
    min: number | null;
    mean: number;
    max: number | null;
    measurementType: LocalizedText;
  };
  knownMoonsCount: number | null;
  knownMoonsUpdated: string | null;
  hasRingSystem: boolean;
  magneticField: LocalizedText;
}

export type TextureNature =
  | 'observational-mosaic'
  | 'observational-radar'
  | 'hybrid-scientific'
  | 'procedural-shader';

export interface TextureAssetMeta {
  map?: string;
  surfaceMap?: string;
  normalMap?: string;
  bumpMap?: string;
  specularMap?: string;
  cloudsMap?: string;
  nightMap?: string;
  ringMap?: string;
  nature: TextureNature;
  natureNote: LocalizedText;
  sourceCredit: string;
  license: string;
}

export interface SpacePhotoItem {
  id: string;
  nasaId: string;
  imageUrl: string;
  title: LocalizedText;
  caption: LocalizedText;
  mission: string;
  dateCreated: string;
  credit: string;
  sourceArchiveUrl: string;
}

export interface VisualConfig {
  baseColor: string;
  secondaryColor: string;
  orbitLineColor: string;
  atmosphereColor?: string;
  atmosphereOpacity?: number;
  roughness: number;
  metalness: number;
  educationalRadius: number;
  ringInnerRatio?: number;
  ringOuterRatio?: number;
  ringTiltAdjustDeg?: number;
}

export interface DataSourceCitation {
  provider: string;
  title: string;
  url: string;
  referenceDate: string;
}

export interface CelestialBodyData {
  id: string;
  parentId: string | null;
  category: CelestialBodyCategory;
  subClass: CelestialBodySubClass;
  orderFromSun: number;
  names: LocalizedText;
  searchAliases: string[];
  classificationLabel: LocalizedText;
  tagline: LocalizedText;
  overview: LocalizedText;
  habitabilityAssessment: LocalizedText;
  orbital: OrbitalModel;
  physical: PhysicalProperties;
  atmosphere: AtmosphereData;
  internalStructure: {
    isTheoreticalModel: boolean;
    modelNote: LocalizedText;
    layers: InternalLayer[];
  };
  missions: SpaceMissionInfo[];
  facts: LocalizedText[];
  textures: TextureAssetMeta;
  visual: VisualConfig;
  sources: DataSourceCitation[];
}

export type ScaleMode = 'educational' | 'true-scale' | 'comparison';

export type QualityPreset = 'auto' | 'low' | 'medium' | 'high' | 'ultra' | 'cinematic';

export type CameraMode = 'focus' | 'follow' | 'free' | 'overview';
