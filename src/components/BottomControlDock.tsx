import { useEffect, useState } from 'react';
import {
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Film,
  Maximize2,
  Orbit,
  Pause,
  Play,
  Plus,
  Minus,
  RotateCcw,
  Rewind,
  FastForward,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react';
import { SOLAR_SYSTEM_GUIDED_TOUR } from '@/data/solarSystemBodies';
import { getTranslations } from '@/i18n/translations';
import { simulationClock } from '@/simulation/simulationClock';
import { SPEED_PRESET_OPTIONS } from '@/simulation/time/julianDate';
import { useCosmosStore } from '@/stores/useCosmosStore';
import { formatSimulationDateTime } from '@/utils/formatters';

export function BottomControlDock() {
  const language = useCosmosStore((s) => s.language);
  const isPlaying = useCosmosStore((s) => s.isPlaying);
  const timeSpeed = useCosmosStore((s) => s.timeSpeed);
  const timeDirection = useCosmosStore((s) => s.timeDirection);
  const scaleMode = useCosmosStore((s) => s.scaleMode);
  const showOrbits = useCosmosStore((s) => s.showOrbits);
  const showLabels = useCosmosStore((s) => s.showLabels);
  const cinematicMode = useCosmosStore((s) => s.cinematicMode);
  const photoMode = useCosmosStore((s) => s.photoMode);
  const photoHideHud = useCosmosStore((s) => s.photoHideHud);
  const cameraFov = useCosmosStore((s) => s.cameraFov);
  const tourActive = useCosmosStore((s) => s.tourActive);
  const tourStopIndex = useCosmosStore((s) => s.tourStopIndex);
  const tourAutoAdvance = useCosmosStore((s) => s.tourAutoAdvance);
  const highContrast = useCosmosStore((s) => s.highContrast);

  const togglePlay = useCosmosStore((s) => s.togglePlay);
  const setTimeSpeed = useCosmosStore((s) => s.setTimeSpeed);
  const toggleTimeDirection = useCosmosStore((s) => s.toggleTimeDirection);
  const jumpToDateMs = useCosmosStore((s) => s.jumpToDateMs);
  const resetToLiveNow = useCosmosStore((s) => s.resetToLiveNow);
  const startCollectiveOrbitView = useCosmosStore((s) => s.startCollectiveOrbitView);
  const setScaleMode = useCosmosStore((s) => s.setScaleMode);
  const requestCameraZoom = useCosmosStore((s) => s.requestCameraZoom);
  const requestCameraReset = useCosmosStore((s) => s.requestCameraReset);
  const updatePreferences = useCosmosStore((s) => s.updatePreferences);
  const setCinematicMode = useCosmosStore((s) => s.setCinematicMode);
  const setPhotoMode = useCosmosStore((s) => s.setPhotoMode);
  const setPhotoHideHud = useCosmosStore((s) => s.setPhotoHideHud);
  const setCameraFov = useCosmosStore((s) => s.setCameraFov);
  const triggerScreenshotCapture = useCosmosStore((s) => s.triggerScreenshotCapture);
  const setTourStopIndex = useCosmosStore((s) => s.setTourStopIndex);
  const setTourAutoAdvance = useCosmosStore((s) => s.setTourAutoAdvance);
  const stopGuidedTour = useCosmosStore((s) => s.stopGuidedTour);

  const [simMs, setSimMs] = useState<number>(() => simulationClock.getTimeMs());
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [dateInputValue, setDateInputValue] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );

  useEffect(() => {
    return simulationClock.subscribe((ms) => setSimMs(ms));
  }, []);

  const t = getTranslations(language);
  const glassClass = highContrast ? 'cosmos-glass cosmos-glass-high-contrast' : 'cosmos-glass';

  // Cinematic mode minimal exit pill
  if (cinematicMode) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <button
          type="button"
          onClick={() => setCinematicMode(false)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full cosmos-glass text-xs font-medium text-sky-200 hover:border-sky-400 transition"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{t.camera.exitCinematic} (Esc)</span>
        </button>
      </div>
    );
  }

  // Photo mode minimal HUD
  if (photoMode) {
    return (
      <div className="fixed bottom-4 left-2.5 right-2.5 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-40 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 px-3.5 py-3 rounded-2xl cosmos-glass text-xs">
        <label className="flex items-center gap-2 text-slate-200">
          <span>{t.camera.fov}:</span>
          <input
            type="range"
            min={20}
            max={85}
            value={cameraFov}
            onChange={(e) => setCameraFov(Number(e.target.value))}
            className="w-24 accent-sky-400"
          />
          <span className="font-mono w-8">{cameraFov}°</span>
        </label>

        <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={photoHideHud}
            onChange={(e) => setPhotoHideHud(e.target.checked)}
            className="rounded border-slate-600 bg-slate-900 text-sky-400"
          />
          <span>{t.camera.showHudInPhoto}</span>
        </label>

        <button
          type="button"
          onClick={() => triggerScreenshotCapture()}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.camera.capturePng}</span>
        </button>

        <button
          type="button"
          onClick={() => setPhotoMode(false)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition"
        >
          <X className="w-3.5 h-3.5" />
          <span>{t.camera.exitPhotoMode}</span>
        </button>
      </div>
    );
  }

  const canFullscreen =
    typeof document !== 'undefined' &&
    Boolean(document.documentElement?.requestFullscreen);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  };

  const currentTourStop = SOLAR_SYSTEM_GUIDED_TOUR[tourStopIndex];

  return (
    <>
      {/* Guided Tour Narration Banner */}
      {tourActive && currentTourStop && (
        <div
          className={`fixed bottom-[4.5rem] md:bottom-24 left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-1.25rem)] max-w-2xl max-h-[38dvh] md:max-h-none overflow-y-auto rounded-2xl ${glassClass} p-3.5 sm:p-4 space-y-2`}
          data-testid="guided-tour-banner"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
              {t.tour.activeBadge} ({tourStopIndex + 1} / {SOLAR_SYSTEM_GUIDED_TOUR.length})
            </span>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tourAutoAdvance}
                  onChange={(e) => setTourAutoAdvance(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-900 text-sky-400"
                />
                <span>{t.tour.autoAdvance}</span>
              </label>
              <button
                type="button"
                onClick={stopGuidedTour}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200"
              >
                {t.tour.exit}
              </button>
            </div>
          </div>

          <h3 className="text-sm md:text-base font-display font-bold text-white">
            {currentTourStop.title[language]}
          </h3>
          <p className="text-xs text-slate-200 leading-relaxed">
            {currentTourStop.narration[language]}
          </p>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() =>
                setTourStopIndex(
                  (tourStopIndex - 1 + SOLAR_SYSTEM_GUIDED_TOUR.length) %
                    SOLAR_SYSTEM_GUIDED_TOUR.length
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{t.tour.prev}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setTourStopIndex((tourStopIndex + 1) % SOLAR_SYSTEM_GUIDED_TOUR.length)
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/50 text-xs text-sky-100"
            >
              <span>{t.tour.next}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Date Picker Popover */}
      {datePopoverOpen && (
        <div
          className={`fixed bottom-[4.5rem] md:bottom-20 left-2.5 right-2.5 sm:right-auto sm:left-6 z-40 p-3.5 rounded-2xl ${glassClass} space-y-2.5 sm:w-72`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-white">
            <span>{t.time.pickDate} (1800–2050)</span>
            <button
              type="button"
              onClick={() => setDatePopoverOpen(false)}
              className="p-1 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="text-[11px] font-mono text-sky-300 sm:hidden">
            {formatSimulationDateTime(simMs, language)}
          </div>
          <input
            type="date"
            min="1800-01-01"
            max="2050-12-31"
            value={dateInputValue}
            onChange={(e) => setDateInputValue(e.target.value)}
            data-testid="date-picker-input"
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const parsed = Date.parse(`${dateInputValue}T12:00:00Z`);
                if (!Number.isNaN(parsed)) {
                  jumpToDateMs(parsed);
                  setDatePopoverOpen(false);
                }
              }}
              data-testid="apply-date-btn"
              className="flex-1 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition"
            >
              {t.time.applyDate}
            </button>
            <button
              type="button"
              onClick={() => {
                resetToLiveNow();
                setDatePopoverOpen(false);
              }}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
            >
              {t.time.liveNow}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Quick Scene & Scale Controls Sheet (< md) */}
      {mobileToolsOpen && (
        <div
          className={`md:hidden fixed bottom-[4.5rem] left-2.5 right-2.5 z-40 p-3.5 rounded-2xl ${glassClass} space-y-3 text-xs`}
          data-testid="mobile-tools-sheet"
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white">
              {language === 'tr' ? 'Ölçek, Zaman ve Sahne Kontrolleri' : 'Scale, Time & Scene Controls'}
            </span>
            <button
              type="button"
              onClick={() => setMobileToolsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Scale Mode Switcher */}
          <div className="space-y-1.5">
            <div className="text-[11px] text-slate-400 font-medium">{t.scale.label}</div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setScaleMode('educational');
                  setMobileToolsOpen(false);
                }}
                className={`py-2 px-2 rounded-xl font-medium text-[11px] border transition ${
                  scaleMode === 'educational'
                    ? 'bg-sky-500/25 text-sky-200 border-sky-400/50'
                    : 'bg-slate-900/75 text-slate-300 border-slate-800'
                }`}
              >
                {language === 'tr' ? 'Eğitim' : 'Educational'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setScaleMode('true-scale');
                  setMobileToolsOpen(false);
                }}
                className={`py-2 px-2 rounded-xl font-medium text-[11px] border transition ${
                  scaleMode === 'true-scale'
                    ? 'bg-amber-500/25 text-amber-200 border-amber-400/50'
                    : 'bg-slate-900/75 text-slate-300 border-slate-800'
                }`}
              >
                {language === 'tr' ? 'Gerçek 1:1' : 'True 1:1'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setScaleMode('comparison');
                  setMobileToolsOpen(false);
                }}
                className={`py-2 px-2 rounded-xl font-medium text-[11px] border transition ${
                  scaleMode === 'comparison'
                    ? 'bg-purple-500/25 text-purple-200 border-purple-400/50'
                    : 'bg-slate-900/75 text-slate-300 border-slate-800'
                }`}
              >
                {language === 'tr' ? 'Karşılaştır' : 'Compare'}
              </button>
            </div>
          </div>

          {/* Mobile Quick Speed Presets */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{t.time.speed}</span>
              <button
                type="button"
                onClick={() => {
                  resetToLiveNow();
                  setMobileToolsOpen(false);
                }}
                className="text-sky-300 font-medium"
              >
                {t.time.liveNow} (1x)
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {[
                { val: 1, tr: '1x', en: '1x' },
                { val: 86_400, tr: '1 Gün', en: '1d/s' },
                { val: 2_592_000, tr: '1 Ay', en: '1mo/s' },
                { val: 15_778_800, tr: '6 Ay', en: '6mo/s' },
                { val: 31_557_600, tr: '1 Yıl', en: '1yr/s' },
              ].map((pill) => (
                <button
                  key={pill.val}
                  type="button"
                  onClick={() => {
                    setTimeSpeed(pill.val);
                    if (!isPlaying) togglePlay();
                  }}
                  className={`py-1.5 px-1 rounded-xl font-mono text-[11px] text-center border transition ${
                    timeSpeed === pill.val && isPlaying
                      ? 'bg-sky-500/30 text-sky-200 border-sky-400/50'
                      : 'bg-slate-900/80 text-slate-300 border-slate-800'
                  }`}
                >
                  {language === 'tr' ? pill.tr : pill.en}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Scene & Camera Action Grid */}
          <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => updatePreferences({ showOrbits: !showOrbits })}
              className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl border text-[10px] transition ${
                showOrbits
                  ? 'bg-sky-500/20 text-sky-200 border-sky-400/45'
                  : 'bg-slate-900/70 text-slate-400 border-slate-800'
              }`}
            >
              <Orbit className="w-4 h-4" />
              <span>{language === 'tr' ? 'Yörüngeler' : 'Orbits'}</span>
            </button>

            <button
              type="button"
              onClick={() => updatePreferences({ showLabels: !showLabels })}
              className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl border text-[10px] transition ${
                showLabels
                  ? 'bg-sky-500/20 text-sky-200 border-sky-400/45'
                  : 'bg-slate-900/70 text-slate-400 border-slate-800'
              }`}
            >
              <Tag className="w-4 h-4" />
              <span>{language === 'tr' ? 'Etiketler' : 'Labels'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                requestCameraReset();
                setMobileToolsOpen(false);
              }}
              className="flex flex-col items-center justify-center gap-1 py-2 rounded-xl border bg-slate-900/70 text-slate-200 border-slate-800 text-[10px]"
            >
              <RotateCcw className="w-4 h-4 text-sky-300" />
              <span>{language === 'tr' ? 'Sıfırla' : 'Reset'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTimeDirection}
              className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl border text-[10px] transition ${
                timeDirection === -1
                  ? 'bg-amber-500/25 text-amber-200 border-amber-400/50'
                  : 'bg-slate-900/70 text-slate-200 border-slate-800'
              }`}
            >
              <Rewind className="w-4 h-4" />
              <span>{timeDirection === -1 ? (language === 'tr' ? 'Geri Aktif' : 'Reverse') : (language === 'tr' ? 'Geri Sar' : 'Reverse')}</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => requestCameraZoom(1)}
              className="flex items-center justify-center gap-1 py-2 rounded-xl bg-slate-900/75 border border-slate-800 text-[11px] text-slate-200"
            >
              <Plus className="w-3.5 h-3.5 text-sky-400" />
              <span>Zoom</span>
            </button>
            <button
              type="button"
              onClick={() => requestCameraZoom(-1)}
              className="flex items-center justify-center gap-1 py-2 rounded-xl bg-slate-900/75 border border-slate-800 text-[11px] text-slate-200"
            >
              <Minus className="w-3.5 h-3.5 text-sky-400" />
              <span>Zoom</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileToolsOpen(false);
                setCinematicMode(true);
              }}
              className="flex items-center justify-center gap-1 py-2 rounded-xl bg-slate-900/75 border border-slate-800 text-[11px] text-slate-200"
            >
              <Film className="w-3.5 h-3.5 text-sky-400" />
              <span>{language === 'tr' ? 'Sinema' : 'Cinema'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileToolsOpen(false);
                setPhotoMode(true);
              }}
              className="flex items-center justify-center gap-1 py-2 rounded-xl bg-slate-900/75 border border-slate-800 text-[11px] text-slate-200"
            >
              <Camera className="w-3.5 h-3.5 text-sky-400" />
              <span>{language === 'tr' ? 'Foto' : 'Photo'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Bar (Single-row crisp layout on mobile, rich inline dock on desktop) */}
      <footer
        className={`fixed bottom-2.5 sm:bottom-3 left-2.5 sm:left-3 right-2.5 sm:right-3 z-30 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-2xl ${glassClass} flex md:flex-wrap items-center justify-between gap-1.5 sm:gap-2`}
        style={{
          marginBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {/* Left & Center: Time Controls + Scale Switcher */}
        <div className="flex md:flex-wrap items-center gap-1.5 sm:gap-2 min-w-0 flex-1 md:flex-initial">
          {/* Play / Pause & Direction */}
          <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800/80 shrink-0">
            <button
              type="button"
              onClick={toggleTimeDirection}
              title={timeDirection === 1 ? t.time.reverse : t.time.forward}
              data-testid="time-direction-btn"
              className={`hidden sm:inline-flex p-1.5 rounded-lg text-xs transition ${
                timeDirection === -1
                  ? 'bg-amber-500/25 text-amber-300'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {timeDirection === -1 ? (
                <Rewind className="w-3.5 h-3.5" />
              ) : (
                <FastForward className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? t.time.pause : t.time.play}
              data-testid="time-play-pause-btn"
              className="min-w-[34px] min-h-[34px] sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center p-1.5 rounded-lg bg-sky-500/25 hover:bg-sky-500/35 text-sky-200 border border-sky-400/40 transition"
            >
              {isPlaying ? <Pause className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> : <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5" />}
            </button>

            {/* Human-Readable Astronomical Speed Selector */}
            <select
              aria-label={t.time.speed}
              value={timeSpeed}
              onChange={(e) => {
                setTimeSpeed(Number(e.target.value));
                if (!isPlaying) togglePlay();
              }}
              data-testid="time-speed-select"
              className="bg-transparent !text-xs font-mono text-sky-300 px-1 sm:px-1.5 py-1 max-w-[104px] sm:max-w-none focus:outline-none cursor-pointer"
            >
              {SPEED_PRESET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-slate-950 text-white">
                  {timeDirection === -1 ? '⏪ ' : ''}
                  {opt.shortLabel[language]}
                </option>
              ))}
            </select>
          </div>

          {/* Quick 1-Click Collective Orbit Speed Pills (Wide Desktop 2XL) */}
          <div className="hidden 2xl:inline-flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800/80 text-[11px] shrink-0">
            {[
              { val: 1, tr: '1x Canlı', en: '1x Live' },
              { val: 86_400, tr: '1 Gün/sn', en: '1d/s' },
              { val: 2_592_000, tr: '1 Ay/sn', en: '1mo/s' },
              { val: 15_778_800, tr: '6 Ay/sn', en: '6mo/s' },
              { val: 31_557_600, tr: '1 Yıl/sn', en: '1yr/s' },
            ].map((pill) => (
              <button
                key={pill.val}
                type="button"
                onClick={() => {
                  setTimeSpeed(pill.val);
                  if (!isPlaying) togglePlay();
                }}
                className={`px-2 py-0.5 rounded-lg font-mono transition ${
                  timeSpeed === pill.val && isPlaying
                    ? 'bg-sky-500/30 text-sky-200 border border-sky-400/50'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {language === 'tr' ? pill.tr : pill.en}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => startCollectiveOrbitView(1)}
            data-testid="dock-collective-orbit-btn"
            className="min-h-[36px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/45 text-xs font-medium text-sky-200 transition shrink-0"
          >
            <Orbit className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-sky-300 shrink-0" />
            <span className="hidden min-[400px]:inline truncate">
              {language === 'tr' ? 'Toplu Yörünge' : 'Orbits'}
            </span>
          </button>

          {/* Date Display + Jump + Now */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileToolsOpen(false);
                setDatePopoverOpen(!datePopoverOpen);
              }}
              data-testid="open-date-picker-btn"
              aria-label={t.time.pickDate}
              className="min-h-[36px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-slate-200 transition"
            >
              <Calendar className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-sky-400 shrink-0" />
              <span className="hidden lg:inline">{formatSimulationDateTime(simMs, language)}</span>
              <span className="hidden sm:inline lg:hidden">
                {new Date(simMs).toISOString().slice(0, 10)}
              </span>
            </button>

            <button
              type="button"
              onClick={resetToLiveNow}
              className="hidden lg:inline-flex px-2.5 py-1.5 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 hover:text-white transition"
            >
              {t.time.liveNow}
            </button>
          </div>

          {/* Desktop Scale Switcher */}
          <div
            className="hidden md:inline-flex items-center gap-0.5 bg-slate-950/65 p-1 rounded-xl border border-slate-800/80 text-[11px] shrink-0"
            role="group"
            aria-label={t.scale.label}
          >
            <button
              type="button"
              onClick={() => setScaleMode('educational')}
              data-testid="scale-educational-btn"
              title={t.scale.educationalDesc}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                scaleMode === 'educational'
                  ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.scale.educational}
            </button>
            <button
              type="button"
              onClick={() => setScaleMode('true-scale')}
              data-testid="scale-true-btn"
              title={t.scale.trueScaleDesc}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                scaleMode === 'true-scale'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.scale.trueScale}
            </button>
            <button
              type="button"
              onClick={() => setScaleMode('comparison')}
              data-testid="scale-comparison-btn"
              title={t.scale.comparisonDesc}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                scaleMode === 'comparison'
                  ? 'bg-purple-500/25 text-purple-200 border border-purple-400/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.scale.comparison}
            </button>
          </div>
        </div>

        {/* Mobile Quick Controls Sheet Trigger (< md) */}
        <button
          type="button"
          onClick={() => {
            setDatePopoverOpen(false);
            setMobileToolsOpen(!mobileToolsOpen);
          }}
          aria-label={language === 'tr' ? 'Sahne ve Ölçek Araçları' : 'Scene & Scale Tools'}
          data-testid="mobile-tools-btn"
          className={`md:hidden min-w-[38px] min-h-[36px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition shrink-0 ${
            mobileToolsOpen || scaleMode !== 'educational'
              ? 'bg-sky-500/25 text-sky-200 border-sky-400/50'
              : 'bg-slate-900/80 text-slate-200 border-slate-700/70'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 text-sky-300" />
        </button>

        {/* Desktop Scene & Camera Quick Controls (>= md) */}
        <div className="hidden md:flex items-center gap-1 ml-auto shrink-0">
          <button
            type="button"
            onClick={() => requestCameraZoom(1)}
            title={t.camera.zoomIn}
            aria-label={t.camera.zoomIn}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => requestCameraZoom(-1)}
            title={t.camera.zoomOut}
            aria-label={t.camera.zoomOut}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
          >
            <Minus className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={requestCameraReset}
            title={t.camera.reset}
            aria-label={t.camera.reset}
            data-testid="camera-reset-btn"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => updatePreferences({ showOrbits: !showOrbits })}
            title={t.camera.toggleOrbits}
            aria-label={t.camera.toggleOrbits}
            data-testid="toggle-orbits-btn"
            className={`p-1.5 rounded-lg transition ${
              showOrbits ? 'text-sky-300 bg-sky-500/15' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Orbit className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => updatePreferences({ showLabels: !showLabels })}
            title={t.camera.toggleLabels}
            aria-label={t.camera.toggleLabels}
            data-testid="toggle-labels-btn"
            className={`p-1.5 rounded-lg transition ${
              showLabels ? 'text-sky-300 bg-sky-500/15' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Tag className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setCinematicMode(true)}
            title={t.camera.cinematic}
            aria-label={t.camera.cinematic}
            className="p-1.5 rounded-lg text-slate-300 hover:text-sky-300 hover:bg-slate-800/70 transition"
          >
            <Film className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setPhotoMode(true)}
            title={t.camera.photoMode}
            aria-label={t.camera.photoMode}
            className="p-1.5 rounded-lg text-slate-300 hover:text-sky-300 hover:bg-slate-800/70 transition"
          >
            <Camera className="w-4 h-4" />
          </button>

          {canFullscreen && (
            <button
              type="button"
              onClick={toggleFullscreen}
              title={t.camera.fullscreen}
              aria-label={t.camera.fullscreen}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </>
  );
}
