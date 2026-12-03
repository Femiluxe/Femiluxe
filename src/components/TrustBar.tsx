import React from 'react';
import { Award, Sparkles, ShieldCheck, HeartHandshake } from 'lucide-react';

const TRUST_FEATURES = [
  {
    icon: Award,
    title: 'Expert Stylists',
    subtitle: 'Trained beauty & bridal specialists',
  },
  {
    icon: Sparkles,
    title: 'Premium Products',
    subtitle: 'Curated salon-grade formulations',
  },
  {
    icon: ShieldCheck,
    title: 'Hygiene First',
    subtitle: 'Sanitized tools & spotless suites',
  },
  {
    icon: HeartHandshake,
    title: 'Personalized Care',
    subtitle: 'Tailored to your skin, hair & style',
  },
];

export const TrustBar: React.FC = () => {
  return (
    <section
      aria-label="Salon Quality Commitments"
      className="bg-[#080808] border-b border-[#D4AF37]/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-7 lg:py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-0 lg:divide-x lg:divide-[#D4AF37]/20">
          {TRUST_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex items-center gap-2.5 sm:gap-4 lg:px-6 first:lg:pl-0 last:lg:pr-0 border border-[#D4AF37]/20 sm:border-0 p-2.5 sm:p-0"
              >
                <div className="w-8 h-8 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center border border-[#D4AF37]/40 bg-[#080808]">
                  <Icon
                    className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37]"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="font-serif text-xs sm:text-base font-semibold text-[#FFFFFF] tracking-wide leading-snug">
                    {feature.title}
                  </h2>
                  <p className="hidden sm:block font-sans text-xs text-[#FFFFFF]/70 mt-0.5 leading-relaxed">
                    {feature.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
