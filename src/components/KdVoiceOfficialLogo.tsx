import React from 'react';

interface KdVoiceOfficialLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  showText?: boolean;
  layout?: 'vertical' | 'horizontal';
  className?: string;
  glow?: boolean;
  theme?: 'dark' | 'light' | 'auto';
  subtitle?: string;
}

export const KdVoiceOfficialLogo: React.FC<KdVoiceOfficialLogoProps> = ({
  size = 'md',
  showText = true,
  layout = 'horizontal',
  className = '',
  glow = true,
  theme = 'auto',
  subtitle,
}) => {
  const sizeMap = {
    xs: { emblemW: 'w-7 h-7', text: 'text-xs', sub: 'text-[10px]' },
    sm: { emblemW: 'w-8 h-8 sm:w-9 sm:h-9', text: 'text-sm sm:text-base', sub: 'text-[11px]' },
    md: { emblemW: 'w-10 h-10', text: 'text-base sm:text-lg', sub: 'text-xs' },
    lg: { emblemW: 'w-14 h-14', text: 'text-xl sm:text-2xl', sub: 'text-sm' },
    xl: { emblemW: 'w-20 h-20', text: 'text-2xl sm:text-3xl', sub: 'text-base' },
    hero: { emblemW: 'w-28 h-28 sm:w-32 sm:h-32', text: 'text-3xl sm:text-4xl', sub: 'text-sm sm:text-base' },
  };

  const { emblemW, text, sub } = sizeMap[size];

  const primaryTextClass =
    theme === 'light'
      ? 'text-[#0B132B]'
      : theme === 'dark'
      ? 'text-white'
      : 'text-[#0B132B] dark:text-white';

  const goldTextClass =
    theme === 'light'
      ? 'text-[#B45309]'
      : theme === 'dark'
      ? 'text-[#FFD100]'
      : 'text-[#B45309] dark:text-[#FFD100]';

  const emblemSvg = (
    <div
      className={`relative ${emblemW} flex-shrink-0 flex items-center justify-center ${
        glow ? 'drop-shadow-[0_2px_10px_rgba(255,209,0,0.28)]' : ''
      }`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="zsNavyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0B132B" />
            <stop offset="100%" stopColor="#1B2A4A" />
          </linearGradient>
          <linearGradient id="zsGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD100" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="108" height="108" rx="28" fill="url(#zsNavyGrad)" stroke="url(#zsGoldGrad)" strokeWidth="4" />
        {/* Kurdistan Flag accent bars */}
        <rect x="20" y="20" width="24" height="4" rx="2" fill="#ED2024" />
        <rect x="48" y="20" width="24" height="4" rx="2" fill="#FFFFFF" />
        <rect x="76" y="20" width="24" height="4" rx="2" fill="#009739" />
        {/* Stylized Z / Soundwave Emblem */}
        <path
          d="M34 42 H86 L36 82 H86"
          stroke="url(#zsGoldGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="60" cy="62" r="7" fill="#ED2024" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
    </div>
  );

  return (
    <div
      className={`inline-flex items-center select-none ${
        layout === 'vertical' ? 'flex-col text-center gap-2' : 'gap-2.5'
      } ${className}`}
    >
      {emblemSvg}

      {showText && (
        <div className={`flex flex-col leading-tight ${layout === 'vertical' ? 'items-center' : ''}`}>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className={`font-black tracking-tight ${text} ${primaryTextClass}`}>
              ZIMAN SAZ
            </span>
            <span className="text-slate-400 dark:text-slate-500 font-light">—</span>
            <span className={`font-black ${text} ${goldTextClass}`} dir="rtl">
              زمان ساز
            </span>
          </div>
          {subtitle && (
            <span className={`font-medium ${sub} text-slate-600 dark:text-slate-400`}>
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
