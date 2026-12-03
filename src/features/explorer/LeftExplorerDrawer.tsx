import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Compass,
  HelpCircle,
  Info,
  Orbit,
  Scale,
  Sparkles,
  X,
} from 'lucide-react';
import { CELESTIAL_BODIES, getBodyById } from '@/data/solarSystemBodies';
import { getTranslations } from '@/i18n/translations';
import { useCosmosStore } from '@/stores/useCosmosStore';
import { spaceAudio } from '@/utils/spaceAudio';

export function LeftExplorerDrawer() {
  const leftDrawerOpen = useCosmosStore((s) => s.leftDrawerOpen);
  const setLeftDrawerOpen = useCosmosStore((s) => s.setLeftDrawerOpen);
  const language = useCosmosStore((s) => s.language);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const selectBody = useCosmosStore((s) => s.selectBody);
  const scaleMode = useCosmosStore((s) => s.scaleMode);
  const setScaleMode = useCosmosStore((s) => s.setScaleMode);
  const startCollectiveOrbitView = useCosmosStore((s) => s.startCollectiveOrbitView);
  const startGuidedTour = useCosmosStore((s) => s.startGuidedTour);
  const setControlsGuideOpen = useCosmosStore((s) => s.setControlsGuideOpen);
  const setEphemerisInfoOpen = useCosmosStore((s) => s.setEphemerisInfoOpen);
  const showBelts = useCosmosStore((s) => s.showBelts);
  const updatePreferences = useCosmosStore((s) => s.updatePreferences);
  const highContrast = useCosmosStore((s) => s.highContrast);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    star: true,
    planets: true,
    exoplanets: true,
    moons: false,
    dwarfs: false,
    comets: true,
    blackHoles: true,
    clustersNebulae: true,
    galaxies: true,
  });

  const t = getTranslations(language);

  if (!leftDrawerOpen) return null;

  const stars = CELESTIAL_BODIES.filter((b) => b.category === 'star');
  const planets = CELESTIAL_BODIES.filter((b) => b.category === 'planet').sort(
    (a, b) => a.orderFromSun - b.orderFromSun
  );
  const exoplanets = CELESTIAL_BODIES.filter((b) => b.category === 'exoplanet-system');
  const moons = CELESTIAL_BODIES.filter((b) => b.category === 'moon').sort(
    (a, b) => a.orderFromSun - b.orderFromSun
  );
  const dwarfs = CELESTIAL_BODIES.filter((b) => b.category === 'dwarf-planet').sort(
    (a, b) => a.orderFromSun - b.orderFromSun
  );
  const comets = CELESTIAL_BODIES.filter(
    (b) => b.category === 'comet' || b.category === 'spacecraft'
  ).sort((a, b) => a.orderFromSun - b.orderFromSun);
  const blackHoles = CELESTIAL_BODIES.filter((b) => b.category === 'black-hole');
  const clustersNebulae = CELESTIAL_BODIES.filter(
    (b) => b.category === 'star-cluster' || b.category === 'nebula'
  );
  const galaxies = CELESTIAL_BODIES.filter(
    (b) => b.category === 'galaxy' || b.category === 'cosmology'
  );

  const toggleGroup = (key: string) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const handlePick = (id: string) => {
    spaceAudio.playSelectChime();
    if (scaleMode === 'comparison') {
      useCosmosStore.getState().toggleComparisonBody(id);
    } else {
      selectBody(id, true);
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setLeftDrawerOpen(false);
    }
  };

  const glassClass = highContrast ? 'cosmos-glass cosmos-glass-high-contrast' : 'cosmos-glass';

  const groups = [
    { key: 'star', title: t.nav.categories.star, items: stars },
    { key: 'planets', title: t.nav.categories.planets, items: planets },
    { key: 'exoplanets', title: t.nav.categories.exoplanets, items: exoplanets },
    { key: 'comets', title: t.nav.categories.comets, items: comets },
    { key: 'blackHoles', title: t.nav.categories.blackHoles, items: blackHoles },
    { key: 'clustersNebulae', title: t.nav.categories.clustersNebulae, items: clustersNebulae },
    { key: 'galaxies', title: t.nav.categories.galaxies, items: galaxies },
    { key: 'dwarfs', title: t.nav.categories.dwarfs, items: dwarfs },
    { key: 'moons', title: t.nav.categories.moons, items: moons },
  ];

  return (
    <>
      {/* Mobile click-outside backdrop */}
      <div
        className="md:hidden fixed inset-0 z-30 bg-black/55 backdrop-blur-[2px]"
        onClick={() => setLeftDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside
        aria-label={t.nav.explorerMenu}
        className={`fixed left-2.5 sm:left-3 bottom-[4.5rem] md:bottom-24 z-40 md:z-20 w-[min(20rem,86vw)] md:w-64 rounded-2xl ${glassClass} flex flex-col overflow-hidden`}
        style={{ top: '4.1rem' }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              {t.nav.explorerMenu}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setLeftDrawerOpen(false)}
            aria-label="Close Explorer"
            className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile-friendly primary mode shortcuts */}
        <div className="md:hidden grid grid-cols-2 gap-1.5 px-3 py-2.5 border-b border-slate-800/70">
          <button
            type="button"
            onClick={() => {
              startCollectiveOrbitView(1);
              setLeftDrawerOpen(false);
            }}
            className="col-span-2 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-sky-500/20 text-xs font-medium text-sky-200 border border-sky-400/45"
          >
            <Orbit className="w-3.5 h-3.5 text-sky-300" />
            <span>{t.nav.collectiveOrbit}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setScaleMode(scaleMode === 'comparison' ? 'educational' : 'comparison');
              setLeftDrawerOpen(false);
            }}
            className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-900/80 text-xs text-slate-200 border border-slate-700/60"
          >
            <Scale className="w-3.5 h-3.5 text-sky-400" />
            <span className="truncate">{t.nav.compare}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              startGuidedTour();
              setLeftDrawerOpen(false);
            }}
            className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-900/80 text-xs text-slate-200 border border-slate-700/60"
          >
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            <span className="truncate">{t.nav.tour}</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-2">
          {groups.map((group) => {
            const isOpen = openGroups[group.key];
            return (
              <div key={group.key} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.key)}
                  className="w-full flex items-center justify-between px-2 py-2 md:py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-200 transition"
                >
                  <span className="text-left">
                    {group.title} ({group.items.length})
                  </span>
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-0.5">
                    {group.items.map((body) => {
                      const isSelected = selectedBodyId === body.id;
                      const parent = body.parentId ? getBodyById(body.parentId) : undefined;
                      return (
                        <button
                          key={body.id}
                          type="button"
                          onClick={() => handlePick(body.id)}
                          data-testid={`explorer-item-${body.id}`}
                          className={`w-full flex items-center justify-between px-3 py-2.5 md:px-2.5 md:py-1.5 rounded-xl text-left text-[13px] md:text-xs transition ${
                            isSelected
                              ? 'bg-sky-500/20 text-sky-100 border border-sky-400/50 font-medium'
                              : 'text-slate-300 hover:bg-slate-800/55 hover:text-white border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-3 h-3 md:w-2.5 md:h-2.5 rounded-full shrink-0 shadow-sm"
                              style={{
                                background: `radial-gradient(circle at 30% 30%, ${body.visual.baseColor}, ${body.visual.secondaryColor})`,
                              }}
                            />
                            <span className="truncate">{body.names[language]}</span>
                          </div>
                          {body.category === 'moon' && parent && (
                            <span className="text-[10px] text-slate-500 shrink-0 ml-1">
                              {parent.names[language]}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Asteroid & Kuiper Belts toggle */}
          <div className="pt-2.5 px-2 border-t border-slate-800/80 space-y-2">
            <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer py-1">
              <span>{t.settings.showBelts}</span>
              <input
                type="checkbox"
                checked={showBelts}
                onChange={(e) => updatePreferences({ showBelts: e.target.checked })}
                className="w-4 h-4 rounded border-slate-600 bg-slate-900 text-sky-400 focus:ring-sky-400"
              />
            </label>
            <p className="text-[11px] text-slate-500 leading-snug">{t.nav.beltsNote}</p>
          </div>

          {/* Mobile Help & Scientific Sources Shortcuts */}
          <div className="sm:hidden pt-2 px-1 pb-1 border-t border-slate-800/80 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setLeftDrawerOpen(false);
                setControlsGuideOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-slate-900/75 border border-slate-800 text-[11px] text-slate-300"
            >
              <HelpCircle className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate">{t.camera.controlsHelp}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLeftDrawerOpen(false);
                setEphemerisInfoOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-slate-900/75 border border-slate-800 text-[11px] text-slate-300"
            >
              <Info className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate">{t.nav.sourcesInfo}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
