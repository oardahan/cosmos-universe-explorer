import { RotateCcw, X } from 'lucide-react';
import type { QualityPreset } from '@/data/types';
import { getTranslations } from '@/i18n/translations';
import { useCosmosStore } from '@/stores/useCosmosStore';
import { spaceAudio } from '@/utils/spaceAudio';

const QUALITY_OPTIONS: QualityPreset[] = [
  'auto',
  'low',
  'medium',
  'high',
  'ultra',
  'cinematic',
];

export function SettingsAndModals() {
  const language = useCosmosStore((s) => s.language);
  const settingsModalOpen = useCosmosStore((s) => s.settingsModalOpen);
  const controlsGuideOpen = useCosmosStore((s) => s.controlsGuideOpen);
  const ephemerisInfoOpen = useCosmosStore((s) => s.ephemerisInfoOpen);

  const qualityPreset = useCosmosStore((s) => s.qualityPreset);
  const showOrbits = useCosmosStore((s) => s.showOrbits);
  const showLabels = useCosmosStore((s) => s.showLabels);
  const showBelts = useCosmosStore((s) => s.showBelts);
  const enableAtmosphere = useCosmosStore((s) => s.enableAtmosphere);
  const enableBloom = useCosmosStore((s) => s.enableBloom);
  const starDensityMultiplier = useCosmosStore((s) => s.starDensityMultiplier);
  const cameraSensitivity = useCosmosStore((s) => s.cameraSensitivity);
  const audioEnabled = useCosmosStore((s) => s.audioEnabled);
  const audioVolume = useCosmosStore((s) => s.audioVolume);
  const reducedMotion = useCosmosStore((s) => s.reducedMotion);
  const highContrast = useCosmosStore((s) => s.highContrast);
  const fontScale = useCosmosStore((s) => s.fontScale);
  const showFps = useCosmosStore((s) => s.showFps);

  const setSettingsModalOpen = useCosmosStore((s) => s.setSettingsModalOpen);
  const setControlsGuideOpen = useCosmosStore((s) => s.setControlsGuideOpen);
  const setEphemerisInfoOpen = useCosmosStore((s) => s.setEphemerisInfoOpen);
  const updatePreferences = useCosmosStore((s) => s.updatePreferences);
  const resetPreferences = useCosmosStore((s) => s.resetPreferences);

  const t = getTranslations(language);

  return (
    <>
      {/* Settings Modal */}
      {settingsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setSettingsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t.settings.title}
          data-testid="settings-modal"
        >
          <div
            className="w-full max-w-lg max-h-[85dvh] cosmos-glass rounded-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
              <h2 className="text-base font-display font-bold text-white">{t.settings.title}</h2>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* Language & Graphics Quality */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-200">{t.settings.language}</span>
                  <div className="inline-flex rounded-xl bg-slate-900 p-0.5 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => updatePreferences({ language: 'tr' })}
                      className={`px-3 py-1 rounded-lg font-medium ${
                        language === 'tr' ? 'bg-sky-500 text-slate-950' : 'text-slate-300'
                      }`}
                    >
                      Türkçe
                    </button>
                    <button
                      type="button"
                      onClick={() => updatePreferences({ language: 'en' })}
                      className={`px-3 py-1 rounded-lg font-medium ${
                        language === 'en' ? 'bg-sky-500 text-slate-950' : 'text-slate-300'
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="font-medium text-slate-200">{t.settings.quality}</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {QUALITY_OPTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => updatePreferences({ qualityPreset: q })}
                        data-testid={`quality-preset-${q}`}
                        className={`py-1.5 px-2 rounded-xl border text-center font-medium transition ${
                          qualityPreset === q
                            ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                            : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {t.settings.qualityPresets[q]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Visual toggles */}
              <div className="space-y-2.5 pt-3 border-t border-slate-800">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  {t.settings.visualOptions}
                </h3>

                {[
                  [t.settings.showOrbits, showOrbits, 'showOrbits'],
                  [t.settings.showLabels, showLabels, 'showLabels'],
                  [t.settings.showBelts, showBelts, 'showBelts'],
                  [t.settings.enableAtmosphere, enableAtmosphere, 'enableAtmosphere'],
                  [t.settings.enableBloom, enableBloom, 'enableBloom'],
                  [t.settings.showFps, showFps, 'showFps'],
                ].map(([label, val, key]) => (
                  <label
                    key={key as string}
                    className="flex items-center justify-between text-slate-200 cursor-pointer"
                  >
                    <span>{label as string}</span>
                    <input
                      type="checkbox"
                      checked={val as boolean}
                      onChange={(e) =>
                        updatePreferences({ [key as string]: e.target.checked })
                      }
                      className="rounded border-slate-600 bg-slate-900 text-sky-400"
                    />
                  </label>
                ))}

                <label className="block space-y-1 pt-1">
                  <div className="flex justify-between text-slate-300">
                    <span>{t.settings.starDensity}</span>
                    <span className="font-mono">{Math.round(starDensityMultiplier * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.3}
                    max={1.8}
                    step={0.1}
                    value={starDensityMultiplier}
                    onChange={(e) =>
                      updatePreferences({ starDensityMultiplier: Number(e.target.value) })
                    }
                    className="w-full accent-sky-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>{t.settings.cameraSensitivity}</span>
                    <span className="font-mono">{cameraSensitivity.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={2.0}
                    step={0.1}
                    value={cameraSensitivity}
                    onChange={(e) =>
                      updatePreferences({ cameraSensitivity: Number(e.target.value) })
                    }
                    className="w-full accent-sky-400"
                  />
                </label>
              </div>

              {/* Audio */}
              <div className="space-y-2.5 pt-3 border-t border-slate-800">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  {t.settings.audioTitle}
                </h3>
                <label className="flex items-center justify-between text-slate-200 cursor-pointer">
                  <span>{t.settings.audioEnable}</span>
                  <input
                    type="checkbox"
                    checked={audioEnabled}
                    onChange={(e) => {
                      const next = e.target.checked;
                      updatePreferences({ audioEnabled: next });
                      spaceAudio.setEnabled(next, audioVolume);
                    }}
                    className="rounded border-slate-600 bg-slate-900 text-sky-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>{t.settings.audioVolume}</span>
                    <span className="font-mono">{Math.round(audioVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={audioVolume}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      updatePreferences({ audioVolume: v });
                      spaceAudio.setVolume(v);
                    }}
                    className="w-full accent-sky-400"
                  />
                </label>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {t.settings.audioVacuumDisclaimer}
                </p>
              </div>

              {/* Accessibility */}
              <div className="space-y-2.5 pt-3 border-t border-slate-800">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  {t.settings.accessibility}
                </h3>
                <label className="flex items-center justify-between text-slate-200 cursor-pointer">
                  <span>{t.settings.reducedMotion}</span>
                  <input
                    type="checkbox"
                    checked={reducedMotion}
                    onChange={(e) => updatePreferences({ reducedMotion: e.target.checked })}
                    className="rounded border-slate-600 bg-slate-900 text-sky-400"
                  />
                </label>
                <label className="flex items-center justify-between text-slate-200 cursor-pointer">
                  <span>{t.settings.highContrast}</span>
                  <input
                    type="checkbox"
                    checked={highContrast}
                    onChange={(e) => updatePreferences({ highContrast: e.target.checked })}
                    className="rounded border-slate-600 bg-slate-900 text-sky-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>{t.settings.fontScale}</span>
                    <span className="font-mono">{Math.round(fontScale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.9}
                    max={1.25}
                    step={0.05}
                    value={fontScale}
                    onChange={(e) => updatePreferences({ fontScale: Number(e.target.value) })}
                    className="w-full accent-sky-400"
                  />
                </label>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-800 flex justify-between items-center">
              <button
                type="button"
                onClick={() => {
                  resetPreferences();
                  spaceAudio.setEnabled(false);
                }}
                data-testid="reset-preferences-btn"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 hover:text-white transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.settings.resetDefaults}</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition"
              >
                Tamam / OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Controls & Keyboard Guide Modal */}
      {controlsGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setControlsGuideOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md cosmos-glass rounded-2xl p-5 space-y-4 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-bold text-white">
                {t.controlsGuide.title}
              </h2>
              <button
                type="button"
                onClick={() => setControlsGuideOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2.5 text-slate-200">
              <li className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
                {t.controlsGuide.mouseRotate}
              </li>
              <li className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
                {t.controlsGuide.mouseZoom}
              </li>
              <li className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
                {t.controlsGuide.mousePan}
              </li>
              <li className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
                {t.controlsGuide.clickSelect}
              </li>
              <li className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 font-mono text-[11px] text-sky-200">
                {t.controlsGuide.keyArrows}
              </li>
              <li className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 font-mono text-[11px] text-sky-200">
                {t.controlsGuide.keySpace}
              </li>
              <li className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 font-mono text-[11px] text-sky-200">
                {t.controlsGuide.keyShortcuts}
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Ephemeris & Scientific Accuracy Transparency Modal */}
      {ephemerisInfoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setEphemerisInfoOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-lg cosmos-glass rounded-2xl p-5 space-y-3.5 text-xs leading-relaxed text-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-bold text-white">
                {t.time.ephemerisBadge}
              </h2>
              <button
                type="button"
                onClick={() => setEphemerisInfoOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p>{t.time.ephemerisTooltip}</p>
            <div className="p-3 rounded-xl bg-slate-900/75 border border-slate-800 space-y-1.5 text-[11px] text-slate-300">
              <div>
                <strong className="text-sky-300">Epoch:</strong> J2000.0 (2000-01-01 12:00 TT / JD
                2451545.0)
              </div>
              <div>
                <strong className="text-sky-300">Frame:</strong> Heliocentric Ecliptic J2000 (1 AU =
                149,597,870.7 km, IAU 2012)
              </div>
              <div>
                <strong className="text-sky-300">Primary Data:</strong> NASA GSFC Planetary Fact
                Sheets, NASA JPL Solar System Dynamics (Standish J2000 Keplerian Elements), IAU,
                USGS Astrogeology.
              </div>
              <div>
                <strong className="text-sky-300">
                  {language === 'tr' ? 'Görsel & Doku Lisansları:' : 'Visual & Texture Licenses:'}
                </strong>{' '}
                2K Planetary & Milky Way Maps ©{' '}
                <a
                  href="https://www.solarsystemscope.com/textures/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline text-sky-300"
                >
                  Solar System Scope
                </a>{' '}
                & ESO / S. Brunier (
                <a
                  href="https://creativecommons.org/licenses/by/4.0/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline text-sky-300"
                >
                  CC BY 4.0
                </a>
                ). Mission photographs courtesy of NASA / JPL-Caltech / ESA / CSA / STScI (
                <span className="font-mono">images.nasa.gov</span>).{' '}
                {language === 'tr'
                  ? 'Bağımsız eğitim/keşif projesidir; NASA veya ESA resmi onayı/ortaklığı anlamına gelmez.'
                  : 'Independent educational visualization; not endorsed by NASA or ESA.'}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
