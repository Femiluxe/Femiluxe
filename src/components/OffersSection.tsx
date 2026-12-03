import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { SPECIAL_OFFER_CONTENT, getGeneralWhatsAppUrl } from '../config/salonData';
import { isSafeMediaUrl } from '../utils/imageOptimizer';

interface OffersSectionProps {
  onBookAppointment: () => void;
  imageUrl: string | null;
}

export const OffersSection: React.FC<OffersSectionProps> = ({
  onBookAppointment,
  imageUrl,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  const validImage = isSafeMediaUrl(imageUrl) && !imgError;

  return (
    <section
      id="offers"
      className="bg-[#080808] py-8 sm:py-16 lg:py-24 border-b border-[#D4AF37]/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative border border-[#D4AF37]/40 bg-[#080808] overflow-hidden"
        >
          {/* Compact mobile background image treatment (desktop displays side image below) */}
          {validImage && (
            <div aria-hidden="true" className="lg:hidden absolute inset-0">
              <img
                src={imageUrl}
                alt=""
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover object-center opacity-20"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/90 to-[#080808]/75" />
            </div>
          )}

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 p-5 sm:p-10 lg:p-14 flex flex-col justify-center">
              <p className="font-sans text-[11px] sm:text-xs font-semibold tracking-[0.22em] sm:tracking-[0.25em] uppercase text-[#D4AF37] mb-2 sm:mb-3">
                {SPECIAL_OFFER_CONTENT.eyebrow}
              </p>
              <h2
                className="font-serif text-2xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-tight text-[#D4AF37] mb-2.5 sm:mb-5"
                style={{ textWrap: 'balance' }}
              >
                {SPECIAL_OFFER_CONTENT.headline}
              </h2>
              <p className="font-sans text-xs sm:text-base text-[#FFFFFF]/85 leading-relaxed max-w-xl mb-5 sm:mb-8">
                {SPECIAL_OFFER_CONTENT.description}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
                <button
                  type="button"
                  onClick={onBookAppointment}
                  className="gold-gradient-bg min-h-[42px] sm:min-h-[48px] px-5 sm:px-7 py-2.5 sm:py-3.5 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#080808] transition-transform duration-200 active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <span>{SPECIAL_OFFER_CONTENT.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={getGeneralWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] sm:min-h-[48px] px-4 sm:px-6 py-2.5 sm:py-3.5 border border-[#D4AF37]/60 text-xs font-semibold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#FFFFFF] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
                  <span>Inquire on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Right Promotional Banner Visual preserving 16:9 ratio on Desktop */}
            <div className="hidden lg:block lg:col-span-6 relative aspect-video w-full border-l border-[#D4AF37]/25 overflow-hidden bg-[#080808]">
              {validImage ? (
                <img
                  src={imageUrl}
                  alt="Luxury beauty ritual and skin care experience at FEMILUXE"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.2),#080808_72%)]">
                  <span className="font-serif text-2xl text-[#D4AF37]">
                    FEMILUXE Privileges
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#080808]/60 via-transparent to-transparent"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
