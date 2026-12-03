import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  CameraMode,
  Language,
  QualityPreset,
  ScaleMode,
  SpacePhotoItem,
} from '@/data/types';
import type { TimeSpeedMultiplier } from '@/simulation/time/julianDate';
import { simulationClock } from '@/simulation/simulationClock';

export type InfoPanelTab =
  | 'overview'
  | 'photos'
  | 'physical'
  | 'atmosphere'
  | 'orbit'
  | 'moons'
  | 'interior'
  | 'missions'
  | 'facts';

export interface QualityProfile {
  dpr: [number, number];
  sphereSegments: number;
  starCount: number;
  asteroidCount: number;
  kuiperCount: number;
  enableShadows: boolean;
  enablePostProcessing: boolean;
  bloomIntensity: number;
}

export function resolveQualityProfile(
  preset: QualityPreset,
  enableBloomPref: boolean
): QualityProfile {
  let effective: Exclude<QualityPreset, 'auto'> = 'high';
  const isMobileViewport =
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches));

  if (preset === 'auto') {
    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
    const mem =
      typeof navigator !== 'undefined' && 'deviceMemory' in navigator
        ? Number((navigator as unknown as { deviceMemory?: number }).deviceMemory || 8)
        : 8;
    if (cores <= 2 || mem <= 2) effective = 'low';
    else if (isMobileViewport || cores <= 4 || mem <= 4) effective = 'medium';
    else effective = 'high';
  } else {
    effective = preset;
  }

  switch (effective) {
    case 'low':
      return {
        dpr: [1, 1],
        sphereSegments: 32,
        starCount: 2500,
        asteroidCount: 350,
        kuiperCount: 250,
        enableShadows: false,
        enablePostProcessing: false,
        bloomIntensity: 0,
      };
    case 'medium':
      return {
        dpr: [1, 1.5],
        sphereSegments: 48,
        starCount: 5500,
        asteroidCount: 750,
        kuiperCount: 450,
        enableShadows: false,
        enablePostProcessing: preset === 'auto' && isMobileViewport ? false : enableBloomPref,
        bloomIntensity: preset === 'auto' && isMobileViewport ? 0 : 0.55,
      };
    case 'high':
      return {
        dpr: preset === 'auto' ? [1, 1.5] : [1, 1.75],
        sphereSegments: 64,
        starCount: 9500,
        asteroidCount: 1200,
        kuiperCount: 800,
        enableShadows: preset !== 'auto',
        enablePostProcessing: enableBloomPref,
        bloomIntensity: 0.75,
      };
    case 'ultra':
      return {
        dpr: [1, 2],
        sphereSegments: 96,
        starCount: 15000,
        asteroidCount: 2400,
        kuiperCount: 1500,
        enableShadows: true,
        enablePostProcessing: enableBloomPref,
        bloomIntensity: 0.9,
      };
    case 'cinematic':
      return {
        dpr: [1.25, 2],
        sphereSegments: 96,
        starCount: 18000,
        asteroidCount: 2800,
        kuiperCount: 1800,
        enableShadows: true,
        enablePostProcessing: true,
        bloomIntensity: 1.15,
      };
  }
}

export interface CosmosPreferences {
  language: Language;
  qualityPreset: QualityPreset;
  showOrbits: boolean;
  showLabels: boolean;
  showBelts: boolean;
  enableAtmosphere: boolean;
  enableBloom: boolean;
  starDensityMultiplier: number;
  cameraSensitivity: number;
  audioEnabled: boolean;
  audioVolume: number;
  reducedMotion: boolean;
  highContrast: boolean;
  fontScale: number;
  showFps: boolean;
  skipIntroOnStartup: boolean;
}

export const DEFAULT_PREFERENCES: CosmosPreferences = {
  language: 'tr',
  qualityPreset: 'auto',
  showOrbits: true,
  showLabels: true,
  showBelts: true,
  enableAtmosphere: true,
  enableBloom: true,
  starDensityMultiplier: 1.0,
  cameraSensitivity: 1.0,
  audioEnabled: false,
  audioVolume: 0.45,
  reducedMotion:
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  highContrast: false,
  fontScale: 1.0,
  showFps: false,
  skipIntroOnStartup: false,
};

export interface CosmosState extends CosmosPreferences {
  // Session / runtime state
  introVisible: boolean;
  selectedBodyId: string | null;
  hoveredBodyId: string | null;
  activeTab: InfoPanelTab;
  infoPanelOpen: boolean;
  leftDrawerOpen: boolean;
  settingsModalOpen: boolean;
  controlsGuideOpen: boolean;
  ephemerisInfoOpen: boolean;
  searchModalOpen: boolean;

  // Time controls
  isPlaying: boolean;
  timeSpeed: TimeSpeedMultiplier;
  timeDirection: 1 | -1;

  // Scale & Comparison
  scaleMode: ScaleMode;
  comparisonBodyIds: string[];
  comparisonDrawerOpen: boolean;
  userMassKg: number;

  // Camera & Special Modes
  showCloudsLayer: boolean;
  lightbox: {
    photos: SpacePhotoItem[];
    index: number;
    bodyName: string;
  } | null;
  cameraMode: CameraMode;
  cameraFlightNonce: number;
  cameraZoomDeltaRequest: number;
  cameraResetNonce: number;
  cameraFov: number;
  cinematicMode: boolean;
  photoMode: boolean;
  photoHideHud: boolean;
  captureScreenshotNonce: number;

  // Guided Tour
  tourActive: boolean;
  tourStopIndex: number;
  tourAutoAdvance: boolean;

  // Actions
  dismissIntro: (mode?: 'explore' | 'overview' | 'tour' | 'comparison') => void;
  selectBody: (bodyId: string | null, openPanel?: boolean) => void;
  setHoveredBody: (bodyId: string | null) => void;
  setActiveTab: (tab: InfoPanelTab) => void;
  setInfoPanelOpen: (open: boolean) => void;
  setLeftDrawerOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;
  setControlsGuideOpen: (open: boolean) => void;
  setEphemerisInfoOpen: (open: boolean) => void;
  setSearchModalOpen: (open: boolean) => void;

  togglePlay: () => void;
  setIsPlaying: (playing: boolean) => void;
  setTimeSpeed: (speed: TimeSpeedMultiplier) => void;
  toggleTimeDirection: () => void;
  jumpToDateMs: (utcMs: number) => void;
  resetToLiveNow: () => void;

  setScaleMode: (mode: ScaleMode) => void;
  setComparisonBodies: (ids: string[]) => void;
  toggleComparisonBody: (id: string) => void;
  setUserMassKg: (kg: number) => void;

  setCameraMode: (mode: CameraMode) => void;
  toggleCloudsLayer: () => void;
  openPhotoLightbox: (photos: SpacePhotoItem[], index: number, bodyName: string) => void;
  closePhotoLightbox: () => void;
  stepPhotoLightbox: (delta: 1 | -1) => void;
  requestCameraZoom: (delta: number) => void;
  requestCameraReset: () => void;
  setCameraFov: (fov: number) => void;
  setCinematicMode: (active: boolean) => void;
  setPhotoMode: (active: boolean) => void;
  setPhotoHideHud: (hide: boolean) => void;
  triggerScreenshotCapture: () => void;

  startGuidedTour: () => void;
  startCollectiveOrbitView: (speed?: TimeSpeedMultiplier) => void;
  stopGuidedTour: () => void;
  setTourStopIndex: (index: number) => void;
  setTourAutoAdvance: (auto: boolean) => void;

  updatePreferences: (partial: Partial<CosmosPreferences>) => void;
  resetPreferences: () => void;
}

export const useCosmosStore = create<CosmosState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PREFERENCES,

      introVisible: true,
      selectedBodyId: 'earth',
      hoveredBodyId: null,
      activeTab: 'overview',
      infoPanelOpen: false,
      leftDrawerOpen: typeof window !== 'undefined' ? window.innerWidth >= 1150 : true,
      settingsModalOpen: false,
      controlsGuideOpen: false,
      ephemerisInfoOpen: false,
      searchModalOpen: false,

      isPlaying: true,
      timeSpeed: 1, // 1x (Live) real-time flow on startup
      timeDirection: 1,

      scaleMode: 'educational',
      comparisonBodyIds: ['earth', 'mars', 'jupiter'],
      comparisonDrawerOpen: false,
      userMassKg: 70,

      cameraMode: 'focus',
      showCloudsLayer: true,
      lightbox: null,
      cameraFlightNonce: 1,
      cameraZoomDeltaRequest: 0,
      cameraResetNonce: 0,
      cameraFov: 45,
      cinematicMode: false,
      photoMode: false,
      photoHideHud: false,
      captureScreenshotNonce: 0,

      tourActive: false,
      tourStopIndex: 0,
      tourAutoAdvance: true,

      dismissIntro: (mode = 'explore') => {
        if (mode === 'tour') {
          set({
            introVisible: false,
            scaleMode: 'educational',
            tourActive: true,
            tourStopIndex: 0,
            selectedBodyId: 'sun',
            infoPanelOpen: false,
            cameraMode: 'focus',
      showCloudsLayer: true,
      lightbox: null,
            cameraFlightNonce: get().cameraFlightNonce + 1,
          });
          return;
        }
        if (mode === 'comparison') {
          set({
            introVisible: false,
            scaleMode: 'comparison',
            comparisonDrawerOpen: true,
            tourActive: false,
            infoPanelOpen: false,
            cameraMode: 'overview',
            cameraFlightNonce: get().cameraFlightNonce + 1,
          });
          return;
        }
        if (mode === 'overview') {
          set({
            introVisible: false,
            scaleMode: 'educational',
            selectedBodyId: null,
            infoPanelOpen: false,
            showOrbits: true,
            isPlaying: true,
            timeDirection: 1,
            timeSpeed: 1, // 1x (Live) real-time collective orbit view
            cameraMode: 'overview',
            cameraResetNonce: get().cameraResetNonce + 1,
          });
          return;
        }
        set({
          introVisible: false,
          scaleMode: 'educational',
          selectedBodyId: 'earth',
          infoPanelOpen: true,
          isPlaying: true,
          timeDirection: 1,
          timeSpeed: 1,
          cameraMode: 'focus',
          showCloudsLayer: true,
          lightbox: null,
          cameraFlightNonce: get().cameraFlightNonce + 1,
        });
      },

      selectBody: (bodyId, openPanel = true) =>
        set((state) => ({
          selectedBodyId: bodyId,
          infoPanelOpen: bodyId ? openPanel : false,
          leftDrawerOpen:
            typeof window !== 'undefined' && window.innerWidth < 768
              ? false
              : state.leftDrawerOpen,
          cameraMode: bodyId ? (state.cameraMode === 'follow' ? 'follow' : 'focus') : 'overview',
          cameraFlightNonce: state.cameraFlightNonce + 1,
        })),

      setHoveredBody: (bodyId) => set({ hoveredBodyId: bodyId }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setInfoPanelOpen: (open) =>
        set((state) => ({
          infoPanelOpen: open,
          leftDrawerOpen:
            open && typeof window !== 'undefined' && window.innerWidth < 768
              ? false
              : state.leftDrawerOpen,
        })),
      setLeftDrawerOpen: (open) =>
        set((state) => ({
          leftDrawerOpen: open,
          infoPanelOpen:
            open && typeof window !== 'undefined' && window.innerWidth < 768
              ? false
              : state.infoPanelOpen,
        })),
      setSettingsModalOpen: (open) => set({ settingsModalOpen: open }),
      setControlsGuideOpen: (open) => set({ controlsGuideOpen: open }),
      setEphemerisInfoOpen: (open) => set({ ephemerisInfoOpen: open }),
      setSearchModalOpen: (open) => set({ searchModalOpen: open }),

      togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
      setIsPlaying: (playing) => set({ isPlaying: playing }),
      setTimeSpeed: (speed) => set({ timeSpeed: speed }),
      toggleTimeDirection: () =>
        set((s) => ({ timeDirection: s.timeDirection === 1 ? -1 : 1 })),
      jumpToDateMs: (utcMs) => {
        simulationClock.setTimeMs(utcMs, true);
      },
      resetToLiveNow: () => {
        simulationClock.setTimeMs(Date.now(), true);
        set({ timeDirection: 1, timeSpeed: 1, isPlaying: true });
      },

      setScaleMode: (mode) =>
        set((s) => ({
          scaleMode: mode,
          comparisonDrawerOpen: mode === 'comparison',
          tourActive: mode === 'comparison' ? false : s.tourActive,
          cameraFlightNonce: s.cameraFlightNonce + 1,
        })),

      setComparisonBodies: (ids) =>
        set((s) => ({
          comparisonBodyIds: ids.slice(0, 6),
          cameraFlightNonce: s.cameraFlightNonce + 1,
        })),

      toggleComparisonBody: (id) =>
        set((s) => {
          const exists = s.comparisonBodyIds.includes(id);
          if (exists) {
            if (s.comparisonBodyIds.length <= 2) return s;
            return {
              comparisonBodyIds: s.comparisonBodyIds.filter((item) => item !== id),
              cameraFlightNonce: s.cameraFlightNonce + 1,
            };
          }
          if (s.comparisonBodyIds.length >= 6) {
            return {
              comparisonBodyIds: [...s.comparisonBodyIds.slice(1), id],
              cameraFlightNonce: s.cameraFlightNonce + 1,
            };
          }
          return {
            comparisonBodyIds: [...s.comparisonBodyIds, id],
            cameraFlightNonce: s.cameraFlightNonce + 1,
          };
        }),

      setUserMassKg: (kg) => set({ userMassKg: Math.max(1, Math.min(999, kg)) }),

      setCameraMode: (mode) =>
        set((s) => ({
          cameraMode: mode,
          cameraFlightNonce: mode === 'overview' ? s.cameraFlightNonce + 1 : s.cameraFlightNonce,
        })),

      toggleCloudsLayer: () => set((s) => ({ showCloudsLayer: !s.showCloudsLayer })),

      openPhotoLightbox: (photos, index, bodyName) =>
        set({ lightbox: { photos, index, bodyName } }),

      closePhotoLightbox: () => set({ lightbox: null }),

      stepPhotoLightbox: (delta) =>
        set((s) => {
          if (!s.lightbox || s.lightbox.photos.length === 0) return s;
          const len = s.lightbox.photos.length;
          const nextIdx = (s.lightbox.index + delta + len) % len;
          return { lightbox: { ...s.lightbox, index: nextIdx } };
        }),

      requestCameraZoom: (delta) =>
        set((s) => ({ cameraZoomDeltaRequest: s.cameraZoomDeltaRequest + delta })),

      requestCameraReset: () =>
        set((s) => ({
          selectedBodyId: null,
          infoPanelOpen: false,
          cameraMode: 'overview',
          cameraFov: 45,
          cameraResetNonce: s.cameraResetNonce + 1,
        })),

      setCameraFov: (fov) => set({ cameraFov: Math.max(20, Math.min(85, fov)) }),

      setCinematicMode: (active) =>
        set({
          cinematicMode: active,
          photoMode: active ? false : get().photoMode,
        }),

      setPhotoMode: (active) =>
        set({
          photoMode: active,
          cinematicMode: active ? false : get().cinematicMode,
          photoHideHud: false,
        }),

      setPhotoHideHud: (hide) => set({ photoHideHud: hide }),

      triggerScreenshotCapture: () =>
        set((s) => ({ captureScreenshotNonce: s.captureScreenshotNonce + 1 })),

      startGuidedTour: () =>
        set((s) => ({
          tourActive: true,
          tourStopIndex: 0,
          scaleMode: 'educational',
          comparisonDrawerOpen: false,
          selectedBodyId: 'sun',
          infoPanelOpen: false,
          cameraMode: 'focus',
      showCloudsLayer: true,
      lightbox: null,
          cameraFlightNonce: s.cameraFlightNonce + 1,
        })),

      startCollectiveOrbitView: (speed = 1) =>
        set((s) => ({
          tourActive: false,
          scaleMode: 'educational',
          comparisonDrawerOpen: false,
          selectedBodyId: null,
          infoPanelOpen: false,
          leftDrawerOpen:
            typeof window !== 'undefined' && window.innerWidth < 768 ? false : s.leftDrawerOpen,
          showOrbits: true,
          isPlaying: true,
          timeDirection: 1,
          timeSpeed: speed,
          cameraMode: 'overview',
          cameraResetNonce: s.cameraResetNonce + 1,
        })),

      stopGuidedTour: () => set({ tourActive: false }),

      setTourStopIndex: (index) =>
        set((s) => ({
          tourStopIndex: index,
          cameraFlightNonce: s.cameraFlightNonce + 1,
        })),

      setTourAutoAdvance: (auto) => set({ tourAutoAdvance: auto }),

      updatePreferences: (partial) => set((state) => ({ ...state, ...partial })),

      resetPreferences: () =>
        set((state) => ({
          ...state,
          ...DEFAULT_PREFERENCES,
          cameraFov: 45,
        })),
    }),
    {
      name: 'cosmos.preferences.v1',
      partialize: (state): CosmosPreferences => ({
        language: state.language,
        qualityPreset: state.qualityPreset,
        showOrbits: state.showOrbits,
        showLabels: state.showLabels,
        showBelts: state.showBelts,
        enableAtmosphere: state.enableAtmosphere,
        enableBloom: state.enableBloom,
        starDensityMultiplier: state.starDensityMultiplier,
        cameraSensitivity: state.cameraSensitivity,
        audioEnabled: state.audioEnabled,
        audioVolume: state.audioVolume,
        reducedMotion: state.reducedMotion,
        highContrast: state.highContrast,
        fontScale: state.fontScale,
        showFps: state.showFps,
        skipIntroOnStartup: state.skipIntroOnStartup,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.skipIntroOnStartup) {
          state.introVisible = false;
        }
      },
    }
  )
);
