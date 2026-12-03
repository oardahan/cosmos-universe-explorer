import {
  Compass,
  HelpCircle,
  Info,
  Menu,
  Orbit,
  Scale,
  Search,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getBodyById } from '@/data/solarSystemBodies';
import { getTranslations } from '@/i18n/translations';
import { useCosmosStore } from '@/stores/useCosmosStore';
import { spaceAudio } from '@/utils/spaceAudio';

export function TopNavBar() {
  const language = useCosmosStore((s) => s.language);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const scaleMode = useCosmosStore((s) => s.scaleMode);
  const tourActive = useCosmosStore((s) => s.tourActive);
  const leftDrawerOpen = useCosmosStore((s) => s.leftDrawerOpen);
  const audioEnabled = useCosmosStore((s) => s.audioEnabled);
  const audioVolume = useCosmosStore((s) => s.audioVolume);
  const infoPanelOpen = useCosmosStore((s) => s.infoPanelOpen);
  const setInfoPanelOpen = useCosmosStore((s) => s.setInfoPanelOpen);

  const setLeftDrawerOpen = useCosmosStore((s) => s.setLeftDrawerOpen);
  const setScaleMode = useCosmosStore((s) => s.setScaleMode);
  const startCollectiveOrbitView = useCosmosStore((s) => s.startCollectiveOrbitView);
  const startGuidedTour = useCosmosStore((s) => s.startGuidedTour);
  const stopGuidedTour = useCosmosStore((s) => s.stopGuidedTour);
  const selectBody = useCosmosStore((s) => s.selectBody);
  const requestCameraReset = useCosmosStore((s) => s.requestCameraReset);
  const setSearchModalOpen = useCosmosStore((s) => s.setSearchModalOpen);
  const setSettingsModalOpen = useCosmosStore((s) => s.setSettingsModalOpen);
  const setControlsGuideOpen = useCosmosStore((s) => s.setControlsGuideOpen);
  const setEphemerisInfoOpen = useCosmosStore((s) => s.setEphemerisInfoOpen);
  const updatePreferences = useCosmosStore((s) => s.updatePreferences);

  const highContrast = useCosmosStore((s) => s.highContrast);
  const t = getTranslations(language);
  const selectedBody = selectedBodyId ? getBodyById(selectedBodyId) : undefined;
  const parentBody =
    selectedBody?.parentId && selectedBody.parentId !== 'sun'
      ? getBodyById(selectedBody.parentId)
      : undefined;

  const glassClass = highContrast ? 'cosmos-glass cosmos-glass-high-contrast' : 'cosmos-glass';

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    updatePreferences({ audioEnabled: next });
    spaceAudio.setEnabled(next, audioVolume);
  };

  return (
    <header
      className={`fixed top-2.5 sm:top-3 left-2.5 sm:left-3 right-2.5 sm:right-3 z-30 h-12 px-2.5 sm:px-3 md:px-4 rounded-2xl ${glassClass} flex items-center justify-between gap-1.5 sm:gap-2`}
    >
      {/* Left: Drawer toggle + Brand + Mobile Active Body Pill + Desktop Breadcrumb */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => setLeftDrawerOpen(!leftDrawerOpen)}
          aria-label={t.nav.explorerMenu}
          aria-expanded={leftDrawerOpen}
          className={`min-w-[36px] min-h-[36px] inline-flex items-center justify-center p-2 rounded-xl transition shrink-0 ${
            leftDrawerOpen
              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Menu className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            stopGuidedTour();
            if (scaleMode === 'comparison') setScaleMode('educational');
            requestCameraReset();
          }}
          className="flex items-center gap-2 text-left group shrink-0"
        >
          <span className="font-display font-bold tracking-[0.16em] sm:tracking-[0.2em] text-sm md:text-base text-white group-hover:text-sky-300 transition">
            COSMOS
          </span>
        </button>

        {/* Mobile Selected Body Quick Pill (shown when Info Panel is closed so user can reopen in 1 tap) */}
        {selectedBody && !infoPanelOpen && scaleMode !== 'comparison' && (
          <button
            type="button"
            onClick={() => setInfoPanelOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/35 text-[11px] font-medium text-sky-200 max-w-[140px] sm:max-w-[180px] truncate"
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: selectedBody.visual.baseColor }}
            />
            <span className="truncate">{selectedBody.names[language].split(' (')[0]}</span>
          </button>
        )}

        {/* Hierarchical Location Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 pl-2 border-l border-slate-700/60 truncate"
        >
          <button
            type="button"
            onClick={() => requestCameraReset()}
            className="hover:text-sky-300 transition truncate"
          >
            {t.nav.solarSystem}
          </button>
          {parentBody && (
            <>
              <span className="text-slate-600">›</span>
              <button
                type="button"
                onClick={() => selectBody(parentBody.id, true)}
                className="hover:text-sky-300 transition truncate"
              >
                {parentBody.names[language]}
              </button>
            </>
          )}
          {selectedBody && (
            <>
              <span className="text-slate-600">›</span>
              <span className="text-sky-300 font-medium truncate">
                {selectedBody.names[language]}
              </span>
            </>
          )}
        </nav>
      </div>

      {/* Center: Primary Navigation Modes */}
      <nav className="hidden md:flex items-center gap-1 bg-slate-950/55 p-1 rounded-xl border border-slate-800/80">
        <button
          type="button"
          onClick={() => startCollectiveOrbitView(1)}
          data-testid="nav-collective-orbit-btn"
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition ${
            scaleMode === 'educational' && !selectedBodyId && !tourActive
              ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40 shadow-electric'
              : 'text-sky-300 hover:text-white hover:bg-sky-500/15'
          }`}
        >
          <Orbit className="w-3.5 h-3.5" />
          <span>{t.nav.collectiveOrbit}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            stopGuidedTour();
            setScaleMode(scaleMode === 'comparison' ? 'educational' : 'comparison');
          }}
          data-testid="nav-compare-btn"
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition ${
            scaleMode === 'comparison'
              ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>{t.nav.compare}</span>
        </button>

        <button
          type="button"
          onClick={() => (tourActive ? stopGuidedTour() : startGuidedTour())}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition ${
            tourActive
              ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>{t.nav.tour}</span>
        </button>
      </nav>

      {/* Right: Search, Language, Audio, Ephemeris Info, Help, Settings */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setSearchModalOpen(true)}
          data-testid="open-search-btn"
          aria-label={t.nav.searchPlaceholder}
          className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700/60 text-xs text-slate-300 hover:text-white transition"
        >
          <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-sky-400" />
          <span className="hidden sm:inline max-w-[145px] truncate">
            {language === 'tr' ? 'Ara (Satürn, Mars...)' : 'Search (Saturn...)'}
          </span>
          <kbd className="hidden xl:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
            {t.nav.searchShortcut}
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => updatePreferences({ language: language === 'tr' ? 'en' : 'tr' })}
          data-testid="lang-toggle-btn"
          className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center px-2 sm:px-2.5 py-1.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-700/60 text-xs font-mono font-semibold text-sky-300 transition"
          title={t.settings.language}
        >
          {language.toUpperCase()}
        </button>

        <button
          type="button"
          onClick={handleToggleAudio}
          aria-label={t.settings.audioTitle}
          title={t.settings.audioTitle}
          className={`min-w-[36px] min-h-[36px] inline-flex items-center justify-center p-2 rounded-xl transition ${
            audioEnabled
              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setEphemerisInfoOpen(true)}
          aria-label={t.nav.sourcesInfo}
          title={t.nav.sourcesInfo}
          className="hidden sm:inline-flex min-w-[36px] min-h-[36px] items-center justify-center p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition"
        >
          <Info className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setControlsGuideOpen(true)}
          aria-label={t.camera.controlsHelp}
          title={t.camera.controlsHelp}
          className="hidden sm:inline-flex min-w-[36px] min-h-[36px] items-center justify-center p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setSettingsModalOpen(true)}
          data-testid="open-settings-btn"
          aria-label={t.nav.settings}
          title={t.nav.settings}
          className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
