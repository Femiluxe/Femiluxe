import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MessageCircle, ArrowUpRight, X, Check } from 'lucide-react';
import {
  SERVICES,
  ServiceItem,
  getServiceWhatsAppUrl,
} from '../config/salonData';
import { isSafeMediaUrl, type MediaSlotKey } from '../utils/imageOptimizer';

interface ServicesSectionProps {
  onSelectServiceForBooking: (serviceName: string) => void;
  getSlotUrl: (slotKey: MediaSlotKey) => string | null;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onSelectServiceForBooking,
  getSlotUrl,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuModalOpen(false);
    };
    if (isMenuModalOpen) {
      window.addEventListener('keydown', handleKey);
    }
    return () => window.removeEventListener('keydown', handleKey);
  }, [isMenuModalOpen]);

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <section
      id="services"
      className="bg-[#080808] py-10 sm:py-16 lg:py-28 border-b border-[#D4AF37]/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 sm:mb-10 lg:mb-14">
          <div className="max-w-2xl">
            <p className="font-sans text-[11px] sm:text-xs font-semibold tracking-[0.22em] sm:tracking-[0.25em] uppercase text-[#D4AF37] mb-1.5 sm:mb-3">
              Signature Treatments
            </p>
            <h2
              className="font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-[#FFFFFF] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Our Services
            </h2>
            <p className="font-sans text-xs sm:text-base text-[#FFFFFF]/80 mt-1.5 sm:mt-3 leading-relaxed">
              Beauty &amp; Care, All Under One Roof
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsMenuModalOpen(true)}
            className="self-start md:self-auto min-h-[40px] sm:min-h-[44px] px-4 sm:px-6 py-2 sm:py-3 border border-[#D4AF37] text-[11px] sm:text-xs font-semibold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors duration-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View All Services</span>
            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* 6 Luxury Service Cards (2-col on mobile, 3-col on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
          {SERVICES.map((service: ServiceItem, index: number) => {
            const imgSrc = getSlotUrl(service.slotKey);
            const hasValidImage =
              isSafeMediaUrl(imgSrc) && !failedImages[`${service.id}:${imgSrc}`];

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: Math.min(index * 0.06, 0.3),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group flex flex-col bg-[#080808] border border-[#D4AF37]/25 hover:border-[#D4AF37] transition-colors duration-200"
              >
                {/* Image Frame (compact 16:10 on mobile, 4:3 on tablet/desktop) */}
                <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden bg-[#080808] border-b border-[#D4AF37]/20">
                  {hasValidImage ? (
                    <img
                      src={imgSrc}
                      alt={`${service.name} at FEMILUXE Professional Beauty Parlour`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => markImageFailed(`${service.id}:${imgSrc}`)}
                      className={`w-full h-full object-cover ${
                        service.imagePosition || 'object-center'
                      } transition-transform duration-500 ease-out group-hover:scale-105`}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-3 sm:p-6 text-center bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.16),#080808_70%)]">
                      <span className="font-serif text-base sm:text-2xl text-[#D4AF37]">
                        {service.name}
                      </span>
                      <span className="hidden sm:inline font-sans text-xs text-[#FFFFFF]/70 mt-2">
                        FEMILUXE Signature Studio
                      </span>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#080808]/60 via-transparent to-transparent opacity-80"
                  />
                </div>

                {/* Card Body */}
                <div className="flex flex-col flex-1 p-3 sm:p-5 lg:p-7">
                  <div className="flex items-baseline justify-between gap-2 mb-1 sm:mb-3">
                    <h3 className="font-serif text-sm sm:text-xl lg:text-2xl font-semibold text-[#FFFFFF] group-hover:text-[#D4AF37] transition-colors duration-200 leading-snug">
                      {service.name}
                    </h3>
                    <span className="hidden sm:inline font-sans text-xs font-medium text-[#D4AF37] tabular-nums shrink-0">
                      0{index + 1}
                    </span>
                  </div>

                  <p className="font-sans text-[11px] sm:text-sm text-[#FFFFFF]/75 leading-snug sm:leading-relaxed line-clamp-1 sm:line-clamp-none mb-3 sm:mb-6 flex-1">
                    {service.shortDescription}
                  </p>

                  <div className="pt-2.5 sm:pt-4 border-t border-[#D4AF37]/15 flex items-center">
                    <a
                      href={getServiceWhatsAppUrl(service.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[38px] sm:min-h-[44px] gold-gradient-bg px-2.5 sm:px-4 py-2 sm:py-2.5 inline-flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.08em] sm:tracking-[0.1em] uppercase text-[#080808] transition-transform duration-200 active:scale-[0.98] whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      <span className="sm:hidden">Book</span>
                      <span className="hidden sm:inline">Book This Service</span>
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Full Service Directory Modal */}
      {isMenuModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-services-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080808]/90 backdrop-blur-sm"
          onClick={() => setIsMenuModalOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[88vh] overflow-y-auto bg-[#080808] border border-[#D4AF37]/50 p-6 sm:p-8 lg:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#D4AF37]/25">
              <div>
                <p className="font-sans text-xs font-semibold tracking-[0.22em] uppercase text-[#D4AF37]">
                  Complete Service Menu
                </p>
                <h3
                  id="all-services-modal-title"
                  className="font-serif text-2xl sm:text-3xl font-semibold text-[#FFFFFF] mt-1"
                >
                  FEMILUXE Signature Offerings
                </h3>
                <p className="font-sans text-xs sm:text-sm text-[#FFFFFF]/75 mt-2">
                  Select a category below to inquire via WhatsApp or request an appointment time.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMenuModalOpen(false)}
                aria-label="Close service directory"
                className="w-11 h-11 shrink-0 inline-flex items-center justify-center border border-[#D4AF37]/40 text-[#FFFFFF] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8">
              {SERVICES.map((service) => (
                <div
                  key={service.id}
                  className="p-5 border border-[#D4AF37]/20 flex flex-col justify-between"
                >
                  <div>
                    <h4 className="font-serif text-xl font-semibold text-[#D4AF37] mb-3">
                      {service.name}
                    </h4>
                    <ul className="space-y-2 mb-5">
                      {service.treatments.map((treatment) => (
                        <li
                          key={treatment}
                          className="flex items-start gap-2.5 font-sans text-xs sm:text-sm text-[#FFFFFF]/85"
                        >
                          <Check className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                          <span>{treatment}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#FFFFFF]/10">
                    <a
                      href={getServiceWhatsAppUrl(service.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] px-4 py-2 gold-gradient-bg text-xs font-semibold tracking-[0.08em] uppercase text-[#080808] inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuModalOpen(false);
                        onSelectServiceForBooking(service.name);
                      }}
                      className="min-h-[40px] px-4 py-2 border border-[#D4AF37]/60 text-xs font-semibold tracking-[0.08em] uppercase text-[#FFFFFF] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Request Form
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
