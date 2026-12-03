import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useCosmosStore } from '@/stores/useCosmosStore';

export function PhotoLightboxModal() {
  const lightbox = useCosmosStore((s) => s.lightbox);
  const language = useCosmosStore((s) => s.language);
  const closePhotoLightbox = useCosmosStore((s) => s.closePhotoLightbox);
  const stepPhotoLightbox = useCosmosStore((s) => s.stepPhotoLightbox);

  const [zoomed, setZoomed] = useState(false);
  const swipeStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setZoomed(false);
  }, [lightbox?.index, lightbox?.bodyName]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closePhotoLightbox();
      } else if (e.key === 'ArrowRight') {
        stepPhotoLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        stepPhotoLightbox(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, closePhotoLightbox, stepPhotoLightbox]);

  if (!lightbox || lightbox.photos.length === 0) return null;

  const photo = lightbox.photos[lightbox.index] ?? lightbox.photos[0];
  const hasMultiple = lightbox.photos.length > 1;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black/92 backdrop-blur-xl p-4 sm:p-6"
      onClick={closePhotoLightbox}
      role="dialog"
      aria-modal="true"
      aria-label={photo.title[language]}
      data-testid="photo-lightbox-modal"
    >
      {/* Top Bar */}
      <div
        className="flex items-start sm:items-center justify-between gap-2 sm:gap-3 max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-sky-300 font-medium">
            <span>{lightbox.bodyName}</span>
            <span>•</span>
            <span className="truncate max-w-[45vw] sm:max-w-none">{photo.mission}</span>
            <span className="hidden sm:inline font-mono text-slate-400">[{photo.nasaId}]</span>
            {hasMultiple && (
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono text-[10px] sm:text-[11px]">
                {lightbox.index + 1} / {lightbox.photos.length}
              </span>
            )}
          </div>
          <h2 className="text-sm sm:text-lg font-display font-bold text-white truncate mt-0.5">
            {photo.title[language]}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoomed(!zoomed)}
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 transition"
            title={zoomed ? 'Zoom Out' : 'Zoom In'}
          >
            {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          </button>

          <a
            href={photo.sourceArchiveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-xs text-sky-300 transition"
            title="NASA Archive"
          >
            <span className="hidden sm:inline">NASA Archive</span>
            <ExternalLink className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          </a>

          <button
            type="button"
            onClick={closePhotoLightbox}
            aria-label="Close Lightbox"
            data-testid="close-lightbox-btn"
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Image Stage (Supports touch swipe left/right on mobile) */}
      <div
        className="relative flex-1 flex items-center justify-center my-2 sm:my-3 overflow-auto max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          if (zoomed || e.touches.length !== 1) return;
          swipeStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (zoomed || !hasMultiple || swipeStartXRef.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current;
          const dx = endX - swipeStartXRef.current;
          swipeStartXRef.current = null;
          if (dx < -45) stepPhotoLightbox(1);
          else if (dx > 45) stepPhotoLightbox(-1);
        }}
      >
        {hasMultiple && (
          <button
            type="button"
            onClick={() => stepPhotoLightbox(-1)}
            aria-label="Previous Photo"
            className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full cosmos-glass text-white hover:border-sky-400 transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <img
          src={photo.imageUrl}
          alt={photo.title[language]}
          onClick={() => setZoomed(!zoomed)}
          className={`rounded-xl shadow-2xl border border-white/10 transition-transform duration-300 cursor-zoom-in ${
            zoomed
              ? 'scale-150 cursor-zoom-out max-h-[72dvh] object-contain'
              : 'max-h-[68dvh] max-w-full object-contain'
          }`}
        />

        {hasMultiple && (
          <button
            type="button"
            onClick={() => stepPhotoLightbox(1)}
            aria-label="Next Photo"
            className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full cosmos-glass text-white hover:border-sky-400 transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom Scientific Caption */}
      <div
        className="max-w-4xl w-full mx-auto cosmos-glass rounded-2xl p-4 text-xs space-y-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-slate-200 leading-relaxed">{photo.caption[language]}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
          <span>
            {photo.credit} • {photo.mission}
          </span>
          <span className="font-mono">{photo.dateCreated}</span>
        </div>
      </div>
    </div>
  );
}
