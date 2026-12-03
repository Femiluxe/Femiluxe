import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Expand, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { GALLERY_CATEGORIES, GalleryCategory } from '../config/salonData';
import { isSafeMediaUrl, type GalleryRecord } from '../utils/imageOptimizer';

interface GallerySectionProps {
  items: GalleryRecord[];
}

export const GallerySection: React.FC<GallerySectionProps> = ({ items }) => {
  const [selectedCategory, setSelectedCategory] =
    useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [showAllMobile, setShowAllMobile] = useState(false);

  const filteredItems =
    selectedCategory === 'All'
      ? items
      : items.filter((item) => item.category === selectedCategory);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredItems.length
    );
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activeItem: GalleryRecord | null =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  return (
    <section
      id="gallery"
      className="bg-[#080808] py-10 sm:py-16 lg:py-28 border-b border-[#D4AF37]/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-6 mb-6 sm:mb-10 lg:mb-12">
          <div>
            <p className="font-sans text-[11px] sm:text-xs font-semibold tracking-[0.22em] sm:tracking-[0.25em] uppercase text-[#D4AF37] mb-1.5 sm:mb-3">
              Curated Portfolio
            </p>
            <h2
              className="font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-[#FFFFFF] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Our Beauty Gallery
            </h2>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter gallery by service category"
            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={`min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium tracking-[0.06em] sm:tracking-[0.08em] uppercase border transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#D4AF37] border-[#D4AF37] text-[#080808] font-semibold'
                      : 'bg-[#080808] border-[#D4AF37]/25 text-[#FFFFFF]/80 hover:border-[#D4AF37] hover:text-[#D4AF37]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Image Grid (2-col 4-initial on mobile, 3-col on desktop) */}
        {filteredItems.length > 0 ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {filteredItems.map((item, idx) => {
                const hasValidImage =
                  isSafeMediaUrl(item.imageUrl) &&
                  !failedImages[`${item.id}:${item.imageUrl}`];
                const hiddenOnMobile = idx >= 4 && !showAllMobile;

                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Enlarge ${item.title} (${item.category})`}
                    className={`group relative aspect-[4/3] w-full overflow-hidden border border-[#D4AF37]/25 hover:border-[#D4AF37] bg-[#080808] text-left cursor-pointer ${
                      hiddenOnMobile ? 'hidden md:block' : ''
                    }`}
                  >
                    {hasValidImage ? (
                      <img
                        src={item.imageUrl!}
                        alt={`${item.title} — ${item.category} at FEMILUXE`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [`${item.id}:${item.imageUrl}`]: true,
                          }))
                        }
                        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-3 sm:p-6 text-center bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.16),#080808_70%)]">
                        <span className="font-serif text-sm sm:text-xl text-[#D4AF37]">
                          {item.title}
                        </span>
                        <span className="font-sans text-[10px] sm:text-xs text-[#FFFFFF]/70 mt-1">
                          {item.category}
                        </span>
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/20 to-transparent opacity-85 group-hover:opacity-95 transition-opacity duration-200"
                    />

                    <div className="hidden sm:flex absolute top-4 right-4 w-9 h-9 items-center justify-center border border-[#D4AF37]/50 bg-[#080808]/75 text-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <Expand className="w-4 h-4" />
                    </div>

                    <div className="absolute bottom-0 inset-x-0 p-2.5 sm:p-5">
                      <p className="font-sans text-[9px] sm:text-[11px] font-medium tracking-[0.14em] sm:tracking-[0.18em] uppercase text-[#D4AF37]">
                        {item.category}
                      </p>
                      <h3 className="font-serif text-xs sm:text-lg lg:text-xl font-semibold text-[#FFFFFF] mt-0.5 sm:mt-1 leading-snug line-clamp-1 sm:line-clamp-none">
                        {item.title}
                      </h3>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {filteredItems.length > 4 && (
              <div className="mt-5 flex justify-center md:hidden">
                <button
                  type="button"
                  onClick={() => setShowAllMobile((prev) => !prev)}
                  className="min-h-[42px] px-6 py-2.5 border border-[#D4AF37] text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
                >
                  {showAllMobile
                    ? 'Show Fewer Photos'
                    : `View All Gallery (${filteredItems.length})`}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="border border-[#D4AF37]/20 p-8 sm:p-10 text-center">
            <p className="font-serif text-lg sm:text-xl text-[#D4AF37]">
              No photographs in this category yet
            </p>
            <p className="font-sans text-xs text-[#FFFFFF]/70 mt-2">
              Select another category filter to view FEMILUXE looks.
            </p>
          </div>
        )}
      </div>

      {/* Click-to-enlarge Lightbox Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#080808]/95 backdrop-blur-sm"
          onClick={closeLightbox}
        >
          <div
            className="relative w-full max-w-4xl border border-[#D4AF37]/50 bg-[#080808]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#D4AF37]/25">
              <div>
                <p className="font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D4AF37]">
                  {activeItem.category}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#FFFFFF]">
                  {activeItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close lightbox"
                className="w-11 h-11 shrink-0 inline-flex items-center justify-center border border-[#D4AF37]/40 text-[#FFFFFF] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-[#080808] overflow-hidden">
              {isSafeMediaUrl(activeItem.imageUrl) ? (
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain bg-[#080808]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="font-serif text-2xl text-[#D4AF37]">
                    {activeItem.title}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 border-t border-[#D4AF37]/25">
              <p className="font-sans text-xs sm:text-sm text-[#FFFFFF]/80">
                {activeItem.caption}
              </p>
              {filteredItems.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous gallery image"
                    className="w-10 h-10 inline-flex items-center justify-center border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-sans text-xs text-[#FFFFFF]/70 tabular-nums px-2">
                    {(lightboxIndex ?? 0) + 1} / {filteredItems.length}
                  </span>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next gallery image"
                    className="w-10 h-10 inline-flex items-center justify-center border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
