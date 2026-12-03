import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { searchCelestialBodies } from './searchBodies';
import { getTranslations } from '@/i18n/translations';
import { useCosmosStore } from '@/stores/useCosmosStore';
import { spaceAudio } from '@/utils/spaceAudio';

export function SearchModal() {
  const searchModalOpen = useCosmosStore((s) => s.searchModalOpen);
  const setSearchModalOpen = useCosmosStore((s) => s.setSearchModalOpen);
  const language = useCosmosStore((s) => s.language);
  const selectBody = useCosmosStore((s) => s.selectBody);
  const scaleMode = useCosmosStore((s) => s.scaleMode);
  const setScaleMode = useCosmosStore((s) => s.setScaleMode);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const t = getTranslations(language);
  const results = useMemo(() => searchCelestialBodies(query), [query]);

  useEffect(() => {
    if (searchModalOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [searchModalOpen]);

  if (!searchModalOpen) return null;

  const handleChoose = (bodyId: string) => {
    spaceAudio.playSelectChime();
    if (scaleMode === 'comparison') {
      setScaleMode('educational');
    }
    selectBody(bodyId, true);
    setSearchModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-3 sm:pt-24 px-2.5 sm:px-4 bg-black/65 backdrop-blur-sm"
      style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      onClick={() => setSearchModalOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Search Celestial Bodies"
    >
      <div
        className="w-full max-w-xl cosmos-glass rounded-2xl overflow-hidden shadow-2xl sm:mt-16"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-3.5 sm:px-4 py-3 sm:py-3.5 border-b border-slate-800">
          <Search className="w-4 h-4 text-sky-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && results[activeIndex]) {
                e.preventDefault();
                handleChoose(results[activeIndex].id);
              } else if (e.key === 'Escape') {
                setSearchModalOpen(false);
              }
            }}
            placeholder={t.nav.searchPlaceholder}
            data-testid="search-modal-input"
            className="flex-1 bg-transparent text-base sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[52dvh] sm:max-h-80 overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">{t.nav.noSearchResults}</p>
          ) : (
            results.map((body, idx) => (
              <button
                key={body.id}
                type="button"
                onClick={() => handleChoose(body.id)}
                data-testid={`search-result-${body.id}`}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition ${
                  idx === activeIndex
                    ? 'bg-sky-500/20 border border-sky-400/50 text-white'
                    : 'hover:bg-slate-800/60 text-slate-200 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${body.visual.baseColor}, ${body.visual.secondaryColor})`,
                    }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{body.names[language]}</span>
                      <span className="text-xs text-slate-500">
                        ({body.names[language === 'tr' ? 'en' : 'tr']})
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">
                      {body.classificationLabel[language]}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-sky-400 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
