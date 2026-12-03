import React from 'react';

interface FemiluxeLogoProps {
  compact?: boolean;
  className?: string;
}

export const OFFICIAL_LOGO_SRC = '/assets/aistudio/Artboard-4_40d32184.png';

export const FemiluxeLogo: React.FC<FemiluxeLogoProps> = ({
  compact = false,
  className = '',
}) => {
  return (
    <span className={`inline-flex items-center select-none shrink-0 ${className}`}>
      <img
        src={OFFICIAL_LOGO_SRC}
        alt="FEMILUXE Professional Beauty Parlour"
        width={1858}
        height={719}
        decoding="async"
        className={`w-auto object-contain block ${
          compact ? 'h-8 sm:h-10 lg:h-11' : 'h-12 sm:h-14'
        }`}
      />
    </span>
  );
};
