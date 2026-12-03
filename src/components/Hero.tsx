import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { getGeneralWhatsAppUrl } from '../config/salonData';
import { isSafeMediaUrl } from '../utils/imageOptimizer';

interface HeroProps {
  onBookAppointment: () => void;
  imageUrl: string | null;
}

export const Hero: React.FC<HeroProps> = ({ onBookAppointment, imageUrl }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  const validImage = isSafeMediaUrl(imageUrl) && !imgError;

  return (
    <section
      id="home"
      className="relative min-h-[410px] sm:min-h-[520px] lg:min-h-[82vh] flex items-center bg-[#080808] overflow-hidden border-b border-[#D4AF37]/20"
    >
      {/* Background luxury salon photography with resilient fallback */}
      <div className="absolute inset-0">
        {validImage ? (
          <img
            src={imageUrl}
            alt="FEMILUXE Professional Beauty Parlour luxury styling suite"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-[radial-gradient(circle_at_70%_35%,rgba(212,175,55,0.18),#080808_68%)]" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/85 to-[#080808]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/45"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-11 sm:py-16 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="font-sans text-[11px] sm:text-xs font-semibold tracking-[0.22em] sm:tracking-[0.28em] uppercase text-[#D4AF37] mb-3 sm:mb-5">
            FEMILUXE Professional Beauty Parlour · Gerugambakkam
          </p>

          <h1
            className="font-serif font-semibold text-[#FFFFFF] leading-[1.08] tracking-tight mb-4 sm:mb-6"
            style={{
              fontSize: 'clamp(2.05rem, 4.5vw, 4.25rem)',
              textWrap: 'balance',
            }}
          >
            Beauty That{' '}
            <span className="gold-gradient-text italic font-medium">
              Reflects Your Style
            </span>
          </h1>

          <p className="font-sans text-sm sm:text-lg text-[#FFFFFF]/85 leading-relaxed max-w-xl mb-6 sm:mb-10">
            Experience premium beauty and salon services crafted to enhance your
            natural beauty and confidence.
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onBookAppointment}
              className="gold-gradient-bg min-h-[44px] sm:min-h-[48px] px-5 sm:px-7 py-3 sm:py-3.5 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#080808] transition-transform duration-200 active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <span>Book Appointment</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#services"
              className="min-h-[44px] sm:min-h-[48px] px-5 sm:px-7 py-3 sm:py-3.5 inline-flex items-center gap-2 border border-[#D4AF37] bg-[#080808]/70 text-xs sm:text-sm font-semibold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#FFFFFF] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors duration-200 whitespace-nowrap"
            >
              Explore Services
            </a>
          </div>

          <div className="hidden sm:flex mt-8 pt-6 border-t border-[#FFFFFF]/15 flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#FFFFFF]/80">
            <a
              href={getGeneralWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#D4AF37] hover:text-[#FFFFFF] transition-colors font-medium tracking-wide"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Instant Consultation on WhatsApp</span>
            </a>
            <span aria-hidden="true" className="text-[#D4AF37]/50 hidden sm:inline">
              ·
            </span>
            <span>Hair · Makeup · Skin · Nails · Bridal</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
