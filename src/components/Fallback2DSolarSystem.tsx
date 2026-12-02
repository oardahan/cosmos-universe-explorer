import { CELESTIAL_BODIES } from '@/data/solarSystemBodies';
import { getTranslations } from '@/i18n/translations';
import { useCosmosStore } from '@/stores/useCosmosStore';
import { formatDistanceKmAndAu, formatNumber } from '@/utils/formatters';
import { computePhysicalDistanceBetweenBodies } from '@/simulation/orbits/keplerSolver';
import { simulationClock } from '@/simulation/simulationClock';

export function Fallback2DSolarSystem() {
  const language = useCosmosStore((s) => s.language);
  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const selectBody = useCosmosStore((s) => s.selectBody);
  const t = getTranslations(language);

  const mainBodies = CELESTIAL_BODIES.filter((b) => b.parentId === null || b.parentId === 'sun');
  const nowMs = simulationClock.getTimeMs();

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center px-6 py-20 overflow-y-auto bg-gradient-to-b from-cosmos-void via-cosmos-abyss to-cosmos-midnight"
      data-testid="cosmos-2d-fallback"
    >
      <div className="max-w-4xl w-full cosmos-glass rounded-2xl p-6 md:p-8 space-y-6">
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-amber-500/20 text-amber-200 border border-amber-400/30">
            2D Educational Mode
          </span>
          <h2 className="text-xl md:text-2xl font-display font-semibold text-white">
            {t.fallback2d.title}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">{t.fallback2d.description}</p>
        </div>

        {/* Interactive 2D Solar System Schematic */}
        <div className="flex items-center gap-4 overflow-x-auto py-6 px-2 border-y border-slate-800/80">
          {mainBodies.map((body) => {
            const sizePx = Math.max(22, Math.min(76, Math.round(body.visual.educationalRadius * 18)));
            const isSelected = selectedBodyId === body.id;
            const sunDist = computePhysicalDistanceBetweenBodies('sun', body.id, nowMs);
            const distText =
              body.id === 'sun'
                ? '0 AU'
                : formatDistanceKmAndAu(sunDist.distanceKm, sunDist.distanceAu, language).primary;

            return (
              <button
                key={body.id}
                type="button"
                onClick={() => selectBody(body.id, true)}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all shrink-0 ${
                  isSelected
                    ? 'bg-sky-500/20 border border-sky-400/70'
                    : 'hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <div
                  className="rounded-full shadow-lg"
                  style={{
                    width: `${sizePx}px`,
                    height: `${sizePx}px`,
                    background: `radial-gradient(circle at 32% 32%, ${body.visual.baseColor}, ${body.visual.secondaryColor})`,
                  }}
                />
                <span className="text-xs font-semibold text-white">{body.names[language]}</span>
                <span className="text-[11px] font-mono text-slate-400">{distText}</span>
                <span className="text-[10px] text-slate-500">
                  ⌀ {formatNumber(body.physical.diameterKm, language, 0)} km
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
