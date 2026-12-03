import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { CALL_LINK, getGeneralWhatsAppUrl } from '../config/salonData';

export const FloatingActions: React.FC = () => {
  return (
    <div
      aria-label="Quick Contact Actions"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2.5"
    >
      <a
        href={CALL_LINK}
        aria-label="Call FEMILUXE Now"
        title="Call +91 80560 86842"
        className="w-12 h-12 sm:w-12 sm:h-12 flex items-center justify-center bg-[#080808] border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors duration-200 shadow-lg"
      >
        <Phone className="w-5 h-5" />
      </a>
      <a
        href={getGeneralWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with FEMILUXE on WhatsApp"
        title="WhatsApp +91 80560 86842"
        className="w-12 h-12 sm:w-13 sm:h-13 flex items-center justify-center gold-gradient-bg text-[#080808] border border-[#D4AF37] transition-transform duration-200 hover:scale-105 shadow-lg"
      >
        <MessageCircle className="w-5 h-5" />
      </a>
    </div>
  );
};
