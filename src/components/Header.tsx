import React, { useState, useEffect } from 'react';
import { Menu, X, Phone, MessageCircle } from 'lucide-react';
import {
  NAV_ITEMS,
  CALL_LINK,
  BUSINESS_INFO,
  getGeneralWhatsAppUrl,
} from '../config/salonData';
import { FemiluxeLogo } from './FemiluxeLogo';

interface HeaderProps {
  onBookAppointment: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onBookAppointment }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavClick = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 border-b ${
        isScrolled
          ? 'bg-[#080808]/95 backdrop-blur-md border-[#D4AF37]/30'
          : 'bg-[#080808] border-[#D4AF37]/15'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 lg:h-20 flex items-center justify-between gap-3 xl:gap-6">
        <a
          href="#home"
          aria-label={BUSINESS_INFO.fullName}
          className="shrink-0 focus-visible:outline-[#D4AF37]"
        >
          <FemiluxeLogo compact />
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 font-sans text-xs xl:text-[13px] font-medium tracking-[0.06em] uppercase text-[#FFFFFF]/90 hover:text-[#D4AF37] transition-colors duration-200 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#D4AF37] hover:after:w-full after:transition-all after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <a
            href={CALL_LINK}
            aria-label={`Call ${BUSINESS_INFO.phoneDisplay}`}
            title={`Call ${BUSINESS_INFO.phoneDisplay}`}
            className="inline-flex items-center justify-center w-10 h-10 border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors duration-200 shrink-0"
          >
            <Phone className="w-4 h-4" />
          </a>
          <a
            href={getGeneralWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            title="Chat on WhatsApp"
            className="inline-flex items-center justify-center w-10 h-10 border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors duration-200 shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={onBookAppointment}
            className="gold-gradient-bg px-4 xl:px-5 py-2.5 text-xs font-semibold tracking-[0.1em] uppercase text-[#080808] transition-transform duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Appointment
          </button>
        </div>

        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <a
            href={CALL_LINK}
            aria-label={`Call ${BUSINESS_INFO.phoneDisplay}`}
            className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
          >
            <Phone className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 border border-[#D4AF37]/40 text-[#FFFFFF] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <div
        id="mobile-navigation-drawer"
        className={`lg:hidden overflow-hidden transition-all duration-200 bg-[#080808] border-b border-[#D4AF37]/25 ${
          isMobileMenuOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <nav aria-label="Mobile Navigation" className="px-4 py-3 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              className="flex items-center justify-between min-h-[42px] px-2.5 py-2 text-xs sm:text-sm font-medium tracking-[0.06em] uppercase text-[#FFFFFF] hover:text-[#D4AF37] border-b border-[#FFFFFF]/10 transition-colors"
            >
              <span>{item.label}</span>
              <span className="text-[#D4AF37] text-xs" aria-hidden="true">
                →
              </span>
            </a>
          ))}
          <div className="pt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onBookAppointment();
              }}
              className="w-full min-h-[42px] gold-gradient-bg px-3 py-2.5 text-[11px] sm:text-xs font-semibold tracking-[0.08em] uppercase text-[#080808] cursor-pointer"
            >
              Book Appointment
            </button>
            <a
              href={getGeneralWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleNavClick}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 border border-[#D4AF37] px-3 py-2.5 text-[11px] sm:text-xs font-semibold tracking-[0.08em] uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp</span>
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
};
