import React, { useState, useRef } from 'react';
import {
  Star,
  ChevronLeft,
  ChevronRight,
  Quote,
  ExternalLink,
} from 'lucide-react';
import {
  GOOGLE_REVIEWS,
  GOOGLE_REVIEWS_URL,
  GoogleReviewItem,
  isGoogleReviewsConfigured,
} from '../config/salonData';

export const TestimonialsSection: React.FC = () => {
  const [desktopStartIndex, setDesktopStartIndex] = useState(0);
  const [mobileActiveIndex, setMobileActiveIndex] = useState(0);
  const [reviewsUrlNotice, setReviewsUrlNotice] = useState(false);
  const mobileCarouselRef = useRef<HTMLDivElement | null>(null);

  const totalReviews = GOOGLE_REVIEWS.length;
  const reviewsConfigured = isGoogleReviewsConfigured();

  const visibleDesktopReviews: GoogleReviewItem[] = [0, 1, 2].map(
    (offset) => GOOGLE_REVIEWS[(desktopStartIndex + offset) % totalReviews]
  );

  const handleDesktopPrev = () => {
    setDesktopStartIndex((prev) => (prev - 1 + totalReviews) % totalReviews);
  };

  const handleDesktopNext = () => {
    setDesktopStartIndex((prev) => (prev + 1) % totalReviews);
  };

  const scrollMobileToIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(idx, totalReviews - 1));
    setMobileActiveIndex(clamped);
    const container = mobileCarouselRef.current;
    if (!container) return;
    const child = container.children[clamped] as HTMLElement | undefined;
    if (child) {
      container.scrollTo({
        left: child.offsetLeft,
        behavior: 'smooth',
      });
    }
  };

  const handleMobileScroll = () => {
    const container = mobileCarouselRef.current;
    if (!container) return;
    const children = Array.from(container.children) as HTMLElement[];
    if (children.length === 0) return;

    const scrollLeft = container.scrollLeft;
    let closestIdx = 0;
    let minDistance = Infinity;
    children.forEach((child, idx) => {
      const distance = Math.abs(child.offsetLeft - scrollLeft);
      if (distance < minDistance) {
        minDistance = distance;
        closestIdx = idx;
      }
    });
    setMobileActiveIndex(closestIdx);
  };

  const handleReadAllClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!reviewsConfigured) {
      e.preventDefault();
      setReviewsUrlNotice(true);
    }
  };

  const renderReviewCard = (item: GoogleReviewItem) => (
    <article
      key={item.id}
      className="flex flex-col justify-between p-5 sm:p-7 lg:p-8 bg-[#080808] border border-[#D4AF37]/30 hover:border-[#D4AF37] transition-all duration-200 hover:-translate-y-0.5 h-full"
    >
      <div>
        <div className="flex items-center justify-between gap-3 mb-3 sm:mb-5">
          <div
            className="flex items-center gap-1"
            aria-label={`${item.rating} out of 5 stars`}
          >
            {Array.from({ length: item.rating }).map((_, sIdx) => (
              <Star
                key={sIdx}
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-[#D4AF37] text-[#D4AF37]"
                aria-hidden="true"
              />
            ))}
          </div>
          <Quote
            className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37]/45 shrink-0"
            aria-hidden="true"
          />
        </div>

        <p className="font-sans text-xs sm:text-sm text-[#FFFFFF]/90 leading-relaxed mb-3 sm:mb-4">
          “{item.reviewText}”
        </p>

        {item.isExcerpt && (
          <p className="font-sans text-[11px] font-medium tracking-[0.06em] text-[#D4AF37]/85 mb-3 sm:mb-5">
            Excerpt from Google review
          </p>
        )}
      </div>

      <div className="pt-3.5 sm:pt-5 mt-auto border-t border-[#D4AF37]/20 flex items-center gap-3 sm:gap-3.5">
        <div
          aria-hidden="true"
          className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 rounded-full border border-[#D4AF37]/50 bg-[#080808] flex items-center justify-center font-serif text-xs sm:text-sm font-semibold text-[#D4AF37]"
        >
          {item.initials}
        </div>
        <div className="min-w-0">
          <h3 className="font-serif text-sm sm:text-base font-semibold text-[#FFFFFF] truncate">
            {item.customerName}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5 font-sans text-[11px] sm:text-xs text-[#FFFFFF]/70 mt-0.5">
            <span className="text-[#D4AF37] font-medium">{item.sourceLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{item.timeShown}</span>
          </div>
        </div>
      </div>
    </article>
  );

  return (
    <section
      id="testimonials"
      className="bg-[#080808] py-10 sm:py-16 lg:py-28 border-b border-[#D4AF37]/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 sm:mb-10 lg:mb-14">
          <div>
            <p className="font-sans text-[11px] sm:text-xs font-semibold tracking-[0.22em] sm:tracking-[0.25em] uppercase text-[#D4AF37] mb-1.5 sm:mb-3">
              Google Reviews
            </p>
            <h2
              className="font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-[#FFFFFF] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              What Our Clients Say
            </h2>
            <p className="font-sans text-xs sm:text-base text-[#FFFFFF]/80 mt-1.5 sm:mt-3 leading-relaxed">
              Real Experiences. Real Beauty. Real Trust.
            </p>
          </div>

          {/* Desktop Carousel Controls */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDesktopPrev}
              aria-label="Previous client reviews"
              className="w-11 h-11 inline-flex items-center justify-center border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div
              className="flex items-center gap-2 px-1"
              aria-label="Review carousel positions"
            >
              {GOOGLE_REVIEWS.map((review, idx) => (
                <button
                  key={review.id}
                  type="button"
                  onClick={() => setDesktopStartIndex(idx)}
                  aria-label={`Start carousel at review ${idx + 1} (${review.customerName})`}
                  aria-current={desktopStartIndex === idx ? 'true' : undefined}
                  className={`h-2 transition-all duration-200 cursor-pointer ${
                    desktopStartIndex === idx
                      ? 'w-7 bg-[#D4AF37]'
                      : 'w-2 bg-[#FFFFFF]/25 hover:bg-[#D4AF37]/60'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleDesktopNext}
              aria-label="Next client reviews"
              className="w-11 h-11 inline-flex items-center justify-center border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Desktop: 3 Cards in a Row, 4th accessible via Carousel */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-8 items-stretch">
          {visibleDesktopReviews.map((item) => renderReviewCard(item))}
        </div>

        {/* Mobile / Tablet: Smooth Swipeable Carousel */}
        <div className="lg:hidden">
          <div
            ref={mobileCarouselRef}
            onScroll={handleMobileScroll}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {GOOGLE_REVIEWS.map((item) => (
              <div
                key={item.id}
                className="w-full sm:w-[calc(50%-0.5rem)] shrink-0 snap-start"
              >
                {renderReviewCard(item)}
              </div>
            ))}
          </div>

          <div className="mt-4 sm:mt-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2" aria-label="Swipe review indicator">
              {GOOGLE_REVIEWS.map((review, idx) => (
                <button
                  key={review.id}
                  type="button"
                  onClick={() => scrollMobileToIndex(idx)}
                  aria-label={`View review by ${review.customerName}`}
                  aria-current={mobileActiveIndex === idx ? 'true' : undefined}
                  className={`h-2 transition-all duration-200 cursor-pointer ${
                    mobileActiveIndex === idx
                      ? 'w-7 bg-[#D4AF37]'
                      : 'w-2 bg-[#FFFFFF]/25 hover:bg-[#D4AF37]/60'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  scrollMobileToIndex(
                    (mobileActiveIndex - 1 + totalReviews) % totalReviews
                  )
                }
                aria-label="Previous review"
                className="w-10 h-10 sm:w-11 sm:h-11 inline-flex items-center justify-center border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  scrollMobileToIndex((mobileActiveIndex + 1) % totalReviews)
                }
                aria-label="Next review"
                className="w-10 h-10 sm:w-11 sm:h-11 inline-flex items-center justify-center border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Google Reviews CTA */}
        <div className="mt-6 pt-5 sm:mt-12 sm:pt-8 border-t border-[#D4AF37]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <p className="font-sans text-[11px] sm:text-xs text-[#FFFFFF]/70">
            Reviews shown above are shared directly from verified FEMILUXE customer feedback screenshots.
          </p>
          <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
            <a
              href={reviewsConfigured ? GOOGLE_REVIEWS_URL : '#testimonials'}
              target={reviewsConfigured ? '_blank' : undefined}
              rel={reviewsConfigured ? 'noopener noreferrer' : undefined}
              onClick={handleReadAllClick}
              className="gold-gradient-bg min-h-[42px] sm:min-h-[46px] px-5 sm:px-7 py-2.5 sm:py-3 inline-flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#080808] transition-transform duration-200 active:scale-[0.98] whitespace-nowrap"
            >
              <span>READ ALL REVIEWS ON GOOGLE</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
            {reviewsUrlNotice && !reviewsConfigured && (
              <p role="status" className="font-sans text-xs text-[#D4AF37]">
                Official Google Reviews link pending — update{' '}
                <code className="text-[#FFFFFF]">GOOGLE_REVIEWS_URL</code> in{' '}
                <code className="text-[#FFFFFF]">src/config/salonData.ts</code>.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
