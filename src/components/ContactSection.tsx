import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  Instagram,
  Navigation,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  CALL_LINK,
  INSTAGRAM_URL,
  GOOGLE_MAPS_DIRECTIONS_URL,
  getGeneralWhatsAppUrl,
  isInstagramConfigured,
} from '../config/salonData';

export const ContactSection: React.FC = () => {
  const [instagramNotice, setInstagramNotice] = useState(false);

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as
    | string
    | undefined;

  const hasMapsKey = Boolean(mapsApiKey && mapsApiKey.trim().length > 0);
  const mapsEmbedUrl = hasMapsKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(
        mapsApiKey!.trim()
      )}&q=${encodeURIComponent(
        BUSINESS_INFO.address
      )}&zoom=16&solution_id=gmp_mcp_codeassist_v1_aistudio`
    : '';

  const instagramReady = isInstagramConfigured();

  const handleInstagramClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!instagramReady) {
      e.preventDefault();
      setInstagramNotice(true);
    }
  };

  return (
    <section
      id="contact"
      className="bg-[#080808] py-20 lg:py-28 border-b border-[#D4AF37]/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="font-sans text-xs font-semibold tracking-[0.25em] uppercase text-[#D4AF37] mb-3">
            Visit Our Studio
          </p>
          <h2
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#FFFFFF] leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Contact Us &amp; Location
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#FFFFFF]/75 mt-3 leading-relaxed">
            Reach out by phone, WhatsApp, or email to plan your beauty visit at{' '}
            {BUSINESS_INFO.fullName}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left: Official Contact Details & Social Media */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="border border-[#D4AF37]/30 p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#FFFFFF]">
                  {BUSINESS_INFO.fullName}
                </h3>
                <p className="font-sans text-xs tracking-[0.16em] uppercase text-[#D4AF37] mt-1">
                  {BUSINESS_INFO.category}
                </p>
              </div>

              <div className="space-y-5 pt-2 border-t border-[#D4AF37]/20 text-sm font-sans">
                {/* Address */}
                <div className="flex items-start gap-3.5">
                  <MapPin
                    className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF37] mb-1">
                      Studio Address
                    </span>
                    <p className="text-[#FFFFFF]/85 leading-relaxed">
                      {BUSINESS_INFO.address}
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-3.5">
                  <Phone
                    className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF37] mb-1">
                      Phone Number
                    </span>
                    <a
                      href={CALL_LINK}
                      className="text-[#FFFFFF] hover:text-[#D4AF37] transition-colors font-medium tabular-nums"
                    >
                      {BUSINESS_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="flex items-start gap-3.5">
                  <MessageCircle
                    className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF37] mb-1">
                      WhatsApp
                    </span>
                    <a
                      href={getGeneralWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FFFFFF] hover:text-[#D4AF37] transition-colors font-medium tabular-nums"
                    >
                      {BUSINESS_INFO.whatsappDisplay}
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3.5">
                  <Mail
                    className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF37] mb-1">
                      Email Address
                    </span>
                    <a
                      href={BUSINESS_INFO.emailLink}
                      className="text-[#FFFFFF] hover:text-[#D4AF37] transition-colors break-all"
                    >
                      {BUSINESS_INFO.email}
                    </a>
                  </div>
                </div>

                {/* Business Hours (Editable Placeholder) */}
                <div className="flex items-start gap-3.5">
                  <Clock
                    className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="w-full">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF37] mb-1">
                      Business Hours
                    </span>
                    <ul className="space-y-1 text-xs text-[#FFFFFF]/80">
                      {BUSINESS_INFO.businessHours.map((item) => (
                        <li
                          key={item.days}
                          className="flex items-center justify-between gap-3"
                        >
                          <span>{item.days}</span>
                          <span className="tabular-nums text-[#FFFFFF]">
                            {item.hours}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#D4AF37]/20 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={CALL_LINK}
                  className="min-h-[46px] gold-gradient-bg px-4 py-3 inline-flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.1em] uppercase text-[#080808] whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>Call Now</span>
                </a>
                <a
                  href={getGeneralWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] border border-[#D4AF37] px-4 py-3 inline-flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.1em] uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </div>

            {/* Instagram & Social Media Card */}
            <div className="border border-[#D4AF37]/30 p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-[#D4AF37]">
                    Social Presence
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#FFFFFF] mt-1">
                    Connect With FEMILUXE
                  </h3>
                </div>
                <div className="w-11 h-11 shrink-0 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                  <Instagram className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>

              <p className="font-sans text-xs text-[#FFFFFF]/75 leading-relaxed">
                Stay updated with bridal looks, hair transformations, and studio
                highlights on our official Instagram profile.
              </p>

              <a
                href={instagramReady ? INSTAGRAM_URL : '#contact'}
                target={instagramReady ? '_blank' : undefined}
                rel={instagramReady ? 'noopener noreferrer' : undefined}
                onClick={handleInstagramClick}
                className="min-h-[44px] px-5 py-2.5 border border-[#D4AF37] inline-flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors whitespace-nowrap"
              >
                <Instagram className="w-4 h-4 shrink-0" />
                <span>Follow Us on Instagram</span>
              </a>

              {instagramNotice && !instagramReady && (
                <p
                  role="status"
                  className="font-sans text-xs text-[#D4AF37] border-t border-[#D4AF37]/20 pt-3"
                >
                  Official Instagram link pending — update{' '}
                  <code className="text-[#FFFFFF]">INSTAGRAM_URL</code> in{' '}
                  <code className="text-[#FFFFFF]">src/config/salonData.ts</code>{' '}
                  when ready.
                </p>
              )}
            </div>
          </div>

          {/* Right: Responsive Google Maps Embed & Get Directions */}
          <div className="lg:col-span-7 flex flex-col border border-[#D4AF37]/30 bg-[#080808]">
            <div className="flex-1 min-h-[380px] lg:min-h-[480px] w-full bg-[#080808] relative">
              {hasMapsKey ? (
                <iframe
                  title="FEMILUXE Professional Beauty Parlour Google Map"
                  src={mapsEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: '380px' }}
                  referrerPolicy="strict-origin-when-cross-origin"
                  loading="lazy"
                  allowFullScreen
                  className="w-full h-full min-h-[380px] lg:min-h-[480px]"
                />
              ) : (
                <div className="w-full h-full min-h-[380px] flex flex-col items-center justify-center p-8 text-center">
                  <MapPin className="w-10 h-10 text-[#D4AF37] mb-4" />
                  <h3 className="font-serif text-2xl font-semibold text-[#FFFFFF] mb-2">
                    {BUSINESS_INFO.fullName}
                  </h3>
                  <p className="font-sans text-sm text-[#FFFFFF]/80 max-w-md leading-relaxed mb-6">
                    {BUSINESS_INFO.address}
                  </p>
                  <a
                    href={GOOGLE_MAPS_DIRECTIONS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gold-gradient-bg min-h-[44px] px-6 py-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#080808]"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>Open in Google Maps</span>
                  </a>
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6 border-t border-[#D4AF37]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs font-sans text-[#FFFFFF]/80">
                <span className="font-semibold text-[#D4AF37] uppercase tracking-wider block mb-0.5">
                  Exact Location
                </span>
                <span>Gerugambakkam Main Road, Near EuroKids International School</span>
              </div>
              <a
                href={GOOGLE_MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-gradient-bg min-h-[44px] px-6 py-3 inline-flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#080808] whitespace-nowrap shrink-0"
              >
                <Navigation className="w-4 h-4 shrink-0" />
                <span>Get Directions</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
