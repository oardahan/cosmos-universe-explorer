import { useState } from 'react';
import { ChevronDown, ChevronUp, Scale, X } from 'lucide-react';
import { CELESTIAL_BODIES, getBodyById } from '@/data/solarSystemBodies';
import type { CelestialBodyData } from '@/data/types';
import { getTranslations } from '@/i18n/translations';
import { calculateWeightAcrossWorlds } from '@/simulation/scale/scaleEngine';
import { useCosmosStore } from '@/stores/useCosmosStore';
import { formatNumber, formatOrbitalPeriod, formatTemperature } from '@/utils/formatters';

export function ComparisonPanel() {
  const scaleMode = useCosmosStore((s) => s.scaleMode);
  const language = useCosmosStore((s) => s.language);
  const comparisonBodyIds = useCosmosStore((s) => s.comparisonBodyIds);
  const userMassKg = useCosmosStore((s) => s.userMassKg);
  const highContrast = useCosmosStore((s) => s.highContrast);

  const setComparisonBodies = useCosmosStore((s) => s.setComparisonBodies);
  const toggleComparisonBody = useCosmosStore((s) => s.toggleComparisonBody);
  const setUserMassKg = useCosmosStore((s) => s.setUserMassKg);
  const setScaleMode = useCosmosStore((s) => s.setScaleMode);

  const [minimized, setMinimized] = useState(false);
  const [subView, setSubView] = useState<'metrics' | 'weight'>('metrics');

  if (scaleMode !== 'comparison') return null;

  const t = getTranslations(language);
  const comparedBodies = comparisonBodyIds
    .map((id) => getBodyById(id))
    .filter((b): b is CelestialBodyData => Boolean(b));

  const maxDiam = Math.max(...comparedBodies.map((b) => b.physical.diameterKm), 1);
  const weights = calculateWeightAcrossWorlds(userMassKg);

  const glassClass = highContrast ? 'cosmos-glass cosmos-glass-high-contrast' : 'cosmos-glass';

  const presets: { label: string; ids: string[] }[] = [
    { label: t.comparison.presets.earthMoon, ids: ['earth', 'moon'] },
    { label: t.comparison.presets.earthMars, ids: ['earth', 'mars'] },
    { label: t.comparison.presets.earthJupiter, ids: ['earth', 'jupiter'] },
    { label: t.comparison.presets.earthSun, ids: ['earth', 'jupiter', 'sun'] },
    { label: t.comparison.presets.sunBetelgeuse, ids: ['sun', 'betelgeuse'] },
    { label: t.comparison.presets.giants, ids: ['jupiter', 'saturn', 'uranus', 'neptune'] },
  ];

  return (
    <section
      aria-label={t.comparison.title}
      data-testid="comparison-panel"
      className={`fixed left-2.5 right-2.5 md:left-3 md:right-3 bottom-[4.4rem] md:bottom-20 z-20 max-w-5xl mx-auto rounded-2xl ${glassClass} overflow-hidden transition-all`}
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 border-b border-slate-800/80">
        <div className="flex items-center gap-2 min-w-0">
          <Scale className="w-4 h-4 text-sky-400 shrink-0" />
          <h2 className="text-xs sm:text-sm font-display font-semibold text-white truncate">
            <span className="sm:hidden">
              {language === 'tr' ? 'Karşılaştırma' : 'Comparison'}
            </span>
            <span className="hidden sm:inline">{t.comparison.title}</span>
          </h2>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <div className="inline-flex rounded-lg bg-slate-900/90 p-0.5 border border-slate-800 text-[11px] sm:text-xs">
            <button
              type="button"
              onClick={() => {
                setSubView('metrics');
                setMinimized(false);
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-md transition whitespace-nowrap ${
                subView === 'metrics' ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              3D & Tablo
            </button>
            <button
              type="button"
              onClick={() => {
                setSubView('weight');
                setMinimized(false);
              }}
              data-testid="weight-tool-tab"
              className={`px-2 sm:px-2.5 py-1 rounded-md transition whitespace-nowrap ${
                subView === 'weight' ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              F = m × g
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMinimized(!minimized)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60"
            aria-label="Toggle Comparison Drawer"
          >
            {minimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setScaleMode('educational')}
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-xs text-slate-200 transition"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.comparison.exitComparison}</span>
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="max-h-[42dvh] sm:max-h-[40dvh] overflow-y-auto p-3 sm:p-4 space-y-2.5 sm:space-y-3 text-xs">
          {subView === 'metrics' ? (
            <>
              {/* Quick Presets (Horizontal swipe on mobile, wrap on desktop) */}
              <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto sm:overflow-visible cosmos-no-scrollbar pb-0.5">
                <span className="hidden sm:inline text-[11px] text-slate-400 mr-1">
                  {t.comparison.presetsLabel}:
                </span>
                {presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setComparisonBodies(p.ids)}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-slate-900/85 hover:bg-sky-500/20 border border-slate-700/70 hover:border-sky-400/50 text-[11px] text-slate-200 whitespace-nowrap transition"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Body Selector Chips (Horizontal swipe on mobile, wrap on desktop) */}
              <div className="flex flex-nowrap sm:flex-wrap items-center gap-1 overflow-x-auto sm:overflow-visible cosmos-no-scrollbar pb-0.5">
                {CELESTIAL_BODIES.filter((b) =>
                  ['star', 'planet', 'dwarf-planet', 'moon', 'black-hole'].includes(b.category)
                ).map((b) => {
                  const active = comparisonBodyIds.includes(b.id);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => toggleComparisonBody(b.id)}
                      className={`shrink-0 px-2.5 py-1 sm:px-2 sm:py-0.5 rounded-md text-[11px] border whitespace-nowrap transition ${
                        active
                          ? 'bg-sky-500/25 border-sky-400 text-sky-100 font-medium'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {b.names[language]}
                    </button>
                  );
                })}
              </div>

              {/* Side-by-Side Metrics Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                      <th className="py-1.5 pr-3">Gök Cismi / Body</th>
                      <th className="py-1.5 px-3">{t.infoPanel.fields.diameter}</th>
                      <th className="py-1.5 px-3">{t.infoPanel.fields.earthMasses}</th>
                      <th className="py-1.5 px-3">{t.infoPanel.fields.gravity}</th>
                      <th className="py-1.5 px-3">{t.infoPanel.fields.temperature}</th>
                      <th className="py-1.5 px-3">{t.infoPanel.fields.orbitalPeriod}</th>
                      <th className="py-1.5 pl-3">{t.infoPanel.tabs.moons}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                    {comparedBodies.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-900/40">
                        <td className="py-2 pr-3 font-sans font-semibold text-white">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: b.visual.baseColor }}
                            />
                            <span>{b.names[language]}</span>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-slate-200">
                          <div>{formatNumber(b.physical.diameterKm, language, 0)} km</div>
                          <div className="w-24 h-1.5 bg-slate-900 rounded-full mt-1 overflow-hidden">
                            <div
                              className="h-full bg-sky-400 rounded-full"
                              style={{
                                width: `${Math.max(4, (b.physical.diameterKm / maxDiam) * 100)}%`,
                              }}
                            />
                          </div>
                        </td>
                        <td className="py-2 px-3 text-slate-200">
                          {formatNumber(b.physical.earthMassRatio, language, 3)} M⊕
                        </td>
                        <td className="py-2 px-3 text-slate-200">
                          {formatNumber(b.physical.surfaceGravityMs2, language, 2)} m/s²
                        </td>
                        <td className="py-2 px-3 text-slate-200">
                          {formatTemperature(b.physical.temperatureK.mean, language)}
                        </td>
                        <td className="py-2 px-3 text-slate-300 font-sans">
                          {formatOrbitalPeriod(b.physical.siderealOrbitDays, language)}
                        </td>
                        <td className="py-2 pl-3 text-slate-300">
                          {b.physical.knownMoonsCount ?? '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="flex items-center gap-2.5">
                  <span className="text-slate-300 font-medium">{t.comparison.enterMassKg}:</span>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={userMassKg}
                    onChange={(e) => setUserMassKg(Number(e.target.value) || 70)}
                    data-testid="mass-input-kg"
                    className="w-24 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 font-mono text-white focus:border-sky-400 focus:outline-none"
                  />
                  <span className="text-slate-400 font-mono">kg</span>
                </label>
                <p className="text-[11px] text-slate-400 max-w-2xl leading-relaxed">
                  {t.comparison.massExplanation}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {weights.map((w) => (
                  <div
                    key={w.bodyId}
                    className="p-2.5 rounded-xl bg-slate-900/75 border border-slate-800 space-y-1"
                  >
                    <div className="font-semibold text-white">{w.bodyName[language]}</div>
                    <div className="text-sm font-mono font-bold text-sky-300">
                      {formatNumber(w.weightNewtons, language, 1)} N
                    </div>
                    <div className="text-[11px] font-mono text-slate-300">
                      ≈ {formatNumber(w.scaleEquivalentKg, language, 1)} kgf
                    </div>
                    <div className="text-[10px] text-slate-500">
                      g = {formatNumber(w.gravityMs2, language, 2)} m/s²
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
