import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Globe2, Orbit, Scale, Sparkles } from 'lucide-react';
import { getTranslations } from '@/i18n/translations';
import { useCosmosStore } from '@/stores/useCosmosStore';

export function IntroScreen() {
  const introVisible = useCosmosStore((s) => s.introVisible);
  const language = useCosmosStore((s) => s.language);
  const reducedMotion = useCosmosStore((s) => s.reducedMotion);
  const skipIntroOnStartup = useCosmosStore((s) => s.skipIntroOnStartup);
  const dismissIntro = useCosmosStore((s) => s.dismissIntro);
  const updatePreferences = useCosmosStore((s) => s.updatePreferences);

  const t = getTranslations(language);

  return (
    <AnimatePresence>
      {introVisible && (
        <motion.div
          key="cosmos-intro"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.05 : 0.65, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex flex-col justify-between p-6 md:p-12 bg-gradient-to-b from-cosmos-void/85 via-cosmos-abyss/72 to-cosmos-void/92 backdrop-blur-md overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cosmos-intro-title"
        >
          {/* Top bar: version badge & language switch */}
          <div className="flex items-center justify-between max-w-6xl w-full mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full cosmos-pill text-xs text-sky-300 font-medium tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>{t.intro.versionBadge}</span>
            </div>

            <div className="flex items-center gap-2">
              <div
                className="inline-flex rounded-full cosmos-pill p-0.5 text-xs"
                role="group"
                aria-label={t.settings.language}
              >
                <button
                  type="button"
                  onClick={() => updatePreferences({ language: 'tr' })}
                  className={`px-3 py-1 rounded-full font-medium transition ${
                    language === 'tr'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  TR
                </button>
                <button
                  type="button"
                  onClick={() => updatePreferences({ language: 'en' })}
                  className={`px-3 py-1 rounded-full font-medium transition ${
                    language === 'en'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={() => dismissIntro('overview')}
                className="px-3.5 py-1.5 rounded-full cosmos-pill text-xs text-slate-300 hover:text-white hover:border-sky-400/50 transition"
              >
                {t.intro.skipIntro} →
              </button>
            </div>
          </div>

          {/* Center Hero */}
          <div className="max-w-3xl w-full mx-auto my-auto py-8 text-center space-y-7">
            <motion.div
              initial={reducedMotion ? false : { y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="space-y-3"
            >
              <p
                lang="en"
                className="text-xs md:text-sm uppercase tracking-[0.38em] text-sky-400/90 font-medium"
              >
                {t.brand.subtitle}
              </p>
              <h1
                id="cosmos-intro-title"
                className="text-5xl sm:text-7xl md:text-8xl font-display font-bold tracking-[0.18em] text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-sky-300/85 drop-shadow-2xl"
              >
                {t.brand.title}
              </h1>
              <p className="text-sm md:text-base text-slate-400 tracking-widest uppercase">
                {t.brand.slogan}
              </p>
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : { y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.22 }}
              className="space-y-3 max-w-2xl mx-auto"
            >
              <h2 className="text-xl sm:text-2xl md:text-3xl font-light text-slate-100">
                “{t.brand.heroHeadline}”
              </h2>
              <p className="text-sm md:text-base text-slate-300/85 leading-relaxed">
                {t.brand.heroDescription}
              </p>
            </motion.div>

            {/* Launch Mode Actions (Strictly 100% functional v1.0 modes) */}
            <motion.div
              initial={reducedMotion ? false : { y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.34 }}
              className="flex flex-wrap items-center justify-center gap-3.5 pt-3"
            >
              <button
                type="button"
                onClick={() => dismissIntro('explore')}
                data-testid="intro-start-explore"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm md:text-base shadow-electric transition transform hover:scale-[1.02] active:scale-[0.99]"
              >
                <Compass className="w-4 h-4" />
                <span>{t.intro.startExplore}</span>
              </button>

              <button
                type="button"
                onClick={() => dismissIntro('overview')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full cosmos-glass hover:border-sky-400/60 text-slate-100 text-sm font-medium transition"
              >
                <Orbit className="w-4 h-4 text-sky-400" />
                <span>{t.intro.solarSystem}</span>
              </button>

              <button
                type="button"
                onClick={() => dismissIntro('tour')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full cosmos-glass hover:border-sky-400/60 text-slate-100 text-sm font-medium transition"
              >
                <Globe2 className="w-4 h-4 text-sky-400" />
                <span>{t.intro.guidedTour}</span>
              </button>

              <button
                type="button"
                onClick={() => dismissIntro('comparison')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full cosmos-glass hover:border-sky-400/60 text-slate-100 text-sm font-medium transition"
              >
                <Scale className="w-4 h-4 text-sky-400" />
                <span>{t.intro.sizeComparison}</span>
              </button>
            </motion.div>
          </div>

          {/* Footer preference */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 max-w-6xl w-full mx-auto text-xs text-slate-400">
            <span>{t.brand.sloganAlt}</span>
            <label className="inline-flex items-center gap-2 cursor-pointer hover:text-slate-200 transition">
              <input
                type="checkbox"
                checked={skipIntroOnStartup}
                onChange={(e) => updatePreferences({ skipIntroOnStartup: e.target.checked })}
                className="rounded border-slate-600 bg-slate-900 text-sky-400 focus:ring-sky-400"
              />
              <span>{t.intro.alwaysSkip}</span>
            </label>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
