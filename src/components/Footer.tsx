import React from 'react';
import { Phone, MessageCircle, Mail, MapPin, Instagram } from 'lucide-react';
import {
  BUSINESS_INFO,
  CALL_LINK,
  INSTAGRAM_URL,
  NAV_ITEMS,
  SERVICES,
  getGeneralWhatsAppUrl,
  getServiceWhatsAppUrl,
  isInstagramConfigured,
} from '../config/salonData';
import { FemiluxeLogo } from './FemiluxeLogo';

export const Footer: React.FC = () => {
  const instagramReady = isInstagramConfigured();

  return (
    <footer className="bg-[#080808] text-[#FFFFFF] border-t border-[#D4AF37]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <a href="#home" aria-label={BUSINESS_INFO.fullName}>
              <FemiluxeLogo />
            </a>
            <p className="font-sans text-sm text-[#FFFFFF]/75 leading-relaxed max-w-sm">
              {BUSINESS_INFO.fullName} — Crafting refined hair styling, bridal
              artistry, restorative skincare, and luxury nail care in
              Gerugambakkam.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={getGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FEMILUXE WhatsApp"
                className="w-10 h-10 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={CALL_LINK}
                aria-label="Call FEMILUXE"
                className="w-10 h-10 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href={BUSINESS_INFO.emailLink}
                aria-label="Email FEMILUXE"
                className="w-10 h-10 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href={instagramReady ? INSTAGRAM_URL : '#contact'}
                target={instagramReady ? '_blank' : undefined}
                rel={instagramReady ? 'noopener noreferrer' : undefined}
                aria-label={
                  instagramReady
                    ? 'FEMILUXE Instagram Profile'
                    : 'Instagram Profile Coming Soon'
                }
                title={
                  instagramReady
                    ? 'Follow FEMILUXE on Instagram'
                    : 'Instagram profile link pending'
                }
                className="w-10 h-10 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-serif text-base font-semibold text-[#D4AF37] tracking-wide mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 font-sans text-xs">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-[#FFFFFF]/80 hover:text-[#D4AF37] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h3 className="font-serif text-base font-semibold text-[#D4AF37] tracking-wide mb-4">
              Our Services
            </h3>
            <ul className="space-y-2.5 font-sans text-xs">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <a
                    href={getServiceWhatsAppUrl(service.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FFFFFF]/80 hover:text-[#D4AF37] transition-colors"
                  >
                    {service.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3">
            <h3 className="font-serif text-base font-semibold text-[#D4AF37] tracking-wide mb-4">
              Salon Information
            </h3>
            <ul className="space-y-3.5 font-sans text-xs text-[#FFFFFF]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{BUSINESS_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a
                  href={CALL_LINK}
                  className="hover:text-[#D4AF37] transition-colors tabular-nums"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a
                  href={getGeneralWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#D4AF37] transition-colors"
                >
                  WhatsApp: {BUSINESS_INFO.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a
                  href={BUSINESS_INFO.emailLink}
                  className="hover:text-[#D4AF37] transition-colors break-all"
                >
                  {BUSINESS_INFO.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#D4AF37]/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-sans text-[#FFFFFF]/65">
          <p>{BUSINESS_INFO.copyright}</p>
          <p>Gerugambakkam, Tamil Nadu · India</p>
        </div>
      </div>
    </footer>
  );
};
