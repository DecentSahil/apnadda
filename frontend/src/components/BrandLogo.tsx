import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  light?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showTagline = true,
  light = false,
  className = '',
}) => {
  const iconDimensions = size === 'sm' ? 28 : size === 'lg' ? 42 : 34;
  const fontSize = size === 'sm' ? '1.18rem' : size === 'lg' ? '1.65rem' : '1.38rem';
  const taglineSize = size === 'sm' ? '0.58rem' : '0.63rem';

  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size === 'sm' ? '0.45rem' : '0.6rem',
        textDecoration: 'none',
        userSelect: 'none',
      }}
    >
      <svg
        width={iconDimensions}
        height={iconDimensions}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0, transition: 'transform 0.2s ease' }}
      >
        <defs>
          <linearGradient id="ll-bg" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <linearGradient id="ll-arrow" x1="20" y1="30" x2="34" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        <rect width="44" height="44" rx="11" fill="url(#ll-bg)" />
        <rect x="0.5" y="0.5" width="43" height="43" rx="10.5" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />

        <path
          d="M13.5 13V29C13.5 30.65 14.85 32 16.5 32H27"
          stroke="#ffffff"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle cx="13.5" cy="11.2" r="2.2" fill="#34d399" />

        <path
          d="M21 26L32.5 13.5M32.5 13.5H24.5M32.5 13.5V21.5"
          stroke="url(#ll-arrow)"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'baseline',
            fontSize,
            fontFamily: 'Outfit, Plus Jakarta Sans, sans-serif',
            letterSpacing: '-0.025em',
            fontWeight: 800,
          }}
        >
          <span style={{ color: light ? '#ffffff' : 'var(--text-main)' }}>
            loca
          </span>

          <span
            style={{
              color: 'var(--accent-amber)',
              fontWeight: 900,
              fontSize: '1.08em',
              margin: '0 0.5px',
              textShadow: light ? '0 1px 2px rgba(0,0,0,0.2)' : 'none',
            }}
          >
            L
          </span>

          <span style={{ color: light ? '#6ee7b7' : 'var(--primary)' }}>
            ift
          </span>
        </div>

        {showTagline && (
          <span
            style={{
              display: 'block',
              fontSize: taglineSize,
              fontWeight: 700,
              letterSpacing: '0.07em',
              color: light ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)',
              marginTop: '2px',
              textTransform: 'uppercase',
            }}
          >
            LOCAL SHOPS • PRICE COMPARE
          </span>
        )}
      </div>
    </div>
  );
};

