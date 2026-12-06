import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Mountain, X } from 'lucide-react';
import { GALLERY_ITEMS, GalleryItem, Language } from '../data/resortData';

interface GallerySectionProps {
  lang: Language;
}

type GalleryFilter = 'all' | 'grounds' | 'dining';

export function GallerySection({ lang }: GallerySectionProps) {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredItems = GALLERY_ITEMS.filter((item) => {
    if (filter === 'all') return true;
    return item.category === filter;
  });

  const filterTabs: { id: GalleryFilter; labelEn: string; labelUr: string }[] = [
    { id: 'all', labelEn: 'All Photos', labelUr: 'تمام تصاویر' },
    { id: 'grounds', labelEn: 'River & Grounds', labelUr: 'دریا اور لان' },
    { id: 'dining', labelEn: 'Dining & Bonfire', labelUr: 'کھانے اور الاؤ' },
  ];

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, filteredItems.length]);

  const activeItem: GalleryItem | null =
    activeIndex !== null && filteredItems[activeIndex]
      ? filteredItems[activeIndex]
      : null;

  return (
    <section id="gallery" className="py-16 sm:py-20 border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0D5C53] tracking-wide mb-2">
              {lang === 'ur' ? 'فوٹو گیلری' : 'Photo Gallery'}
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#17211F]"
            >
              {lang === 'ur'
                ? 'چوکیل سیرئی کے دلکش نظارے'
                : 'Moments Along the River in Bahrain, Swat'}
            </h2>
          </div>

          <div
            role="group"
            aria-label={lang === 'ur' ? 'گیلری فلٹر' : 'Filter gallery photos'}
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-stone-200/75 rounded-lg self-start md:self-auto"
          >
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setActiveIndex(null);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53] ${
                  filter === tab.id
                    ? 'bg-white text-[#17211F] shadow-sm'
                    : 'text-stone-600 hover:text-[#17211F]'
                }`}
              >
                {lang === 'ur' ? tab.labelUr : tab.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Photo Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => {
            const isFailed = Boolean(failedImages[item.id]);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group text-left bg-white border border-stone-200 rounded-2xl overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53]"
              >
                <div className="relative aspect-[4/3] w-full bg-stone-100 overflow-hidden">
                  {!isFailed ? (
                    <img
                      src={item.imageUrl}
                      alt={lang === 'ur' ? item.titleUr : item.titleEn}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0F1E1C] to-[#1A3B35] text-stone-200 p-6">
                      <Mountain className="w-8 h-8 mb-2 text-emerald-300" aria-hidden="true" />
                      <span className="text-sm font-medium">
                        {lang === 'ur' ? item.titleUr : item.titleEn}
                      </span>
                    </div>
                  )}

                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 right-3 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-black/55 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                  >
                    <Expand className="w-4 h-4" />
                  </span>
                </div>

                <div className="p-4 sm:p-5">
                  <h3 className="font-display text-lg font-semibold text-[#17211F] mb-1">
                    {lang === 'ur' ? item.titleUr : item.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {lang === 'ur' ? item.captionUr : item.captionEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ur' ? activeItem.titleUr : activeItem.titleEn}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#111C1A] border border-white/15 rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10">
              <div className="text-sm font-medium text-white truncate">
                {lang === 'ur' ? activeItem.titleUr : activeItem.titleEn}
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label={lang === 'ur' ? 'بند کریں' : 'Close photo preview'}
                className="inline-flex items-center justify-center w-9 h-9 text-stone-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-[4/3] max-h-[70vh] w-full bg-black flex items-center justify-center">
              <img
                src={activeItem.imageUrl}
                alt={lang === 'ur' ? activeItem.titleUr : activeItem.titleEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + filteredItems.length) % filteredItems.length
                      )
                    }
                    aria-label={lang === 'ur' ? 'پچھلی تصویر' : 'Previous photo'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % filteredItems.length)
                    }
                    aria-label={lang === 'ur' ? 'اگلی تصویر' : 'Next photo'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 text-xs sm:text-sm text-stone-300 flex items-center justify-between gap-4">
              <span>{lang === 'ur' ? activeItem.captionUr : activeItem.captionEn}</span>
              <span className="tabular-nums text-stone-400 shrink-0">
                {activeIndex + 1} / {filteredItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
