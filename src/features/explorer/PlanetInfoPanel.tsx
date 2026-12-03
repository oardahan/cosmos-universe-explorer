import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudOff,
  Crosshair,
  ExternalLink,
  Maximize2,
  Navigation,
  Scale,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getBodyById, getChildMoons } from '@/data/solarSystemBodies';
import { getPhotosForBody } from '@/data/nasaPhotosCatalog';
import { getTranslations } from '@/i18n/translations';
import {
  computeInstantaneousOrbitalSpeedKms,
  computePhysicalDistanceBetweenBodies,
} from '@/simulation/orbits/keplerSolver';
import { simulationClock } from '@/simulation/simulationClock';
import { useCosmosStore, type InfoPanelTab } from '@/stores/useCosmosStore';
import {
  formatDistanceKmAndAu,
  formatLightTime,
  formatNumber,
  formatOrbitalPeriod,
  formatRotationPeriod,
  formatScientific,
  formatTemperature,
} from '@/utils/formatters';

const TAB_ORDER: InfoPanelTab[] = [
  'overview',
  'photos',
  'physical',
  'atmosphere',
  'orbit',
  'moons',
  'interior',
  'missions',
  'facts',
];

export function PlanetInfoPanel() {
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const infoPanelOpen = useCosmosStore((s) => s.infoPanelOpen);
  const activeTab = useCosmosStore((s) => s.activeTab);
  const language = useCosmosStore((s) => s.language);
  const scaleMode = useCosmosStore((s) => s.scaleMode);
  const cameraMode = useCosmosStore((s) => s.cameraMode);
  const showCloudsLayer = useCosmosStore((s) => s.showCloudsLayer);
  const highContrast = useCosmosStore((s) => s.highContrast);

  const setActiveTab = useCosmosStore((s) => s.setActiveTab);
  const setInfoPanelOpen = useCosmosStore((s) => s.setInfoPanelOpen);
  const selectBody = useCosmosStore((s) => s.selectBody);
  const setCameraMode = useCosmosStore((s) => s.setCameraMode);
  const toggleCloudsLayer = useCosmosStore((s) => s.toggleCloudsLayer);
  const openPhotoLightbox = useCosmosStore((s) => s.openPhotoLightbox);
  const setScaleMode = useCosmosStore((s) => s.setScaleMode);
  const setComparisonBodies = useCosmosStore((s) => s.setComparisonBodies);

  const [simMs, setSimMs] = useState<number>(() => simulationClock.getTimeMs());
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [mobileSheetMode, setMobileSheetMode] = useState<'peek' | 'half' | 'full'>('half');
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    return simulationClock.subscribe((ms) => setSimMs(ms));
  }, []);

  const body = selectedBodyId ? getBodyById(selectedBodyId) : undefined;
  const bodyPhotos = body ? getPhotosForBody(body.id) : [];

  useEffect(() => {
    if (body && body.internalStructure.layers.length > 0) {
      setSelectedLayerId(body.internalStructure.layers[0].id);
    }
    if (body && body.physical.knownMoonsCount === null && activeTab === 'moons') {
      setActiveTab('overview');
    }
    if (body && bodyPhotos.length === 0 && activeTab === 'photos') {
      setActiveTab('overview');
    }
  }, [body, bodyPhotos.length, activeTab, setActiveTab]);

  useEffect(() => {
    setMobileSheetMode('half');
  }, [selectedBodyId]);

  if (!infoPanelOpen || !body || scaleMode === 'comparison') {
    return null;
  }

  const visibleTabs = TAB_ORDER.filter((tab) => {
    if (tab === 'moons' && body.physical.knownMoonsCount === null) return false;
    if (tab === 'photos' && bodyPhotos.length === 0) return false;
    return true;
  });

  const t = getTranslations(language);
  const childMoons = getChildMoons(body.id);

  // Live physical distances & Vis-Viva speed
  const sunDist = computePhysicalDistanceBetweenBodies('sun', body.id, simMs);
  const earthDist = computePhysicalDistanceBetweenBodies('earth', body.id, simMs);
  const instantSpeedKms = computeInstantaneousOrbitalSpeedKms(body, simMs);

  const sunFmt = formatDistanceKmAndAu(sunDist.distanceKm, sunDist.distanceAu, language);
  const earthFmt = formatDistanceKmAndAu(earthDist.distanceKm, earthDist.distanceAu, language);

  const glassClass = highContrast ? 'cosmos-glass cosmos-glass-high-contrast' : 'cosmos-glass';
  const activeLayer =
    body.internalStructure.layers.find((l) => l.id === selectedLayerId) ??
    body.internalStructure.layers[0];

  const supportsCloudToggle = body.id === 'venus' || body.id === 'earth';

  const mobileHeightClass =
    mobileSheetMode === 'full'
      ? 'max-h-[78dvh]'
      : mobileSheetMode === 'peek'
      ? 'max-h-[4.5rem]'
      : 'max-h-[46dvh]';

  const cycleMobileSheet = () => {
    setMobileSheetMode((prev) =>
      prev === 'half' ? 'full' : prev === 'full' ? 'peek' : 'half'
    );
  };

  return (
    <aside
      aria-label={`${body.names[language]} Information`}
      data-testid="planet-info-panel"
      className={`fixed z-20 left-2.5 right-2.5 bottom-[4.4rem] md:left-auto md:right-3 md:bottom-24 md:top-[4.25rem] md:w-[405px] ${mobileHeightClass} md:max-h-none rounded-2xl ${glassClass} flex flex-col overflow-hidden transition-[max-height] duration-200`}
    >
      {/* Mobile Drag / Swipe Grab Handle */}
      <div
        className="md:hidden flex items-center justify-center pt-2 pb-0.5 cursor-grab active:cursor-grabbing select-none shrink-0"
        onClick={cycleMobileSheet}
        onTouchStart={(e) => {
          touchStartYRef.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartYRef.current === null) return;
          const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
          const dy = endY - touchStartYRef.current;
          touchStartYRef.current = null;
          if (dy < -28) {
            setMobileSheetMode((prev) => (prev === 'peek' ? 'half' : 'full'));
          } else if (dy > 28) {
            setMobileSheetMode((prev) => (prev === 'full' ? 'half' : 'peek'));
          }
        }}
      >
        <div className="w-10 h-1 rounded-full bg-slate-500/60" />
      </div>

      {/* Header */}
      <div
        className="px-3.5 pt-2 pb-2.5 md:p-4 border-b border-slate-800/80 space-y-2.5 shrink-0"
        onTouchStart={(e) => {
          touchStartYRef.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartYRef.current === null) return;
          const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
          const dy = endY - touchStartYRef.current;
          touchStartYRef.current = null;
          if (dy < -32) {
            setMobileSheetMode((prev) => (prev === 'peek' ? 'half' : 'full'));
          } else if (dy > 32) {
            setMobileSheetMode((prev) => (prev === 'full' ? 'half' : 'peek'));
          }
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
            <div
              className="w-8 h-8 md:w-9 md:h-9 rounded-full shrink-0 shadow-lg border border-white/15"
              style={{
                background: `radial-gradient(circle at 32% 30%, ${body.visual.baseColor}, ${body.visual.secondaryColor})`,
              }}
            />
            <div className="min-w-0">
              <h2 className="text-base md:text-lg font-display font-bold text-white leading-tight truncate">
                {body.names[language]}
              </h2>
              <p className="text-[11px] md:text-xs text-sky-300/90 truncate">
                {body.classificationLabel[language]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={cycleMobileSheet}
              data-testid="mobile-sheet-toggle-btn"
              className="md:hidden inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/70 text-[11px] text-sky-300"
              aria-label="Toggle Sheet Height"
            >
              {mobileSheetMode === 'full' ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>{language === 'tr' ? 'Küçült' : 'Compact'}</span>
                </>
              ) : mobileSheetMode === 'peek' ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>{language === 'tr' ? 'Aç' : 'Expand'}</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>{language === 'tr' ? 'Tam Aç' : 'Full'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setInfoPanelOpen(false)}
              aria-label={t.infoPanel.close}
              className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/70 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Camera, Cloud-Peel & Comparison Actions (Single swipeable row on mobile) */}
        <div
          className={`${
            mobileSheetMode === 'peek' ? 'hidden md:flex' : 'flex'
          } flex-nowrap md:flex-wrap items-center gap-1.5 overflow-x-auto md:overflow-visible cosmos-no-scrollbar`}
        >
          <button
            type="button"
            onClick={() => selectBody(body.id, true)}
            className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40 text-[11px] font-medium whitespace-nowrap transition"
          >
            <Crosshair className="w-3 h-3" />
            <span>{t.infoPanel.focusCamera}</span>
          </button>

          {body.id !== 'sun' && body.orbital?.kind !== 'deep-sky-j2000' && (
            <button
              type="button"
              onClick={() => setCameraMode(cameraMode === 'follow' ? 'focus' : 'follow')}
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border whitespace-nowrap transition ${
                cameraMode === 'follow'
                  ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50'
                  : 'bg-slate-900/75 text-slate-300 border-slate-700/60 hover:text-white'
              }`}
            >
              <Navigation className="w-3 h-3" />
              <span>{t.infoPanel.followBody}</span>
            </button>
          )}

          {supportsCloudToggle && (
            <button
              type="button"
              onClick={toggleCloudsLayer}
              data-testid="toggle-clouds-surface-btn"
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border whitespace-nowrap transition ${
                !showCloudsLayer
                  ? 'bg-amber-500/25 text-amber-200 border-amber-400/50'
                  : 'bg-slate-900/75 text-slate-300 border-slate-700/60 hover:text-white'
              }`}
            >
              {showCloudsLayer ? (
                <CloudOff className="w-3 h-3 text-amber-300" />
              ) : (
                <Cloud className="w-3 h-3 text-sky-300" />
              )}
              <span>
                {body.id === 'venus'
                  ? showCloudsLayer
                    ? t.infoPanel.peelClouds
                    : t.infoPanel.restoreClouds
                  : t.infoPanel.toggleEarthClouds}
              </span>
            </button>
          )}

          {body.id === 'betelgeuse' && (
            <button
              type="button"
              onClick={() => {
                setComparisonBodies(['sun', 'betelgeuse']);
                setScaleMode('comparison');
              }}
              className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/50 text-[11px] font-medium whitespace-nowrap transition"
            >
              <Scale className="w-3 h-3 text-amber-300" />
              <span>{language === 'tr' ? 'Güneş ile Boyut Karşılaştır' : 'Compare Size with Sun'}</span>
            </button>
          )}

          {body.id !== 'earth' && body.orbital?.kind !== 'deep-sky-j2000' && (
            <button
              type="button"
              onClick={() => {
                setComparisonBodies(['earth', body.id]);
                setScaleMode('comparison');
              }}
              className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/75 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 text-[11px] font-medium whitespace-nowrap transition"
            >
              <Scale className="w-3 h-3 text-sky-400" />
              <span>{t.infoPanel.compareWithEarth}</span>
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Tabs Bar */}
      <div
        role="tablist"
        className={`${
          mobileSheetMode === 'peek' ? 'hidden md:flex' : 'flex'
        } items-center gap-1 px-3 py-1.5 md:py-2 border-b border-slate-800/80 overflow-x-auto cosmos-no-scrollbar shrink-0`}
      >
        {visibleTabs.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => {
                setActiveTab(tab);
                if (mobileSheetMode === 'peek') setMobileSheetMode('half');
              }}
              data-testid={`info-tab-${tab}`}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 md:py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                isActive
                  ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/45'
              }`}
            >
              {tab === 'photos' && <Camera className="w-3 h-3 text-sky-400" />}
              <span>{t.infoPanel.tabs[tab]}</span>
              {tab === 'photos' && (
                <span className="text-[10px] font-mono opacity-80">({bodyPhotos.length})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div
        className={`${
          mobileSheetMode === 'peek' ? 'hidden md:block' : 'block'
        } flex-1 overflow-y-auto p-3.5 md:p-4 space-y-4 text-xs leading-relaxed text-slate-200`}
      >
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Featured Real NASA Spacecraft Photograph Card */}
            {bodyPhotos.length > 0 && (
              <div className="rounded-xl overflow-hidden border border-slate-700/70 bg-slate-950 shadow-lg">
                <button
                  type="button"
                  onClick={() => openPhotoLightbox(bodyPhotos, 0, body.names[language])}
                  data-testid="overview-hero-photo-btn"
                  className="relative group block w-full overflow-hidden text-left focus:outline-none"
                >
                  <img
                    src={bodyPhotos[0].imageUrl}
                    alt={bodyPhotos[0].title[language]}
                    loading="lazy"
                    className="w-full h-32 sm:h-44 object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent" />
                  <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-medium text-sky-300">
                    <Camera className="w-3 h-3" />
                    <span>{bodyPhotos[0].mission}</span>
                  </div>
                  <div className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/65 text-white opacity-80 group-hover:opacity-100 transition">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {bodyPhotos[0].title[language]}
                      </div>
                      <div className="text-[10px] text-slate-300/90 truncate">
                        NASA ID: {bodyPhotos[0].nasaId}
                      </div>
                    </div>
                  </div>
                </button>
                {bodyPhotos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('photos')}
                    className="w-full py-1.5 px-3 bg-slate-900/95 hover:bg-slate-800 border-t border-slate-800 text-[11px] font-medium text-sky-300 flex items-center justify-between transition"
                  >
                    <span>
                      {t.infoPanel.viewAllPhotos} ({bodyPhotos.length})
                    </span>
                    <span>→</span>
                  </button>
                )}
              </div>
            )}

            <p className="text-sky-200/95 font-medium">{body.tagline[language]}</p>
            <p className="text-slate-300">{body.overview[language]}</p>

            {/* Live Ephemeris Distance Readouts */}
            <div className="grid grid-cols-2 gap-2.5">
              {body.id !== 'sun' && (
                <div className="p-2.5 rounded-xl bg-slate-900/75 border border-slate-800">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    {t.infoPanel.fields.distanceFromSun}
                  </div>
                  <div className="text-sm font-mono font-semibold text-white mt-0.5">
                    {sunFmt.primary}
                  </div>
                  <div className="text-[11px] text-slate-400">{sunFmt.secondary}</div>
                  <div className="text-[10px] text-sky-400 mt-0.5">
                    {formatLightTime(sunDist.lightTimeSeconds, language)}
                  </div>
                </div>
              )}

              {body.id !== 'earth' && (
                <div className="p-2.5 rounded-xl bg-slate-900/75 border border-slate-800">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    {t.infoPanel.fields.distanceFromEarth}
                  </div>
                  <div className="text-sm font-mono font-semibold text-white mt-0.5">
                    {earthFmt.primary}
                  </div>
                  <div className="text-[11px] text-slate-400">{earthFmt.secondary}</div>
                  <div className="text-[10px] text-sky-400 mt-0.5">
                    {formatLightTime(earthDist.lightTimeSeconds, language)}
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
              <div className="text-[11px] font-semibold text-sky-300">
                {t.infoPanel.fields.habitability}
              </div>
              <p className="text-slate-300">{body.habitabilityAssessment[language]}</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-1">
              <div className="text-[11px] font-semibold text-slate-300">
                {t.infoPanel.fields.visualSource}
              </div>
              <p className="text-[11px] text-slate-400">{body.textures.natureNote[language]}</p>
              <p className="text-[10px] text-slate-500 font-mono">{body.textures.sourceCredit}</p>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {t.infoPanel.fields.dataSources}
              </div>
              {body.sources.map((src, idx) => (
                <a
                  key={idx}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-900/55 hover:bg-slate-800/80 border border-slate-800 text-[11px] text-sky-300 transition"
                >
                  <span className="truncate">
                    {src.provider} — {src.title} ({src.referenceDate})
                  </span>
                  <ExternalLink className="w-3 h-3 shrink-0 ml-2" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Dedicated Real NASA Space Photographs Gallery Tab */}
        {activeTab === 'photos' && (
          <div className="space-y-4" data-testid="photos-gallery-list">
            {bodyPhotos.map((photo, idx) => (
              <article
                key={photo.id}
                className="rounded-xl overflow-hidden bg-slate-900/75 border border-slate-800 space-y-2.5 pb-3"
              >
                <button
                  type="button"
                  onClick={() => openPhotoLightbox(bodyPhotos, idx, body.names[language])}
                  className="relative block w-full group overflow-hidden bg-black"
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.title[language]}
                    loading="lazy"
                    className="w-full h-48 object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-medium text-white border border-white/15">
                    <Maximize2 className="w-3 h-3 text-sky-400" />
                    <span>{t.infoPanel.enlargePhoto}</span>
                  </div>
                </button>

                <div className="px-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10px] text-sky-300 font-medium">
                    <span>{photo.mission}</span>
                    <span className="font-mono text-slate-400">{photo.dateCreated}</span>
                  </div>
                  <h3 className="text-xs font-semibold text-white">{photo.title[language]}</h3>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {photo.caption[language]}
                  </p>
                  <div className="flex items-center justify-between pt-1 text-[10px] text-slate-500">
                    <span className="font-mono">NASA ID: {photo.nasaId}</span>
                    <a
                      href={photo.sourceArchiveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300"
                    >
                      <span>images.nasa.gov</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {activeTab === 'physical' && (
          <div className="space-y-2.5">
            {[
              [
                t.infoPanel.fields.diameter,
                `${formatNumber(body.physical.diameterKm, language, 1)} km`,
              ],
              [
                t.infoPanel.fields.equatorialRadius,
                `${formatNumber(body.physical.equatorialRadiusKm, language, 1)} km`,
              ],
              [
                t.infoPanel.fields.mass,
                `${formatScientific(body.physical.massKg, language)} kg`,
              ],
              [
                t.infoPanel.fields.earthMasses,
                `${formatNumber(body.physical.earthMassRatio, language, 4)} M⊕`,
              ],
              [
                t.infoPanel.fields.volume,
                `${formatScientific(body.physical.volumeKm3, language)} km³`,
              ],
              [
                t.infoPanel.fields.density,
                `${formatNumber(body.physical.densityGcm3, language, 3)} g/cm³`,
              ],
              [
                t.infoPanel.fields.gravity,
                `${formatNumber(body.physical.surfaceGravityMs2, language, 2)} m/s² (${formatNumber(
                  body.physical.surfaceGravityMs2 / 9.80665,
                  language,
                  2
                )} g)`,
              ],
              [
                t.infoPanel.fields.escapeVelocity,
                `${formatNumber(body.physical.escapeVelocityKms, language, 2)} km/s`,
              ],
              [
                t.infoPanel.fields.rotationPeriod,
                formatRotationPeriod(body.physical.siderealRotationHours, language),
              ],
              [
                t.infoPanel.fields.axialTilt,
                `${formatNumber(body.physical.axialTiltDeg, language, 2)}°`,
              ],
              [
                t.infoPanel.fields.temperature,
                formatTemperature(body.physical.temperatureK.mean, language),
              ],
            ].map(([label, val]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-3 py-1.5 border-b border-slate-800/70"
              >
                <span className="text-slate-400">{label}</span>
                <span className="font-mono text-white text-right">{val}</span>
              </div>
            ))}

            <div className="p-3 rounded-xl bg-slate-900/65 border border-slate-800 space-y-1 mt-2">
              <div className="text-[11px] font-semibold text-sky-300">
                {t.infoPanel.fields.magneticField}
              </div>
              <p className="text-slate-300">{body.physical.magneticField[language]}</p>
            </div>
          </div>
        )}

        {activeTab === 'atmosphere' && (
          <div className="space-y-4">
            <p className="text-slate-300">{body.atmosphere.summary[language]}</p>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">
                  {t.infoPanel.fields.temperature}
                </div>
                <div className="text-xs font-mono text-white mt-0.5">
                  {formatTemperature(body.physical.temperatureK.mean, language)}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {body.physical.temperatureK.measurementType[language]}
                </div>
              </div>

              {body.atmosphere.surfacePressureBar !== null && (
                <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase">
                    {t.infoPanel.fields.surfacePressure}
                  </div>
                  <div className="text-xs font-mono text-white mt-0.5">
                    {body.atmosphere.surfacePressureBar < 0.001
                      ? `${formatScientific(body.atmosphere.surfacePressureBar, language)} bar`
                      : `${formatNumber(body.atmosphere.surfacePressureBar, language, 4)} bar`}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              {body.atmosphere.components.map((comp) => (
                <div key={comp.formula} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">
                      <span className="font-mono text-sky-300 mr-1.5">{comp.formula}</span>
                      {comp.name[language]}
                    </span>
                    <span className="font-mono text-slate-300">
                      {formatNumber(comp.percentage, language, 2)}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(3, Math.min(100, comp.percentage))}%`,
                        backgroundColor: comp.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orbit' && (
          <div className="space-y-2.5">
            {(body.orbital?.kind === 'deep-sky-j2000'
              ? [
                  [
                    language === 'tr' ? 'Sağ Açıklık (RA J2000)' : 'Right Ascension (RA J2000)',
                    `${formatNumber(body.orbital.raDeg, language, 3)}°`,
                  ],
                  [
                    language === 'tr' ? 'Dik Açıklık (Dec J2000)' : 'Declination (Dec J2000)',
                    `${formatNumber(body.orbital.decDeg, language, 3)}°`,
                  ],
                  [
                    language === 'tr' ? 'Kozmik Uzaklık' : 'Cosmic Distance',
                    `${formatNumber(body.orbital.distanceLightYears, language, 0)} ${
                      language === 'tr' ? 'Işık Yılı' : 'light-years'
                    }`,
                  ],
                  ...(body.physical.meanOrbitalSpeedKms > 0
                    ? [
                        [
                          language === 'tr' ? 'Karakteristik Hız' : 'Characteristic Velocity',
                          `${formatNumber(body.physical.meanOrbitalSpeedKms, language, 1)} km/s`,
                        ],
                      ]
                    : []),
                ]
              : [
                  [
                    t.infoPanel.fields.orbitalPeriod,
                    formatOrbitalPeriod(body.physical.siderealOrbitDays, language),
                  ],
                  [
                    t.infoPanel.fields.instantOrbitalSpeed,
                    `${formatNumber(instantSpeedKms, language, 2)} km/s`,
                  ],
                  [
                    t.infoPanel.fields.semiMajorAxis,
                    body.physical.semiMajorAxisAu
                      ? `${formatNumber(body.physical.semiMajorAxisAu, language, 4)} AU (${formatNumber(
                          body.physical.semiMajorAxisKm,
                          language,
                          0
                        )} km)`
                      : `${formatNumber(body.physical.semiMajorAxisKm, language, 0)} km`,
                  ],
                  ...(body.physical.perihelionKm
                    ? [
                        [
                          t.infoPanel.fields.perihelion,
                          `${formatNumber(body.physical.perihelionKm, language, 0)} km`,
                        ],
                      ]
                    : []),
                  ...(body.physical.aphelionKm
                    ? [
                        [
                          t.infoPanel.fields.aphelion,
                          `${formatNumber(body.physical.aphelionKm, language, 0)} km`,
                        ],
                      ]
                    : []),
                  [
                    t.infoPanel.fields.eccentricity,
                    formatNumber(body.physical.orbitalEccentricity, language, 4),
                  ],
                  [
                    t.infoPanel.fields.inclination,
                    `${formatNumber(body.physical.orbitalInclinationDeg, language, 3)}°`,
                  ],
                ]
            ).map(([label, val]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-3 py-1.5 border-b border-slate-800/70"
              >
                <span className="text-slate-400">{label}</span>
                <span className="font-mono text-white text-right">{val}</span>
              </div>
            ))}

            {body.orbital && (
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <div>
                  <strong className="text-slate-200">Epoch:</strong> {body.orbital.epoch}
                </div>
                <div>
                  <strong className="text-slate-200">Frame:</strong> {body.orbital.coordinateFrame}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'moons' && (
          <div className="space-y-4">
            {body.physical.knownMoonsCount !== null && (
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="text-[11px] text-slate-400">{t.infoPanel.fields.knownMoons}</div>
                <div className="text-2xl font-display font-bold text-white mt-0.5">
                  {body.physical.knownMoonsCount}
                </div>
                {body.physical.knownMoonsUpdated && (
                  <div className="text-[10px] text-slate-500 mt-1">
                    {body.physical.knownMoonsUpdated}
                  </div>
                )}
              </div>
            )}

            {childMoons.length > 0 ? (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  {t.infoPanel.fields.modeledMoons}
                </div>
                {childMoons.map((moon) => (
                  <button
                    key={moon.id}
                    type="button"
                    onClick={() => selectBody(moon.id, true)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900/65 hover:bg-sky-500/20 border border-slate-800 hover:border-sky-400/50 transition text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: moon.visual.baseColor }}
                      />
                      <div>
                        <div className="text-xs font-semibold text-white">
                          {moon.names[language]}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          ⌀ {formatNumber(moon.physical.diameterKm, language, 0)} km •{' '}
                          {formatOrbitalPeriod(moon.physical.siderealOrbitDays, language)}
                        </div>
                      </div>
                    </div>
                    <span className="text-sky-400 text-xs">→</span>
                  </button>
                ))}
              </div>
            ) : (
              body.physical.knownMoonsCount === 0 && (
                <p className="text-slate-400">{t.infoPanel.fields.noMoons}</p>
              )
            )}
          </div>
        )}

        {activeTab === 'interior' && (
          <div className="space-y-3.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border bg-slate-900/80 border-slate-700 text-slate-200">
              {body.internalStructure.isTheoreticalModel ? (
                <>
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t.infoPanel.fields.theoreticalBadge}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.infoPanel.fields.measuredBadge}</span>
                </>
              )}
            </div>

            <p className="text-[11px] text-slate-400">
              {body.internalStructure.modelNote[language]}
            </p>

            {/* Interactive Concentric Cross-Section SVG */}
            <div className="flex items-center justify-center py-2">
              <svg viewBox="0 0 200 200" className="w-44 h-44">
                {[...body.internalStructure.layers]
                  .sort((a, b) => b.outerRadiusRatio - a.outerRadiusRatio)
                  .map((layer) => {
                    const r = Math.max(12, layer.outerRadiusRatio * 88);
                    const isPicked = activeLayer?.id === layer.id;
                    return (
                      <circle
                        key={layer.id}
                        cx={100}
                        cy={100}
                        r={r}
                        fill={layer.color}
                        fillOpacity={0.86}
                        stroke={isPicked ? '#ffffff' : '#0f172a'}
                        strokeWidth={isPicked ? 2.5 : 1}
                        className="cursor-pointer transition-all"
                        onClick={() => setSelectedLayerId(layer.id)}
                      />
                    );
                  })}
              </svg>
            </div>

            <div className="text-[11px] text-slate-400">{t.infoPanel.fields.selectLayerHint}</div>

            <div className="flex flex-wrap gap-1.5">
              {body.internalStructure.layers.map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setSelectedLayerId(layer.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] border transition ${
                    activeLayer?.id === layer.id
                      ? 'bg-sky-500/25 border-sky-400 text-white'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: layer.color }}
                  />
                  <span>{layer.name[language]}</span>
                </button>
              ))}
            </div>

            {activeLayer && (
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/80 space-y-1.5">
                <div className="font-semibold text-white">{activeLayer.name[language]}</div>
                <div className="text-[11px] text-sky-300 font-mono">
                  {activeLayer.depthOrThicknessKm} • {activeLayer.temperatureRangeK}
                </div>
                <p className="text-slate-300">{activeLayer.composition[language]}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'missions' && (
          <div className="space-y-3">
            {body.missions.map((mission) => (
              <div
                key={mission.name}
                className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{mission.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                      mission.status === 'active'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : mission.status === 'en-route'
                        ? 'bg-sky-500/20 text-sky-300'
                        : 'bg-slate-700/50 text-slate-300'
                    }`}
                  >
                    {mission.agency} • {mission.launchYear}
                  </span>
                </div>
                <p className="text-slate-300">{mission.summary[language]}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'facts' && (
          <div className="space-y-3">
            {body.facts.map((fact, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-900/65 border border-slate-800 flex gap-2.5"
              >
                <span className="text-sky-400 font-mono font-bold">0{idx + 1}</span>
                <p className="text-slate-200">{fact[language]}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
