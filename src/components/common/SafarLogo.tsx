import React from 'react';

interface SafarLogoProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  tagline?: string;
  compact?: boolean;
}

/**
 * Custom SAFAR railway-inspired horizon emblem and wordmark.
 */
export const SafarLogo: React.FC<SafarLogoProps> = ({
  variant = 'dark',
  showTagline = false,
  tagline = 'Train travel, made simple.',
  compact = false,
}) => {
  const isLight = variant === 'light';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 34 : 38}
        height={compact ? 34 : 38}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="11"
          fill={isLight ? '#FFFFFF' : '#152A3A'}
        />
        {/* Converging parallel rail perspective lines */}
        <path
          d="M11 28.5L18.5 13.5"
          stroke={isLight ? '#152A3A' : '#FAF9F6'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M29 28.5L21.5 13.5"
          stroke={isLight ? '#152A3A' : '#FAF9F6'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Sleeper ties */}
        <path
          d="M13 24.5H27"
          stroke="#E97845"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M15.6 19.5H24.4"
          stroke={isLight ? '#152A3A' : '#FAF9F6'}
          strokeOpacity="0.45"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Forward signal beacon */}
        <circle cx="20" cy="11" r="2.7" fill="#E97845" />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-[0.14em] ${
            compact ? 'text-[18px]' : 'text-[20px]'
          } ${isLight ? 'text-white' : 'text-safar-navy'}`}
        >
          SAFAR
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium tracking-normal mt-0.5 ${
              isLight ? 'text-white/75' : 'text-safar-muted'
            }`}
          >
            {tagline}
          </span>
        )}
      </div>
    </div>
  );
};
