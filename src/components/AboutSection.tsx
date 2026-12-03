import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, ArrowRight, X, MessageCircle } from 'lucide-react';
import {
  ABOUT_HIGHLIGHTS,
  BUSINESS_INFO,
  getGeneralWhatsAppUrl,
} from '../config/salonData';
import { isSafeMediaUrl, type TeamRecord } from '../utils/imageOptimizer';

interface AboutSectionProps {
  onBookAppointment: () => void;
  aboutImageUrl: string | null;
  salonInteriorUrl: string | null;
  team: TeamRecord[];
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  onBookAppointment,
  aboutImageUrl,
  salonInteriorUrl,
  team,
}) => {
  const [imgError, setImgError] = useState(false);
  const [interiorImgError, setInteriorImgError] = useState(false);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [showMoreMobile, setShowMoreMobile] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [aboutImageUrl]);

  useEffect(() => {
    setInteriorImgError(false);
  }, [salonInteriorUrl]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsStoryModalOpen(false);
    };
    if (isStoryModalOpen) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [isStoryModalOpen]);

  const hasAboutImage = isSafeMediaUrl(aboutImageUrl) && !imgError;
  const hasInteriorImage = isSafeMediaUrl(salonInteriorUrl) && !interiorImgError;
  const visibleTeam = team.filter((member) => isSafeMediaUrl(member.imageUrl));

  return (
    <section
      id="about"
      className="bg-[#080808] py-10 sm:py-16 lg:py-28 border-b border-[#D4AF37]/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-10 lg:gap-14 items-stretch">
          {/* Left: About Us Visual (compact on mobile, full on desktop) */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex"
          >
            <div className="relative w-full h-48 sm:h-72 lg:h-auto lg:min-h-[520px] border border-[#D4AF37]/30 overflow-hidden bg-[#080808]">
              {hasAboutImage ? (
                <img
                  src={aboutImageUrl}
                  alt="Interior styling stations at FEMILUXE Professional Beauty Parlour"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-left"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-10 text-center bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.18),#080808_70%)]">
                  <span className="font-serif text-2xl sm:text-3xl text-[#D4AF37]">
                    FEMILUXE
                  </span>
                  <span className="font-sans text-xs tracking-[0.2em] uppercase text-[#FFFFFF]/70 mt-2">
                    Gerugambakkam Studio
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#080808]/65 via-transparent to-transparent"
              />
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 border-t border-[#D4AF37]/40 pt-2 sm:pt-3 flex items-center justify-between text-[11px] sm:text-xs text-[#FFFFFF]/90">
                <span className="font-medium tracking-[0.14em] sm:tracking-[0.16em] uppercase text-[#D4AF37]">
                  Gerugambakkam, Chennai
                </span>
                <span className="hidden sm:inline">
                  Private Styling &amp; Bridal Suite
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right: Editorial Brand Introduction */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="font-sans text-[11px] sm:text-xs font-semibold tracking-[0.22em] sm:tracking-[0.25em] uppercase text-[#D4AF37] mb-1.5 sm:mb-3">
              About Us
            </p>
            <h2
              className="font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-[#FFFFFF] leading-tight mb-3 sm:mb-6"
              style={{ textWrap: 'balance' }}
            >
              Where Beauty Meets{' '}
              <span className="gold-gradient-text italic font-medium">
                Expertise
              </span>
            </h2>

            <p className="font-sans text-xs sm:text-base text-[#FFFFFF]/85 leading-relaxed mb-4">
              {BUSINESS_INFO.fullName} is a sanctuary of refined beauty care in
              Gerugambakkam, dedicated to elevating everyday grooming and milestone
              celebrations into serene, memorable experiences.
            </p>

            {/* Full brand bio + 4 highlights always visible on md+, toggled via Read More on mobile */}
            <div className={showMoreMobile ? 'block' : 'hidden md:block'}>
              <p className="font-sans text-xs sm:text-sm text-[#FFFFFF]/75 leading-relaxed mb-5 sm:mb-8">
                From bespoke South Indian bridal artistry and precision hair colour
                to restorative skin rituals and luxury nail care, every detail is
                shaped around hygiene, artistry, and attentive hospitality.
              </p>

              {/* 4 Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 mb-6 sm:mb-9">
                {ABOUT_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.title}
                    className="p-3 sm:p-4 border border-[#D4AF37]/20 bg-[#080808]"
                  >
                    <div className="flex items-start gap-2.5 sm:gap-3">
                      <CheckCircle2
                        className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-serif text-sm sm:text-base font-semibold text-[#FFFFFF]">
                          {item.title}
                        </h3>
                        <p className="font-sans text-xs text-[#FFFFFF]/70 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
              <button
                type="button"
                onClick={() => setIsStoryModalOpen(true)}
                className="gold-gradient-bg min-h-[42px] sm:min-h-[48px] px-5 sm:px-7 py-2.5 sm:py-3.5 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#080808] transition-transform duration-200 active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                <span>Know More About Us</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowMoreMobile((prev) => !prev)}
                aria-expanded={showMoreMobile}
                className="md:hidden min-h-[42px] px-4 py-2.5 border border-[#D4AF37]/50 text-xs font-semibold tracking-[0.1em] uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors whitespace-nowrap cursor-pointer"
              >
                {showMoreMobile ? 'Show Less' : 'Read More'}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Studio Interior & Team Showcase (always visible on md+, revealed via Read More on mobile) */}
        {(visibleTeam.length > 0 || hasInteriorImage) && (
          <div
            className={`${
              showMoreMobile ? 'grid' : 'hidden md:grid'
            } mt-8 pt-8 sm:mt-14 sm:pt-12 border-t border-[#D4AF37]/20 grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start`}
          >
            {hasInteriorImage && (
              <div
                className={
                  visibleTeam.length > 0 ? 'lg:col-span-5' : 'lg:col-span-6'
                }
              >
                <p className="font-sans text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D4AF37] mb-3">
                  Salon Interior
                </p>
                <div className="border border-[#D4AF37]/25 bg-[#080808] overflow-hidden">
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={salonInteriorUrl!}
                      alt="FEMILUXE hygienic salon interior and private styling spaces"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => setInteriorImgError(true)}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="p-4 border-t border-[#D4AF37]/20 flex items-center justify-between gap-3">
                    <span className="font-serif text-base font-semibold text-[#FFFFFF]">
                      FEMILUXE Studio Ambience
                    </span>
                    <span className="font-sans text-xs text-[#D4AF37]">
                      Gerugambakkam
                    </span>
                  </div>
                </div>
              </div>
            )}

            {visibleTeam.length > 0 && (
              <div
                className={
                  hasInteriorImage ? 'lg:col-span-7' : 'lg:col-span-12'
                }
              >
                <p className="font-sans text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D4AF37] mb-3">
                  Our Team
                </p>
                <div
                  className={`grid grid-cols-1 sm:grid-cols-2 ${
                    visibleTeam.length >= 3 && !hasInteriorImage
                      ? 'lg:grid-cols-3'
                      : ''
                  } gap-6`}
                >
                  {visibleTeam.map((member) => (
                    <div
                      key={member.id}
                      className="border border-[#D4AF37]/25 bg-[#080808] overflow-hidden"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={member.imageUrl!}
                          alt={`${member.name} — ${member.role}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="p-4 border-t border-[#D4AF37]/20">
                        <h3 className="font-serif text-base font-semibold text-[#FFFFFF]">
                          {member.name}
                        </h3>
                        <p className="font-sans text-xs text-[#D4AF37] mt-0.5">
                          {member.role}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Brand Philosophy & Hygiene Modal */}
      {isStoryModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-story-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080808]/90 backdrop-blur-sm"
          onClick={() => setIsStoryModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-[#080808] border border-[#D4AF37]/50 p-6 sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#D4AF37]/25">
              <div>
                <p className="font-sans text-xs font-semibold tracking-[0.22em] uppercase text-[#D4AF37]">
                  The FEMILUXE Standard
                </p>
                <h3
                  id="about-story-title"
                  className="font-serif text-2xl sm:text-3xl font-semibold text-[#FFFFFF] mt-1"
                >
                  Crafted With Precision &amp; Care
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsStoryModalOpen(false)}
                aria-label="Close about dialog"
                className="w-11 h-11 shrink-0 inline-flex items-center justify-center border border-[#D4AF37]/40 text-[#FFFFFF] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-6 space-y-4 font-sans text-sm text-[#FFFFFF]/80 leading-relaxed">
              <p>
                At <strong className="text-[#FFFFFF]">{BUSINESS_INFO.fullName}</strong>,
                every visit begins with a thoughtful one-on-one consultation. We listen
                closely to your preferences, hair and skin profile, and occasion timeline
                before recommending any service.
              </p>
              <p>
                Our Gerugambakkam studio upholds strict sanitization protocols across
                all styling tools, bridal kits, and manicure stations so you can relax
                in complete confidence.
              </p>
              <div className="p-4 border border-[#D4AF37]/25 text-xs text-[#FFFFFF]/85">
                <span className="block font-semibold uppercase tracking-[0.14em] text-[#D4AF37] mb-1">
                  Studio Location
                </span>
                {BUSINESS_INFO.address}
              </div>
            </div>

            <div className="pt-4 border-t border-[#D4AF37]/20 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsStoryModalOpen(false);
                  onBookAppointment();
                }}
                className="gold-gradient-bg min-h-[44px] px-6 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#080808] cursor-pointer"
              >
                Request Appointment
              </button>
              <a
                href={getGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-6 py-2.5 border border-[#D4AF37] text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
