import React from 'react';

interface WordIllustrationProps {
  iconKey: string;
  size?: number;
  className?: string;
}

export const WordIllustration: React.FC<WordIllustrationProps> = ({
  iconKey,
  size = 64,
  className = '',
}) => {
  const renderArt = () => {
    switch (iconKey) {
      case 'apple':
        return (
          <g>
            <path d="M32 18c-8-2-16 4-16 14 0 11 7 20 16 20s16-9 16-20c0-10-8-16-16-14z" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
            <path d="M32 16c0-5 3-8 6-9" stroke="#78350f" strokeWidth="3" strokeLinecap="round" fill="none" />
            <ellipse cx="39" cy="14" rx="6" ry="3.5" transform="rotate(-20 39 14)" fill="#22c55e" stroke="#166534" strokeWidth="2" />
            <circle cx="24" cy="27" r="3" fill="#fecaca" />
          </g>
        );
      case 'cake':
        return (
          <g>
            <rect x="12" y="28" width="40" height="22" rx="4" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
            <path d="M12 31c5 5 10 0 14 4s9-4 14 0 8 4 12-4v-5H12v5z" fill="#fbcfe8" stroke="#be185d" strokeWidth="2" />
            <rect x="30" y="13" width="4" height="13" rx="1.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" />
            <path d="M32 6c3 3 3 6 0 7-3-1-3-4 0-7z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
          </g>
        );
      case 'milk':
        return (
          <g>
            <path d="M22 18h20l4 8v26H18V26l4-8z" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="24" y="10" width="16" height="8" rx="2" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
            <rect x="18" y="32" width="28" height="12" fill="#bae6fd" />
          </g>
        );
      case 'bread':
        return (
          <g>
            <path d="M12 32c0-10 9-16 20-16s20 6 20 16v14a4 4 0 01-4 4H16a4 4 0 01-4-4V32z" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
            <path d="M20 26l6 4M31 24l6 4M41 26l4 3" stroke="#fef3c7" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'red':
      case 'blue':
      case 'green':
      case 'yellow': {
        const hex =
          iconKey === 'red'
            ? '#ef4444'
            : iconKey === 'blue'
            ? '#0ea5e9'
            : iconKey === 'green'
            ? '#22c55e'
            : '#eab308';
        return (
          <g>
            <rect x="12" y="12" width="40" height="40" rx="10" fill={hex} stroke="#1e293b" strokeWidth="2.5" />
            <rect x="18" y="18" width="12" height="8" rx="4" fill="#ffffff" fillOpacity="0.45" />
          </g>
        );
      }
      case 'one':
      case 'two':
      case 'three': {
        const label = iconKey === 'one' ? '1' : iconKey === 'two' ? '2' : '3';
        return (
          <g>
            <rect x="12" y="12" width="40" height="40" rx="10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
            <text x="32" y="42" textAnchor="middle" fontSize="28" fontWeight="800" fill="#0c4a6e" fontFamily="Outfit, sans-serif">
              {label}
            </text>
          </g>
        );
      }
      case 'ship':
      case 'boat':
        return (
          <g>
            <path d="M10 38h44l-6 12H16l-6-12z" fill="#b45309" stroke="#78350f" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="30" y="12" width="4" height="26" fill="#78350f" />
            <path d="M34 14l16 18H34V14z" fill={iconKey === 'ship' ? '#38bdf8' : '#fef3c7'} stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
            <path d="M8 52c6-3 12 3 18 0s12 3 18 0 12 3 14 0" stroke="#0284c7" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'sheep':
        return (
          <g>
            <circle cx="24" cy="30" r="10" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
            <circle cx="36" cy="28" r="11" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
            <circle cx="44" cy="34" r="9" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
            <ellipse cx="22" cy="34" rx="7" ry="8" fill="#1e293b" />
            <circle cx="20" cy="32" r="1.5" fill="#ffffff" />
            <rect x="24" y="42" width="4" height="10" fill="#1e293b" />
            <rect x="40" y="42" width="4" height="10" fill="#1e293b" />
          </g>
        );
      case 'fish':
        return (
          <g>
            <ellipse cx="34" cy="32" rx="16" ry="11" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.5" />
            <path d="M18 32l-10-9v18l10-9z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="42" cy="29" r="2.5" fill="#ffffff" />
            <circle cx="43" cy="29" r="1.2" fill="#0f172a" />
          </g>
        );
      case 'cat':
        return (
          <g>
            <path d="M18 24l4-12 8 8h4l8-8 4 12v18c0 6-6 10-14 10s-14-4-14-10V24z" fill="#fb923c" stroke="#9a3412" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="26" cy="31" r="2.5" fill="#0f172a" />
            <circle cx="38" cy="31" r="2.5" fill="#0f172a" />
            <polygon points="32,35 29,39 35,39" fill="#f43f5e" />
          </g>
        );
      case 'dog':
      case 'fox':
        return (
          <g>
            <ellipse cx="32" cy="34" rx="15" ry="14" fill={iconKey === 'fox' ? '#ea580c' : '#b45309'} stroke="#451a03" strokeWidth="2.5" />
            <polygon points="18,24 14,10 26,18" fill={iconKey === 'fox' ? '#ea580c' : '#78350f'} stroke="#451a03" strokeWidth="2" />
            <polygon points="46,24 50,10 38,18" fill={iconKey === 'fox' ? '#ea580c' : '#78350f'} stroke="#451a03" strokeWidth="2" />
            <circle cx="26" cy="32" r="2.5" fill="#0f172a" />
            <circle cx="38" cy="32" r="2.5" fill="#0f172a" />
            <circle cx="32" cy="39" r="3" fill="#0f172a" />
          </g>
        );
      case 'sun':
        return (
          <g>
            <circle cx="32" cy="32" r="14" fill="#facc15" stroke="#ca8a04" strokeWidth="2.5" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="32"
                y1="10"
                x2="32"
                y2="15"
                stroke="#eab308"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${deg} 32 32)`}
              />
            ))}
          </g>
        );
      case 'tree':
        return (
          <g>
            <rect x="27" y="36" width="10" height="18" rx="2" fill="#92400e" stroke="#451a03" strokeWidth="2" />
            <circle cx="32" cy="24" r="15" fill="#22c55e" stroke="#166534" strokeWidth="2.5" />
            <circle cx="22" cy="28" r="10" fill="#4ade80" stroke="#166534" strokeWidth="2" />
            <circle cx="42" cy="28" r="10" fill="#4ade80" stroke="#166534" strokeWidth="2" />
          </g>
        );
      case 'lamp':
        return (
          <g>
            <rect x="22" y="18" width="20" height="24" rx="4" fill="#fef08a" stroke="#b45309" strokeWidth="2.5" />
            <path d="M20 18h24l-4-6H24l-4 6z" fill="#b45309" />
            <rect x="20" y="42" width="24" height="6" rx="2" fill="#78350f" />
            <circle cx="32" cy="30" r="5" fill="#f59e0b" />
          </g>
        );
      case 'bridge':
        return (
          <g>
            <path d="M8 38c8-12 40-12 48 0" stroke="#b45309" strokeWidth="6" fill="none" strokeLinecap="round" />
            <rect x="14" y="38" width="6" height="14" fill="#92400e" />
            <rect x="44" y="38" width="6" height="14" fill="#92400e" />
            <path d="M6 52h52" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'key':
        return (
          <g>
            <circle cx="22" cy="32" r="10" fill="#fbbf24" stroke="#92400e" strokeWidth="2.5" />
            <circle cx="22" cy="32" r="4" fill="#ffffff" />
            <rect x="32" y="29" width="22" height="6" rx="2" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
            <rect x="44" y="35" width="4" height="7" fill="#fbbf24" stroke="#92400e" strokeWidth="1.5" />
            <rect x="50" y="35" width="4" height="5" fill="#fbbf24" stroke="#92400e" strokeWidth="1.5" />
          </g>
        );
      case 'bed':
        return (
          <g>
            <rect x="10" y="30" width="44" height="16" rx="3" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" />
            <rect x="10" y="20" width="6" height="30" rx="2" fill="#92400e" />
            <rect x="48" y="26" width="6" height="24" rx="2" fill="#92400e" />
            <rect x="16" y="25" width="12" height="6" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          </g>
        );
      case 'on':
      case 'in':
      case 'under':
        return (
          <g>
            <rect x="18" y="28" width="28" height="18" rx="3" fill="#d49553" stroke="#78350f" strokeWidth="2.5" />
            {iconKey === 'on' && <circle cx="32" cy="20" r="7" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />}
            {iconKey === 'in' && <circle cx="32" cy="36" r="6" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2" />}
            {iconKey === 'under' && <circle cx="32" cy="52" r="6" fill="#22c55e" stroke="#166534" strokeWidth="2" />}
          </g>
        );
      default:
        return (
          <g>
            <rect x="12" y="14" width="40" height="36" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
            <path d="M22 32l7 7 13-15" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      {renderArt()}
    </svg>
  );
};
