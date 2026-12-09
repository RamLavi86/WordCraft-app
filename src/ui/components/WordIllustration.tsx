import React from 'react';

interface WordIllustrationProps {
  iconKey: string;
  size?: number;
  className?: string;
}

const COLOR_HEX: Record<string, string> = {
  red: '#ef4444',
  blue: '#0ea5e9',
  green: '#22c55e',
  yellow: '#eab308',
  pink: '#f472b6',
  purple: '#a855f7',
  orange_color: '#f97316',
  white: '#f8fafc',
  black: '#1e293b',
  brown: '#92400e',
  grey: '#94a3b8',
  gold: '#facc15',
  silver: '#cbd5e1',
};

const NUMBER_MAP: Record<string, string> = {
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  twenty: '20',
  hundred: '100',
};

const CONCEPT_BADGE: Record<string, { bg: string; stroke: string; label: string; sub?: string }> = {
  what: { bg: '#e0f2fe', stroke: '#0284c7', label: 'מה?', sub: '?' },
  where: { bg: '#dcfce7', stroke: '#16a34a', label: 'איפה?', sub: '📍' },
  who: { bg: '#fef3c7', stroke: '#d97706', label: 'מי?', sub: '👤' },
  when: { bg: '#f3e8ff', stroke: '#9333ea', label: 'מתי?', sub: '🕒' },
  why: { bg: '#ffe4e6', stroke: '#e11d48', label: 'למה?', sub: '💭' },
  today: { bg: '#fef9c3', stroke: '#ca8a04', label: 'היום', sub: '☀️' },
  tomorrow: { bg: '#e0e7ff', stroke: '#4f46e5', label: 'מחר', sub: '➜' },
  always: { bg: '#dcfce7', stroke: '#15803d', label: 'תמיד', sub: '100%' },
  never: { bg: '#fee2e2', stroke: '#b91c1c', label: 'אף פעם', sub: '0%' },
  before: { bg: '#e0f2fe', stroke: '#0369a1', label: 'לפני', sub: '◀' },
  after: { bg: '#e0f2fe', stroke: '#0369a1', label: 'אחרי', sub: '▶' },
  have: { bg: '#fef3c7', stroke: '#b45309', label: 'יש לי', sub: '✓' },
  want: { bg: '#fce7f3', stroke: '#be185d', label: 'רוצה', sub: '★' },
  give: { bg: '#dcfce7', stroke: '#15803d', label: 'לתת', sub: '🎁' },
  take: { bg: '#ffedd5', stroke: '#c2410c', label: 'לקחת', sub: '✋' },
  wait: { bg: '#f1f5f9', stroke: '#475569', label: 'לחכות', sub: '⏳' },
  stay: { bg: '#e0f2fe', stroke: '#0284c7', label: 'להישאר', sub: '📍' },
  help: { bg: '#dcfce7', stroke: '#16a34a', label: 'לעזור', sub: '🤝' },
  same: { bg: '#e0e7ff', stroke: '#4338ca', label: 'זהה', sub: '=' },
  name: { bg: '#fef3c7', stroke: '#b45309', label: 'שם', sub: '🏷️' },
  brave: { bg: '#fef3c7', stroke: '#d97706', label: 'אמיץ', sub: '🦁' },
  kind: { bg: '#fce7f3', stroke: '#db2777', label: 'נחמד', sub: '💛' },
  wise: { bg: '#e0e7ff', stroke: '#4338ca', label: 'חכם', sub: '🦉' },
  fun: { bg: '#fef9c3', stroke: '#ca8a04', label: 'כיף', sub: '🎉' },
  sight: { bg: '#e0f2fe', stroke: '#0284c7', label: 'ה־', sub: '✦' },
  can: { bg: '#dcfce7', stroke: '#16a34a', label: 'יכול', sub: '✓' },
};

export const WordIllustration: React.FC<WordIllustrationProps> = ({
  iconKey,
  size = 64,
  className = '',
}) => {
  const renderArt = () => {
    if (COLOR_HEX[iconKey]) {
      return (
        <g>
          <rect x="10" y="10" width="44" height="44" rx="12" fill={COLOR_HEX[iconKey]} stroke="#1e293b" strokeWidth="2.5" />
          <rect x="17" y="17" width="14" height="8" rx="4" fill="#ffffff" fillOpacity="0.45" />
        </g>
      );
    }

    if (NUMBER_MAP[iconKey]) {
      const txt = NUMBER_MAP[iconKey];
      return (
        <g>
          <rect x="10" y="10" width="44" height="44" rx="12" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
          <text
            x="32"
            y={txt.length >= 3 ? '39' : '42'}
            textAnchor="middle"
            fontSize={txt.length >= 3 ? '18' : txt.length === 2 ? '23' : '28'}
            fontWeight="800"
            fill="#0c4a6e"
            fontFamily="Outfit, sans-serif"
          >
            {txt}
          </text>
        </g>
      );
    }

    if (CONCEPT_BADGE[iconKey]) {
      const b = CONCEPT_BADGE[iconKey];
      return (
        <g>
          <rect x="8" y="12" width="48" height="40" rx="12" fill={b.bg} stroke={b.stroke} strokeWidth="2.5" />
          <text
            x="32"
            y={b.sub ? '31' : '38'}
            textAnchor="middle"
            fontSize={b.label.length > 5 ? '13' : '16'}
            fontWeight="800"
            fill="#0f172a"
            fontFamily="Heebo, Outfit, sans-serif"
          >
            {b.label}
          </text>
          {b.sub && (
            <text
              x="32"
              y="45"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={b.stroke}
              fontFamily="Outfit, sans-serif"
            >
              {b.sub}
            </text>
          )}
        </g>
      );
    }

    switch (iconKey) {
      // === FOOD & DRINK ===
      case 'apple':
        return (
          <g>
            <path d="M32 18c-8-2-16 4-16 14 0 11 7 20 16 20s16-9 16-20c0-10-8-16-16-14z" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
            <path d="M32 16c0-5 3-8 6-9" stroke="#78350f" strokeWidth="3" strokeLinecap="round" fill="none" />
            <ellipse cx="39" cy="14" rx="6" ry="3.5" transform="rotate(-20 39 14)" fill="#22c55e" stroke="#166534" strokeWidth="2" />
            <circle cx="24" cy="27" r="3" fill="#fecaca" />
          </g>
        );
      case 'orange':
        return (
          <g>
            <circle cx="32" cy="34" r="18" fill="#f97316" stroke="#c2410c" strokeWidth="2.5" />
            <ellipse cx="36" cy="14" rx="6" ry="3" transform="rotate(-25 36 14)" fill="#22c55e" stroke="#166534" strokeWidth="1.8" />
            <circle cx="25" cy="28" r="2.5" fill="#fed7aa" />
          </g>
        );
      case 'banana':
        return (
          <g>
            <path d="M14 42c12 8 30 2 37-20 2 14-7 28-23 30-7 1-12-3-14-10z" fill="#facc15" stroke="#a16207" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M49 20l3-4" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'pear':
        return (
          <g>
            <path d="M32 16c5 0 7 6 8 11 3 5 7 9 7 15 0 7-6 12-15 12s-15-5-15-12c0-6 4-10 7-15 1-5 3-11 8-11z" fill="#84cc16" stroke="#3f6212" strokeWidth="2.5" />
            <path d="M32 16v-6" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'grape':
        return (
          <g>
            <path d="M32 14v-5" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
            <circle cx="25" cy="23" r="6" fill="#9333ea" stroke="#581c87" strokeWidth="2" />
            <circle cx="39" cy="23" r="6" fill="#9333ea" stroke="#581c87" strokeWidth="2" />
            <circle cx="32" cy="30" r="6" fill="#a855f7" stroke="#581c87" strokeWidth="2" />
            <circle cx="25" cy="37" r="6" fill="#a855f7" stroke="#581c87" strokeWidth="2" />
            <circle cx="39" cy="37" r="6" fill="#9333ea" stroke="#581c87" strokeWidth="2" />
            <circle cx="32" cy="46" r="6" fill="#7e22ce" stroke="#581c87" strokeWidth="2" />
          </g>
        );
      case 'lemon':
        return (
          <g>
            <ellipse cx="32" cy="33" rx="20" ry="13" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
            <circle cx="25" cy="29" r="2.2" fill="#fef9c3" />
          </g>
        );
      case 'peach':
        return (
          <g>
            <circle cx="32" cy="34" r="17" fill="#fb923c" stroke="#c2410c" strokeWidth="2.5" />
            <path d="M32 17c-2 8-2 16 0 28" stroke="#ea580c" strokeWidth="2" fill="none" />
            <ellipse cx="37" cy="14" rx="6" ry="3" fill="#22c55e" stroke="#166534" strokeWidth="1.5" />
          </g>
        );
      case 'melon':
        return (
          <g>
            <path d="M11 32a21 21 0 0042 0H11z" fill="#ef4444" stroke="#15803d" strokeWidth="4" strokeLinejoin="round" />
            <circle cx="25" cy="38" r="1.8" fill="#0f172a" />
            <circle cx="33" cy="42" r="1.8" fill="#0f172a" />
            <circle cx="40" cy="38" r="1.8" fill="#0f172a" />
          </g>
        );
      case 'carrot':
        return (
          <g>
            <path d="M22 14l10 6 10-6" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <polygon points="22,20 42,20 32,54" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'tomato':
        return (
          <g>
            <circle cx="32" cy="34" r="17" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
            <polygon points="32,12 35,19 42,17 36,22 39,28 32,24 25,28 28,22 22,17 29,19" fill="#22c55e" stroke="#166534" strokeWidth="1.2" />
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
      case 'egg':
        return (
          <g>
            <path d="M32 11c10 0 16 14 16 25a16 16 0 01-32 0c0-11 6-25 16-25z" fill="#fef3c7" stroke="#b45309" strokeWidth="2.5" />
          </g>
        );
      case 'cheese':
        return (
          <g>
            <polygon points="10,44 54,44 54,24 14,18" fill="#facc15" stroke="#a16207" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="25" cy="34" r="4" fill="#ca8a04" />
            <circle cx="40" cy="36" r="3" fill="#ca8a04" />
            <circle cx="46" cy="28" r="2.5" fill="#ca8a04" />
          </g>
        );
      case 'pizza':
        return (
          <g>
            <polygon points="12,16 52,16 32,54" fill="#fde047" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="10" y="12" width="44" height="7" rx="3.5" fill="#d97706" stroke="#78350f" strokeWidth="2" />
            <circle cx="28" cy="28" r="3.5" fill="#ef4444" />
            <circle cx="38" cy="26" r="3" fill="#ef4444" />
            <circle cx="32" cy="39" r="3" fill="#ef4444" />
          </g>
        );
      case 'chip':
      case 'cookie':
        return (
          <g>
            <circle cx="32" cy="32" r="19" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
            <circle cx="25" cy="24" r="3" fill="#451a03" />
            <circle cx="38" cy="23" r="2.8" fill="#451a03" />
            <circle cx="33" cy="34" r="3.2" fill="#451a03" />
            <circle cx="23" cy="38" r="2.6" fill="#451a03" />
            <circle cx="42" cy="37" r="3" fill="#451a03" />
          </g>
        );
      case 'icecream':
        return (
          <g>
            <polygon points="22,30 42,30 32,55" fill="#d97706" stroke="#78350f" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="27" cy="25" r="8" fill="#fbcfe8" stroke="#be185d" strokeWidth="2" />
            <circle cx="37" cy="25" r="8" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
            <circle cx="32" cy="18" r="8" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
          </g>
        );
      case 'juice':
        return (
          <g>
            <rect x="20" y="20" width="24" height="32" rx="3" fill="#fb923c" stroke="#9a3412" strokeWidth="2.5" />
            <path d="M36 20l4-10h7" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="32" cy="36" r="5" fill="#fde047" />
          </g>
        );
      case 'tea':
      case 'mug':
      case 'cup':
        return (
          <g>
            <rect x="16" y="24" width="26" height="24" rx="4" fill={iconKey === 'tea' ? '#22c55e' : iconKey === 'mug' ? '#0ea5e9' : '#f43f5e'} stroke="#1e293b" strokeWidth="2.5" />
            <path d="M42 29h5a5 5 0 010 10h-5" stroke="#1e293b" strokeWidth="2.5" fill="none" />
            <path d="M24 14c-2 3 2 5 0 8M33 14c-2 3 2 5 0 8" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'soup':
        return (
          <g>
            <path d="M12 30h40c0 13-9 20-20 20s-20-7-20-20z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
            <ellipse cx="32" cy="30" rx="20" ry="5" fill="#fb923c" stroke="#7f1d1d" strokeWidth="2" />
            <path d="M25 16c-2 3 2 5 0 8M36 16c-2 3 2 5 0 8" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'toast':
        return (
          <g>
            <path d="M14 26c0-7 6-11 18-11s18 4 18 11c0 4-2 6-3 7v15H17V33c-1-1-3-3-3-7z" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
            <rect x="24" y="27" width="16" height="12" rx="2" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
          </g>
        );
      case 'meat':
        return (
          <g>
            <ellipse cx="30" cy="34" rx="16" ry="12" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5" />
            <rect x="42" y="30" width="12" height="8" rx="3" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
          </g>
        );
      case 'cream':
        return (
          <g>
            <rect x="16" y="34" width="32" height="16" rx="4" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.5" />
            <path d="M16 34c3-11 10-18 16-18s13 7 16 18H16z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
          </g>
        );
      case 'candy':
      case 'sweet':
        return (
          <g>
            <polygon points="10,24 20,32 10,40" fill="#f472b6" stroke="#be185d" strokeWidth="2" />
            <polygon points="54,24 44,32 54,40" fill="#f472b6" stroke="#be185d" strokeWidth="2" />
            <ellipse cx="32" cy="32" rx="13" ry="10" fill="#ec4899" stroke="#9d174d" strokeWidth="2.5" />
            <path d="M25 27c4 4 10 4 14 0" stroke="#ffffff" strokeWidth="2" fill="none" />
          </g>
        );
      case 'plate':
        return (
          <g>
            <circle cx="32" cy="32" r="21" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="13" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          </g>
        );
      case 'spoon':
        return (
          <g>
            <ellipse cx="32" cy="20" rx="9" ry="11" fill="#cbd5e1" stroke="#334155" strokeWidth="2.5" />
            <rect x="29" y="30" width="6" height="24" rx="3" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
          </g>
        );
      case 'pan':
        return (
          <g>
            <circle cx="26" cy="34" r="15" fill="#334155" stroke="#0f172a" strokeWidth="2.5" />
            <rect x="40" y="31" width="16" height="6" rx="3" fill="#78350f" stroke="#451a03" strokeWidth="2" />
          </g>
        );
      case 'pot':
        return (
          <g>
            <rect x="16" y="24" width="32" height="26" rx="4" fill="#64748b" stroke="#1e293b" strokeWidth="2.5" />
            <rect x="14" y="18" width="36" height="6" rx="2" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
            <circle cx="32" cy="14" r="3.5" fill="#ef4444" />
          </g>
        );
      case 'jar':
        return (
          <g>
            <rect x="20" y="20" width="24" height="32" rx="5" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
            <rect x="22" y="12" width="20" height="7" rx="2" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          </g>
        );
      case 'bottle':
        return (
          <g>
            <rect x="26" y="11" width="12" height="10" rx="2" fill="#0ea5e9" stroke="#075985" strokeWidth="2" />
            <path d="M26 21l-5 8v23h22V29l-5-8H26z" fill="#7dd3fc" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );

      // === PEOPLE & FAMILY ===
      case 'mom':
        return (
          <g>
            <path d="M15 30c0-12 7-19 17-19s17 7 17 19v12c0 3-3 5-6 5H21c-3 0-6-2-6-5V30z" fill="#92400e" stroke="#451a03" strokeWidth="2" />
            <circle cx="32" cy="30" r="12" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
            <path d="M20 26c3-6 9-9 12-9s9 3 12 9c-4-2-8-3-12-3s-8 1-12 3z" fill="#92400e" />
            <circle cx="27.5" cy="30" r="1.8" fill="#0f172a" />
            <circle cx="36.5" cy="30" r="1.8" fill="#0f172a" />
            <path d="M27 35.5c2.5 3 7.5 3 10 0" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M18 54c1-7 6-10 14-10s13 3 14 10H18z" fill="#ec4899" stroke="#9d174d" strokeWidth="2" />
            <path d="M49 16c-1.5-2-4.5-1.5-5 1-.5-2.5-3.5-3-5-1-1.5 2 .5 5 5 7.5 4.5-2.5 6.5-5.5 5-7.5z" fill="#f43f5e" stroke="#be123c" strokeWidth="1.2" />
          </g>
        );
      case 'dad':
        return (
          <g>
            <path d="M20 25c0-8 5-13 12-13s12 5 12 13H20z" fill="#334155" stroke="#0f172a" strokeWidth="2" />
            <circle cx="32" cy="29" r="12" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
            <rect x="23" y="25" width="7" height="5.5" rx="2" fill="#e0f2fe" fillOpacity="0.6" stroke="#1e293b" strokeWidth="1.8" />
            <rect x="34" y="25" width="7" height="5.5" rx="2" fill="#e0f2fe" fillOpacity="0.6" stroke="#1e293b" strokeWidth="1.8" />
            <line x1="30" y1="27.5" x2="34" y2="27.5" stroke="#1e293b" strokeWidth="1.8" />
            <circle cx="26.5" cy="27.8" r="1.3" fill="#0f172a" />
            <circle cx="37.5" cy="27.8" r="1.3" fill="#0f172a" />
            <path d="M27.5 35c2 2.5 7 2.5 9 0" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M18 54c1-7 6-10 14-10s13 3 14 10H18z" fill="#0284c7" stroke="#075985" strokeWidth="2" />
          </g>
        );
      case 'baby':
        return (
          <g>
            <circle cx="32" cy="30" r="14" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.5" />
            <path d="M30 16c2-5 6-4 5 0" stroke="#92400e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <circle cx="27" cy="29" r="2" fill="#0f172a" />
            <circle cx="37" cy="29" r="2" fill="#0f172a" />
            <circle cx="32" cy="36" r="4" fill="#f472b6" stroke="#be185d" strokeWidth="1.5" />
          </g>
        );
      case 'boy':
        return (
          <g>
            <path d="M20 24c0-8 5-12 12-12s12 4 12 12H20z" fill="#78350f" />
            <circle cx="32" cy="29" r="11" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
            <circle cx="28" cy="29" r="1.8" fill="#0f172a" />
            <circle cx="36" cy="29" r="1.8" fill="#0f172a" />
            <path d="M28 34c2 2 6 2 8 0" stroke="#9a3412" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M20 53c1-7 5-10 12-10s11 3 12 10H20z" fill="#22c55e" stroke="#166534" strokeWidth="2" />
          </g>
        );
      case 'girl':
        return (
          <g>
            <circle cx="17" cy="23" r="5" fill="#d97706" />
            <circle cx="47" cy="23" r="5" fill="#d97706" />
            <circle cx="32" cy="29" r="11" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
            <circle cx="28" cy="29" r="1.8" fill="#0f172a" />
            <circle cx="36" cy="29" r="1.8" fill="#0f172a" />
            <path d="M28 34c2 2 6 2 8 0" stroke="#9a3412" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M20 53c1-7 5-10 12-10s11 3 12 10H20z" fill="#a855f7" stroke="#6b21a8" strokeWidth="2" />
          </g>
        );
      case 'friend':
        return (
          <g>
            <circle cx="23" cy="26" r="8" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
            <path d="M14 50c1-7 4-10 9-10s8 3 9 10H14z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2" />
            <circle cx="41" cy="26" r="8" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
            <path d="M32 50c1-7 4-10 9-10s8 3 9 10H32z" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
          </g>
        );
      case 'grandma':
        return (
          <g>
            <circle cx="32" cy="14" r="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
            <circle cx="32" cy="30" r="12" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
            <path d="M20 26c3-6 9-8 12-8s9 2 12 8" stroke="#cbd5e1" strokeWidth="4" fill="none" />
            <circle cx="27.5" cy="30" r="1.8" fill="#0f172a" />
            <circle cx="36.5" cy="30" r="1.8" fill="#0f172a" />
            <path d="M20 53c1-7 5-10 12-10s11 3 12 10H20z" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
          </g>
        );
      case 'grandpa':
        return (
          <g>
            <circle cx="32" cy="29" r="12" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
            <path d="M22 36c3 5 17 5 20 0v5c-3 5-17 5-20 0v-5z" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
            <circle cx="27.5" cy="28" r="1.8" fill="#0f172a" />
            <circle cx="36.5" cy="28" r="1.8" fill="#0f172a" />
            <path d="M20 54c1-7 5-10 12-10s11 3 12 10H20z" fill="#64748b" stroke="#334155" strokeWidth="2" />
          </g>
        );
      case 'king':
      case 'crown':
        return (
          <g>
            <polygon points="12,44 10,20 22,30 32,14 42,30 54,20 52,44" fill="#facc15" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="32" cy="34" r="3.5" fill="#ef4444" />
            <circle cx="20" cy="36" r="2.5" fill="#0ea5e9" />
            <circle cx="44" cy="36" r="2.5" fill="#0ea5e9" />
          </g>
        );
      case 'queen':
        return (
          <g>
            <polygon points="14,42 18,24 27,32 32,18 37,32 46,24 50,42" fill="#f472b6" stroke="#9d174d" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="32" cy="16" r="3" fill="#fde047" stroke="#ca8a04" strokeWidth="1.5" />
          </g>
        );
      case 'doctor':
        return (
          <g>
            <rect x="16" y="18" width="32" height="32" rx="6" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
            <rect x="29" y="24" width="6" height="20" rx="1.5" fill="#ef4444" />
            <rect x="22" y="31" width="20" height="6" rx="1.5" fill="#ef4444" />
          </g>
        );
      case 'teacher':
        return (
          <g>
            <rect x="10" y="14" width="44" height="32" rx="3" fill="#166534" stroke="#78350f" strokeWidth="3" />
            <text x="32" y="35" textAnchor="middle" fontSize="14" fontWeight="800" fill="#ffffff" fontFamily="Outfit, sans-serif">ABC</text>
          </g>
        );
      case 'knight':
        return (
          <g>
            <path d="M20 26c0-10 24-10 24 0v22H20V26z" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
            <rect x="24" y="26" width="16" height="5" rx="2" fill="#0f172a" />
            <path d="M32 10l4 7h-8l4-7z" fill="#ef4444" />
          </g>
        );
      case 'wizard':
        return (
          <g>
            <polygon points="16,42 32,10 48,42" fill="#4f46e5" stroke="#1e1b4b" strokeWidth="2.5" strokeLinejoin="round" />
            <ellipse cx="32" cy="43" rx="22" ry="6" fill="#4338ca" stroke="#1e1b4b" strokeWidth="2.5" />
            <circle cx="31" cy="27" r="2.5" fill="#fde047" />
          </g>
        );
      case 'dragon':
        return (
          <g>
            <ellipse cx="32" cy="34" rx="16" ry="14" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" />
            <polygon points="22,22 18,11 28,18" fill="#facc15" stroke="#854d0e" strokeWidth="2" />
            <polygon points="42,22 46,11 36,18" fill="#facc15" stroke="#854d0e" strokeWidth="2" />
            <circle cx="26" cy="31" r="2.5" fill="#0f172a" />
            <circle cx="38" cy="31" r="2.5" fill="#0f172a" />
            <path d="M26 40c3 3 9 3 12 0" stroke="#14532d" strokeWidth="2" fill="none" />
          </g>
        );

      // === ANIMALS ===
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
      case 'shark':
        return (
          <g>
            <ellipse cx="33" cy="35" rx="18" ry="10" fill="#64748b" stroke="#1e293b" strokeWidth="2.5" />
            <polygon points="28,25 36,12 40,25" fill="#64748b" stroke="#1e293b" strokeWidth="2" />
            <path d="M15 35l-7-8v16l7-8z" fill="#475569" stroke="#1e293b" strokeWidth="2" />
            <circle cx="43" cy="33" r="2" fill="#0f172a" />
          </g>
        );
      case 'whale':
        return (
          <g>
            <path d="M14 36c0-11 9-18 22-18s16 7 16 18c0 6-6 9-16 9H14v-9z" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2.5" />
            <path d="M32 18V9M27 12c2-3 4-3 5 0M37 12c-2-3-4-3-5 0" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <circle cx="22" cy="31" r="2.2" fill="#ffffff" />
          </g>
        );
      case 'crab':
        return (
          <g>
            <ellipse cx="32" cy="36" rx="14" ry="10" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
            <circle cx="20" cy="21" r="5" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <circle cx="44" cy="21" r="5" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <circle cx="28" cy="33" r="2" fill="#0f172a" />
            <circle cx="36" cy="33" r="2" fill="#0f172a" />
          </g>
        );
      case 'bird':
      case 'owl':
      case 'duck':
      case 'swan':
      case 'hen':
        return (
          <g>
            <circle
              cx="32"
              cy="34"
              r="15"
              fill={iconKey === 'duck' ? '#facc15' : iconKey === 'owl' ? '#b45309' : iconKey === 'swan' ? '#f8fafc' : iconKey === 'hen' ? '#ea580c' : '#38bdf8'}
              stroke="#1e293b"
              strokeWidth="2.5"
            />
            <polygon points="32,32 42,35 32,39" fill="#f97316" stroke="#9a3412" strokeWidth="1.5" />
            <circle cx="27" cy="29" r="2.3" fill="#0f172a" />
            {iconKey === 'owl' && <circle cx="37" cy="29" r="2.3" fill="#0f172a" />}
          </g>
        );
      case 'cow':
        return (
          <g>
            <ellipse cx="32" cy="33" rx="16" ry="14" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.5" />
            <ellipse cx="32" cy="40" rx="11" ry="6" fill="#fbcfe8" stroke="#be185d" strokeWidth="1.5" />
            <circle cx="23" cy="26" r="4" fill="#1e293b" />
            <circle cx="38" cy="28" r="2.2" fill="#0f172a" />
            <circle cx="27" cy="28" r="2.2" fill="#0f172a" />
          </g>
        );
      case 'pig':
        return (
          <g>
            <circle cx="32" cy="34" r="16" fill="#fbcfe8" stroke="#be185d" strokeWidth="2.5" />
            <ellipse cx="32" cy="38" rx="7" ry="5" fill="#f472b6" stroke="#9d174d" strokeWidth="1.8" />
            <circle cx="27" cy="29" r="2.2" fill="#0f172a" />
            <circle cx="37" cy="29" r="2.2" fill="#0f172a" />
          </g>
        );
      case 'frog':
        return (
          <g>
            <ellipse cx="32" cy="36" rx="17" ry="12" fill="#22c55e" stroke="#166534" strokeWidth="2.5" />
            <circle cx="23" cy="22" r="6" fill="#4ade80" stroke="#166534" strokeWidth="2" />
            <circle cx="41" cy="22" r="6" fill="#4ade80" stroke="#166534" strokeWidth="2" />
            <circle cx="23" cy="22" r="2.5" fill="#0f172a" />
            <circle cx="41" cy="22" r="2.5" fill="#0f172a" />
            <path d="M24 38c4 4 12 4 16 0" stroke="#166534" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'bee':
        return (
          <g>
            <ellipse cx="26" cy="20" rx="7" ry="5" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.8" />
            <ellipse cx="38" cy="20" rx="7" ry="5" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.8" />
            <ellipse cx="32" cy="35" rx="15" ry="11" fill="#facc15" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="27" y1="25" x2="27" y2="45" stroke="#0f172a" strokeWidth="4" />
            <line x1="37" y1="25" x2="37" y2="45" stroke="#0f172a" strokeWidth="4" />
          </g>
        );
      case 'ant':
      case 'bug':
        return (
          <g>
            <circle cx="20" cy="34" r="6" fill={iconKey === 'ant' ? '#7f1d1d' : '#16a34a'} stroke="#0f172a" strokeWidth="2" />
            <circle cx="32" cy="34" r="7" fill={iconKey === 'ant' ? '#991b1b' : '#22c55e'} stroke="#0f172a" strokeWidth="2" />
            <circle cx="44" cy="34" r="6" fill={iconKey === 'ant' ? '#7f1d1d' : '#16a34a'} stroke="#0f172a" strokeWidth="2" />
          </g>
        );
      case 'bat':
        return (
          <g>
            <path d="M32 32c-8-10-20-12-25-2 4 3 6 7 5 11 7-3 13-1 20 1z" fill="#475569" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
            <path d="M32 32c8-10 20-12 25-2-4 3-6 7-5 11-7-3-13-1-20 1z" fill="#475569" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
            <ellipse cx="32" cy="34" rx="9" ry="11" fill="#334155" stroke="#0f172a" strokeWidth="2" />
            <circle cx="28.5" cy="31" r="2" fill="#fde047" />
            <circle cx="35.5" cy="31" r="2" fill="#fde047" />
          </g>
        );
      case 'rat':
      case 'mouse':
        return (
          <g>
            <circle cx="21" cy="22" r="7" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
            <circle cx="43" cy="22" r="7" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
            <ellipse cx="32" cy="35" rx="14" ry="11" fill="#94a3b8" stroke="#475569" strokeWidth="2.5" />
            <circle cx="27" cy="33" r="2" fill="#0f172a" />
            <circle cx="37" cy="33" r="2" fill="#0f172a" />
            <circle cx="32" cy="40" r="2.5" fill="#f472b6" />
          </g>
        );
      case 'bear':
        return (
          <g>
            <circle cx="19" cy="20" r="6" fill="#78350f" />
            <circle cx="45" cy="20" r="6" fill="#78350f" />
            <circle cx="32" cy="34" r="16" fill="#92400e" stroke="#451a03" strokeWidth="2.5" />
            <ellipse cx="32" cy="39" rx="7" ry="5" fill="#fde68a" />
            <circle cx="26" cy="31" r="2.2" fill="#0f172a" />
            <circle cx="38" cy="31" r="2.2" fill="#0f172a" />
          </g>
        );
      case 'lion':
        return (
          <g>
            <circle cx="32" cy="32" r="20" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="13" fill="#fde047" stroke="#b45309" strokeWidth="2" />
            <circle cx="27" cy="30" r="2" fill="#0f172a" />
            <circle cx="37" cy="30" r="2" fill="#0f172a" />
            <polygon points="32,33 29,37 35,37" fill="#9a3412" />
          </g>
        );
      case 'tiger':
        return (
          <g>
            <circle cx="32" cy="33" r="16" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" />
            <line x1="20" y1="28" x2="26" y2="30" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="44" y1="28" x2="38" y2="30" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="27" cy="33" r="2" fill="#0f172a" />
            <circle cx="37" cy="33" r="2" fill="#0f172a" />
          </g>
        );
      case 'zebra':
        return (
          <g>
            <ellipse cx="32" cy="33" rx="15" ry="14" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.5" />
            <line x1="22" y1="22" x2="28" y2="28" stroke="#0f172a" strokeWidth="3.5" />
            <line x1="42" y1="22" x2="36" y2="28" stroke="#0f172a" strokeWidth="3.5" />
            <circle cx="27" cy="32" r="2" fill="#0f172a" />
            <circle cx="37" cy="32" r="2" fill="#0f172a" />
          </g>
        );
      case 'horse':
      case 'goat':
        return (
          <g>
            <rect x="20" y="20" width="24" height="28" rx="9" fill={iconKey === 'goat' ? '#e2e8f0' : '#92400e'} stroke="#1e293b" strokeWidth="2.5" />
            <circle cx="27" cy="30" r="2" fill="#0f172a" />
            <circle cx="37" cy="30" r="2" fill="#0f172a" />
          </g>
        );
      case 'rabbit':
        return (
          <g>
            <ellipse cx="25" cy="18" rx="4.5" ry="12" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
            <ellipse cx="39" cy="18" rx="4.5" ry="12" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
            <circle cx="32" cy="38" r="14" fill="#f8fafc" stroke="#475569" strokeWidth="2.5" />
            <circle cx="27" cy="36" r="2" fill="#0f172a" />
            <circle cx="37" cy="36" r="2" fill="#0f172a" />
            <circle cx="32" cy="41" r="2.2" fill="#f472b6" />
          </g>
        );
      case 'monkey':
        return (
          <g>
            <circle cx="15" cy="32" r="6" fill="#b45309" stroke="#451a03" strokeWidth="2" />
            <circle cx="49" cy="32" r="6" fill="#b45309" stroke="#451a03" strokeWidth="2" />
            <circle cx="32" cy="33" r="15" fill="#92400e" stroke="#451a03" strokeWidth="2.5" />
            <ellipse cx="32" cy="38" rx="10" ry="7" fill="#fde68a" />
            <circle cx="27" cy="30" r="2.2" fill="#0f172a" />
            <circle cx="37" cy="30" r="2.2" fill="#0f172a" />
          </g>
        );
      case 'snake':
        return (
          <g>
            <path d="M14 44c8-18 28 12 36-18" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" fill="none" />
            <circle cx="49" cy="24" r="5" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
          </g>
        );
      case 'snail':
      case 'slow':
        return (
          <g>
            <path d="M12 44h38c4 0 5-5 1-7H12v7z" fill="#84cc16" stroke="#3f6212" strokeWidth="2" />
            <circle cx="28" cy="32" r="12" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
            <circle cx="28" cy="32" r="5" fill="#fde68a" stroke="#78350f" strokeWidth="1.5" />
          </g>
        );

      // === BODY & CLOTHES ===
      case 'eye':
        return (
          <g>
            <path d="M8 32c7-11 16-15 24-15s17 4 24 15c-7 11-16 15-24 15S15 43 8 32z" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="9" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2" />
            <circle cx="32" cy="32" r="4" fill="#0f172a" />
          </g>
        );
      case 'ear':
        return (
          <g>
            <path d="M24 16c12-4 20 5 18 16-2 10-7 18-13 18-5 0-7-5-5-9" fill="#fed7aa" stroke="#9a3412" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'nose':
        return (
          <g>
            <path d="M32 14v24c0 5 6 7 8 2" fill="#fed7aa" stroke="#9a3412" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'mouth':
      case 'smile':
        return (
          <g>
            <path d="M12 30c6 14 34 14 40 0-8 4-32 4-40 0z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M18 32h28" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'hand':
        return (
          <g>
            <rect x="20" y="28" width="24" height="22" rx="8" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.5" />
            <line x1="24" y1="28" x2="24" y2="14" stroke="#fed7aa" strokeWidth="5" strokeLinecap="round" />
            <line x1="30" y1="26" x2="30" y2="11" stroke="#fed7aa" strokeWidth="5" strokeLinecap="round" />
            <line x1="36" y1="26" x2="36" y2="12" stroke="#fed7aa" strokeWidth="5" strokeLinecap="round" />
            <line x1="42" y1="28" x2="42" y2="16" stroke="#fed7aa" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      case 'foot':
      case 'shoe':
      case 'boots':
        return (
          <g>
            <path d="M16 18h14v18l18 4v10H16V18z" fill={iconKey === 'foot' ? '#fed7aa' : iconKey === 'boots' ? '#92400e' : '#0284c7'} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'arm':
      case 'leg':
        return (
          <g>
            <path d={iconKey === 'arm' ? 'M14 20l18 14 18-10' : 'M26 12v34h16'} stroke="#fed7aa" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        );
      case 'head':
      case 'hair':
        return (
          <g>
            <circle cx="32" cy="34" r="16" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.5" />
            <path d="M16 30c2-12 10-18 16-18s14 6 16 18c-5-5-11-7-16-7s-11 2-16 7z" fill="#78350f" />
          </g>
        );
      case 'tooth':
      case 'teeth':
        return (
          <g>
            <path d="M18 18c0-4 6-6 14-6s14 2 14 6c0 10-4 28-8 28-3 0-4-10-6-10s-3 10-6 10c-4 0-8-18-8-28z" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
          </g>
        );
      case 'chin':
        return (
          <g>
            <circle cx="32" cy="28" r="16" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.5" />
            <path d="M27 42l5 6 5-6" stroke="#ef4444" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'shirt':
      case 'coat':
        return (
          <g>
            <polygon points="18,16 46,16 54,28 45,33 43,26 43,50 21,50 21,26 19,33 10,28" fill={iconKey === 'coat' ? '#b45309' : '#0ea5e9'} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'dress':
      case 'skirt':
        return (
          <g>
            <polygon points="24,14 40,14 48,50 16,50" fill={iconKey === 'skirt' ? '#a855f7' : '#ec4899'} stroke="#831843" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'pants':
        return (
          <g>
            <polygon points="18,14 46,14 48,52 36,52 32,30 28,52 16,52" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'sock':
        return (
          <g>
            <path d="M24 12h14v24l10 7-6 9-18-12V12z" fill="#f43f5e" stroke="#881337" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'hat':
        return (
          <g>
            <path d="M18 36c0-13 6-20 14-20s14 7 14 20H18z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
            <rect x="17" y="31" width="30" height="5" fill="#0284c7" stroke="#075985" strokeWidth="1.5" />
            <ellipse cx="32" cy="38" rx="23" ry="6.5" fill="#fbbf24" stroke="#92400e" strokeWidth="2.5" />
          </g>
        );

      // === HOME, SCHOOL & OBJECTS ===
      case 'home':
      case 'house':
        return (
          <g>
            <rect x="40" y="13" width="6" height="12" fill="#92400e" stroke="#451a03" strokeWidth="1.5" />
            <rect x="15" y="29" width="34" height="23" rx="2" fill="#fef3c7" stroke="#78350f" strokeWidth="2.5" />
            <polygon points="9,31 32,11 55,31" fill={iconKey === 'house' ? '#0284c7' : '#ef4444'} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="27" y="38" width="10" height="14" rx="1.5" fill="#b45309" stroke="#78350f" strokeWidth="2" />
            <rect x="19" y="34" width="6" height="6" fill="#7dd3fc" stroke="#0369a1" strokeWidth="1.5" />
            <rect x="39" y="34" width="6" height="6" fill="#7dd3fc" stroke="#0369a1" strokeWidth="1.5" />
          </g>
        );
      case 'door':
        return (
          <g>
            <rect x="18" y="10" width="28" height="44" rx="3" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5" />
            <rect x="23" y="15" width="18" height="14" rx="1.5" fill="#fca5a5" fillOpacity="0.4" stroke="#991b1b" strokeWidth="1.8" />
            <rect x="23" y="33" width="18" height="15" rx="1.5" fill="#fca5a5" fillOpacity="0.4" stroke="#991b1b" strokeWidth="1.8" />
            <circle cx="40" cy="32" r="2.8" fill="#facc15" stroke="#854d0e" strokeWidth="1.5" />
          </g>
        );
      case 'window':
        return (
          <g>
            <rect x="14" y="14" width="36" height="36" rx="3" fill="#bae6fd" stroke="#78350f" strokeWidth="3.5" />
            <line x1="32" y1="14" x2="32" y2="50" stroke="#78350f" strokeWidth="3" />
            <line x1="14" y1="32" x2="50" y2="32" stroke="#78350f" strokeWidth="3" />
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
      case 'chair':
        return (
          <g>
            <rect x="20" y="12" width="6" height="24" rx="2" fill="#b45309" stroke="#78350f" strokeWidth="2" />
            <rect x="20" y="32" width="26" height="6" rx="2" fill="#d97706" stroke="#78350f" strokeWidth="2" />
            <rect x="20" y="38" width="5" height="16" fill="#92400e" />
            <rect x="41" y="38" width="5" height="16" fill="#92400e" />
          </g>
        );
      case 'table':
      case 'desk':
        return (
          <g>
            <rect x="10" y="24" width="44" height="7" rx="2" fill={iconKey === 'desk' ? '#0284c7' : '#d97706'} stroke="#1e293b" strokeWidth="2.5" />
            <rect x="15" y="31" width="6" height="21" fill="#78350f" />
            <rect x="43" y="31" width="6" height="21" fill="#78350f" />
          </g>
        );
      case 'room':
      case 'wall':
      case 'floor':
        return (
          <g>
            <rect x="12" y="14" width="40" height="36" rx="3" fill="#fef3c7" stroke="#78350f" strokeWidth="2.5" />
            {iconKey === 'wall' && <path d="M12 26h40M12 38h40M32 14v12M22 26v12M42 26v12" stroke="#b45309" strokeWidth="2" />}
            {iconKey === 'floor' && <rect x="12" y="40" width="40" height="10" fill="#d97706" stroke="#78350f" strokeWidth="2" />}
            {iconKey === 'room' && <rect x="22" y="24" width="20" height="16" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />}
          </g>
        );
      case 'rug':
        return (
          <g>
            <rect x="10" y="22" width="44" height="22" rx="4" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
            <rect x="16" y="27" width="32" height="12" rx="2" fill="#fde047" />
          </g>
        );
      case 'clock':
        return (
          <g>
            <circle cx="32" cy="32" r="20" fill="#f8fafc" stroke="#1e293b" strokeWidth="3" />
            <line x1="32" y1="32" x2="32" y2="19" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
            <line x1="32" y1="32" x2="43" y2="32" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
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
      case 'light':
      case 'bright':
        return (
          <g>
            <circle cx="32" cy="27" r="12" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
            <rect x="26" y="40" width="12" height="8" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
            <path d="M32 7v4M13 27h4M47 27h4M19 14l3 3M45 14l-3 3" stroke="#eab308" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'candle':
        return (
          <g>
            <rect x="25" y="24" width="14" height="28" rx="2" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
            <path d="M32 10c4 5 4 9 0 11-4-2-4-6 0-11z" fill="#f97316" stroke="#ca8a04" strokeWidth="1.5" />
          </g>
        );
      case 'mirror':
        return (
          <g>
            <ellipse cx="32" cy="32" rx="15" ry="21" fill="#bae6fd" stroke="#d97706" strokeWidth="4" />
            <line x1="25" y1="24" x2="35" y2="34" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'soap':
        return (
          <g>
            <rect x="15" y="26" width="34" height="18" rx="9" fill="#f472b6" stroke="#be185d" strokeWidth="2.5" />
            <circle cx="24" cy="18" r="4" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="38" cy="15" r="3" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5" />
          </g>
        );
      case 'towel':
      case 'blanket':
      case 'pillow':
        return (
          <g>
            <rect x="14" y="20" width="36" height="24" rx="6" fill={iconKey === 'pillow' ? '#f8fafc' : iconKey === 'blanket' ? '#818cf8' : '#38bdf8'} stroke="#1e293b" strokeWidth="2.5" />
          </g>
        );
      case 'box':
      case 'chest':
        return (
          <g>
            <rect x="13" y="20" width="38" height="32" rx="3" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
            <polygon points="13,20 20,12 44,12 51,20" fill="#fbbf24" stroke="#78350f" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="27" y="16" width="10" height="10" rx="1" fill="#fef3c7" stroke="#92400e" strokeWidth="1.5" />
          </g>
        );
      case 'bag':
      case 'basket':
        return (
          <g>
            <path d="M22 22c0-7 20-7 20 0" stroke="#78350f" strokeWidth="3" fill="none" />
            <rect x="16" y="22" width="32" height="28" rx="5" fill={iconKey === 'basket' ? '#d97706' : '#0284c7'} stroke="#1e293b" strokeWidth="2.5" />
          </g>
        );
      case 'book':
      case 'read':
        return (
          <g>
            <path d="M10 18c8-3 16-2 22 3 6-5 14-6 22-3v30c-8-3-16-2-22 3-6-5-14-6-22-3V18z" fill="#f8fafc" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
            <line x1="32" y1="21" x2="32" y2="51" stroke="#0369a1" strokeWidth="2" />
            <line x1="15" y1="27" x2="27" y2="27" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
            <line x1="37" y1="27" x2="49" y2="27" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case 'pen':
      case 'pencil':
      case 'write':
        return (
          <g>
            <polygon points="14,46 18,36 42,12 50,20 26,44" fill="#facc15" stroke="#854d0e" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="14,46 18,36 26,44" fill="#fed7aa" stroke="#78350f" strokeWidth="1.5" />
          </g>
        );
      case 'paper':
      case 'mail':
        return (
          <g>
            <rect x="16" y="12" width="32" height="40" rx="3" fill="#f8fafc" stroke="#475569" strokeWidth="2.5" />
            <line x1="22" y1="22" x2="42" y2="22" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="22" y1="30" x2="42" y2="30" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="22" y1="38" x2="34" y2="38" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'ruler':
        return (
          <g>
            <rect x="10" y="24" width="44" height="16" rx="2" fill="#fde047" stroke="#a16207" strokeWidth="2.5" />
            <line x1="20" y1="24" x2="20" y2="31" stroke="#78350f" strokeWidth="2" />
            <line x1="32" y1="24" x2="32" y2="33" stroke="#78350f" strokeWidth="2" />
            <line x1="44" y1="24" x2="44" y2="31" stroke="#78350f" strokeWidth="2" />
          </g>
        );
      case 'chalk':
      case 'brush':
      case 'paint':
      case 'draw':
        return (
          <g>
            <rect x="28" y="28" width="8" height="24" rx="3" fill="#b45309" stroke="#451a03" strokeWidth="2" />
            <path d="M24 28c0-10 4-16 8-16s8 6 8 16H24z" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
          </g>
        );

      // === TOYS, SEA, TRANSPORT & ADVENTURE ===
      case 'ball':
        return (
          <g>
            <circle cx="32" cy="32" r="19" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.5" />
            <path d="M16 22c10 4 22 4 32 0M16 42c10-4 22-4 32 0" stroke="#ef4444" strokeWidth="3" fill="none" />
          </g>
        );
      case 'kite':
        return (
          <g>
            <polygon points="32,10 48,28 32,46 16,28" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M32 46c-4 6 6 6 0 12" stroke="#f43f5e" strokeWidth="2.5" fill="none" />
          </g>
        );
      case 'doll':
        return (
          <g>
            <circle cx="32" cy="22" r="10" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
            <polygon points="22,32 42,32 48,52 16,52" fill="#f472b6" stroke="#be185d" strokeWidth="2" />
          </g>
        );
      case 'ship':
      case 'boat':
      case 'sail':
        return (
          <g>
            <path d="M10 38h44l-6 12H16l-6-12z" fill="#b45309" stroke="#78350f" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="30" y="12" width="4" height="26" fill="#78350f" />
            <path d="M34 14l16 18H34V14z" fill={iconKey === 'ship' ? '#38bdf8' : '#fef3c7'} stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
            <path d="M8 52c6-3 12 3 18 0s12 3 18 0 12 3 14 0" stroke="#0284c7" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'car':
      case 'van':
      case 'bus':
        return (
          <g>
            <rect x="10" y="24" width="44" height="18" rx="5" fill={iconKey === 'bus' ? '#facc15' : iconKey === 'van' ? '#38bdf8' : '#ef4444'} stroke="#1e293b" strokeWidth="2.5" />
            <rect x="18" y="16" width="24" height="10" rx="3" fill="#bae6fd" stroke="#1e293b" strokeWidth="2" />
            <circle cx="20" cy="44" r="6" fill="#1e293b" />
            <circle cx="44" cy="44" r="6" fill="#1e293b" />
          </g>
        );
      case 'bike':
      case 'wheel':
        return (
          <g>
            <circle cx="19" cy="40" r="10" fill="none" stroke="#1e293b" strokeWidth="3.5" />
            <circle cx="45" cy="40" r="10" fill="none" stroke="#1e293b" strokeWidth="3.5" />
            <path d="M19 40l12-14h10l4 14M28 24l3 16" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'train':
        return (
          <g>
            <rect x="12" y="22" width="40" height="20" rx="4" fill="#16a34a" stroke="#14532d" strokeWidth="2.5" />
            <rect x="16" y="13" width="8" height="9" fill="#334155" />
            <circle cx="20" cy="45" r="5" fill="#1e293b" />
            <circle cx="32" cy="45" r="5" fill="#1e293b" />
            <circle cx="44" cy="45" r="5" fill="#1e293b" />
          </g>
        );
      case 'plane':
      case 'fly':
        return (
          <g>
            <path d="M10 34l42-10-12 14 8 10-10-4-10 8 2-12-20-6z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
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
      case 'map':
        return (
          <g>
            <polygon points="10,16 24,12 40,18 54,14 54,48 40,52 24,46 10,50" fill="#fef3c7" stroke="#92400e" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M18 38c6-10 14-4 18-12s7-2 10-4" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="4 3" fill="none" strokeLinecap="round" />
            <path d="M42 22l8 8M50 22l-8 8" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'compass':
        return (
          <g>
            <circle cx="32" cy="32" r="20" fill="#fef3c7" stroke="#92400e" strokeWidth="3" />
            <polygon points="32,16 37,32 32,30 27,32" fill="#ef4444" />
            <polygon points="32,48 37,32 32,34 27,32" fill="#0284c7" />
          </g>
        );
      case 'anchor':
        return (
          <g>
            <line x1="32" y1="14" x2="32" y2="48" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
            <line x1="22" y1="22" x2="42" y2="22" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
            <path d="M16 38c0 10 32 10 32 0" stroke="#334155" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'castle':
      case 'tower':
        return (
          <g>
            <rect x="14" y="26" width="36" height="26" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
            <rect x="12" y="16" width="10" height="12" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
            <rect x="42" y="16" width="10" height="12" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
            <path d="M26 52V38a6 6 0 0112 0v14H26z" fill="#78350f" />
          </g>
        );
      case 'sword':
        return (
          <g>
            <polygon points="48,12 52,16 26,42 22,38" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
            <line x1="18" y1="34" x2="30" y2="46" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
            <line x1="14" y1="50" x2="22" y2="42" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'shield':
        return (
          <g>
            <path d="M16 14h32v18c0 12-16 20-16 20s-16-8-16-20V14z" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="2.5" />
            <polygon points="32,20 35,28 43,29 37,34 39,42 32,38 25,42 27,34 21,29 29,28" fill="#fde047" />
          </g>
        );
      case 'diamond':
      case 'pearl':
        return (
          <g>
            {iconKey === 'pearl' ? (
              <circle cx="32" cy="32" r="15" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.5" />
            ) : (
              <polygon points="20,16 44,16 52,28 32,52 12,28" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" strokeLinejoin="round" />
            )}
          </g>
        );
      case 'bell':
        return (
          <g>
            <path d="M20 40c0-13 5-22 12-22s12 9 12 22l4 5H16l4-5z" fill="#facc15" stroke="#a16207" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="32" cy="49" r="3.5" fill="#b45309" />
          </g>
        );
      case 'drum':
        return (
          <g>
            <rect x="14" y="24" width="36" height="22" rx="4" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
            <ellipse cx="32" cy="24" rx="18" ry="6" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
          </g>
        );
      case 'flag':
        return (
          <g>
            <line x1="18" y1="10" x2="18" y2="54" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <polygon points="20,12 50,21 20,30" fill="#ef4444" stroke="#991b1b" strokeWidth="2" strokeLinejoin="round" />
          </g>
        );
      case 'gift':
        return (
          <g>
            <rect x="14" y="22" width="36" height="28" rx="3" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
            <rect x="29" y="22" width="6" height="28" fill="#facc15" />
            <rect x="14" y="33" width="36" height="6" fill="#facc15" />
          </g>
        );
      case 'shop':
      case 'market':
        return (
          <g>
            <rect x="13" y="24" width="38" height="28" rx="2" fill="#fef3c7" stroke="#78350f" strokeWidth="2.5" />
            <rect x="10" y="15" width="44" height="10" rx="2" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <rect x="18" y="15" width="8" height="10" fill="#ffffff" />
            <rect x="34" y="15" width="8" height="10" fill="#ffffff" />
            <rect x="18" y="31" width="14" height="12" rx="1.5" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
            <rect x="36" y="33" width="10" height="19" rx="1.5" fill="#b45309" stroke="#78350f" strokeWidth="2" />
          </g>
        );
      case 'school':
        return (
          <g>
            <rect x="12" y="24" width="40" height="28" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" />
            <polygon points="8,26 32,12 56,26" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
            <circle cx="32" cy="21" r="4" fill="#ffffff" />
          </g>
        );

      // === NATURE, WEATHER & SPACE ===
      case 'sun':
      case 'day':
        return (
          <g>
            <circle cx="32" cy="32" r="14" fill="#facc15" stroke="#ca8a04" strokeWidth="2.5" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line key={deg} x1="32" y1="10" x2="32" y2="15" stroke="#eab308" strokeWidth="3" strokeLinecap="round" transform={`rotate(${deg} 32 32)`} />
            ))}
          </g>
        );
      case 'moon':
      case 'dark':
      case 'late':
        return (
          <g>
            <path d="M38 12a19 19 0 1014 31 15 15 0 01-14-31z" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="46" cy="18" r="2.2" fill="#facc15" />
          </g>
        );
      case 'star':
        return (
          <g>
            <polygon points="32,8 39,23 55,25 43,36 46,53 32,45 18,53 21,36 9,25 25,23" fill="#facc15" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'tree':
      case 'forest':
      case 'pine':
        return (
          <g>
            <rect x="27" y="36" width="10" height="18" rx="2" fill="#92400e" stroke="#451a03" strokeWidth="2" />
            <circle cx="32" cy="24" r="15" fill="#22c55e" stroke="#166534" strokeWidth="2.5" />
            <circle cx="22" cy="28" r="10" fill="#4ade80" stroke="#166534" strokeWidth="2" />
            <circle cx="42" cy="28" r="10" fill="#4ade80" stroke="#166534" strokeWidth="2" />
          </g>
        );
      case 'flower':
      case 'rose':
      case 'garden':
        return (
          <g>
            <line x1="32" y1="30" x2="32" y2="54" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
            <circle cx="24" cy="24" r="7" fill="#f472b6" />
            <circle cx="40" cy="24" r="7" fill="#f472b6" />
            <circle cx="32" cy="16" r="7" fill="#ec4899" />
            <circle cx="32" cy="30" r="7" fill="#ec4899" />
            <circle cx="32" cy="24" r="5" fill="#fde047" />
          </g>
        );
      case 'leaf':
        return (
          <g>
            <path d="M16 46c0-20 14-32 34-32 0 20-12 32-34 32z" fill="#22c55e" stroke="#166534" strokeWidth="2.5" strokeLinejoin="round" />
            <line x1="16" y1="46" x2="38" y2="26" stroke="#14532d" strokeWidth="2" />
          </g>
        );
      case 'grass':
      case 'plant':
      case 'seed':
        return (
          <g>
            <path d="M16 50c0-14 4-22 8-26M32 50V18M48 50c0-14-4-22-8-26" stroke="#22c55e" strokeWidth="5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'cloud':
        return (
          <g>
            <path d="M16 42h32a9 9 0 001-18 12 12 0 00-23-2 9 9 0 00-10 20z" fill="#f8fafc" stroke="#64748b" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'rain':
      case 'wet':
        return (
          <g>
            <path d="M18 34h28a9 9 0 001-18 12 12 0 00-23-2 9 9 0 00-6 20z" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M22 41l-3 9M33 41l-3 9M44 41l-3 9" stroke="#0ea5e9" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        );
      case 'snow':
      case 'cold':
        return (
          <g>
            <line x1="32" y1="10" x2="32" y2="54" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
            <line x1="13" y1="21" x2="51" y2="43" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
            <line x1="13" y1="43" x2="51" y2="21" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'wind':
        return (
          <g>
            <path d="M10 24h32a6 6 0 10-6-6M10 34h40a6 6 0 11-6 6M14 44h22" stroke="#0ea5e9" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'water':
      case 'lake':
      case 'river':
      case 'pond':
        return (
          <g>
            <path d="M32 10c10 13 15 21 15 28a15 15 0 01-30 0c0-7 5-15 15-28z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M25 36a7 7 0 007 7" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'beach':
      case 'sand':
      case 'island':
      case 'shore':
        return (
          <g>
            <path d="M8 46h48c-4-12-14-18-24-18S12 34 8 46z" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
            <path d="M8 50c8-3 16 3 24 0s16 3 24 0" stroke="#0284c7" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'rock':
      case 'hill':
        return (
          <g>
            <polygon points="10,48 24,20 42,24 54,48" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'shell':
        return (
          <g>
            <path d="M12 42c0-15 9-24 20-24s20 9 20 24l-20 8-20-8z" fill="#fbcfe8" stroke="#be185d" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'feather':
        return (
          <g>
            <path d="M16 48c10-20 22-30 34-34-4 14-14 26-34 34z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" />
          </g>
        );
      case 'fire':
      case 'hot':
      case 'warm':
        return (
          <g>
            <path d="M32 10c10 12 16 19 16 29a16 16 0 01-32 0c0-10 6-17 16-29z" fill="#f97316" stroke="#c2410c" strokeWidth="2.5" />
            <path d="M32 26c5 6 8 10 8 15a8 8 0 01-16 0c0-5 3-9 8-15z" fill="#fde047" />
          </g>
        );

      // === PREPOSITIONS & SPATIAL ===
      case 'on':
      case 'in':
      case 'under':
      case 'above':
      case 'below':
      case 'between':
      case 'around':
      case 'through':
      case 'across':
        return (
          <g>
            <rect x="18" y="28" width="28" height="18" rx="3" fill="#d49553" stroke="#78350f" strokeWidth="2.5" />
            {(iconKey === 'on' || iconKey === 'above') && <circle cx="32" cy="18" r="7" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />}
            {iconKey === 'in' && <circle cx="32" cy="36" r="6" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2" />}
            {(iconKey === 'under' || iconKey === 'below') && <circle cx="32" cy="53" r="6" fill="#22c55e" stroke="#166534" strokeWidth="2" />}
            {iconKey === 'between' && (
              <>
                <rect x="10" y="22" width="10" height="24" rx="2" fill="#94a3b8" />
                <rect x="44" y="22" width="10" height="24" rx="2" fill="#94a3b8" />
                <circle cx="32" cy="34" r="6" fill="#ef4444" />
              </>
            )}
            {(iconKey === 'around' || iconKey === 'through' || iconKey === 'across') && (
              <path d="M12 22c14-12 28-12 40 0" stroke="#0ea5e9" strokeWidth="4" strokeLinecap="round" fill="none" />
            )}
          </g>
        );

      // === EMOTIONS, SIZE, ACTIONS & CONCEPTS ===
      case 'big':
      case 'giant':
        return (
          <g>
            <circle cx="23" cy="31" r="15" fill="#0ea5e9" stroke="#075985" strokeWidth="2.5" />
            <circle cx="48" cy="44" r="6" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
            <path d="M47 28V14M42 19l5-5 5 5" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        );
      case 'tiny':
        return (
          <g>
            <circle cx="32" cy="38" r="5" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <path d="M32 14v13M27 22l5 5 5-5" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        );
      case 'heart':
      case 'love':
        return (
          <g>
            <path d="M32 52S11 38 11 23a11 11 0 0121-4 11 11 0 0121 4c0 15-21 29-21 29z" fill="#f43f5e" stroke="#9f1239" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'happy':
      case 'laugh':
        return (
          <g>
            <circle cx="32" cy="32" r="20" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
            <circle cx="25" cy="27" r="2.5" fill="#0f172a" />
            <circle cx="39" cy="27" r="2.5" fill="#0f172a" />
            <path d="M22 36c3 6 17 6 20 0" stroke="#0f172a" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'sad':
        return (
          <g>
            <circle cx="32" cy="32" r="20" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
            <circle cx="25" cy="27" r="2.5" fill="#0f172a" />
            <circle cx="39" cy="27" r="2.5" fill="#0f172a" />
            <path d="M23 42c3-5 15-5 18 0" stroke="#0f172a" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'mad':
        return (
          <g>
            <circle cx="32" cy="32" r="20" fill="#fca5a5" stroke="#dc2626" strokeWidth="2.5" />
            <line x1="21" y1="22" x2="28" y2="26" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="43" y1="22" x2="36" y2="26" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="25" cy="29" r="2.2" fill="#0f172a" />
            <circle cx="39" cy="29" r="2.2" fill="#0f172a" />
            <path d="M24 41c4-4 12-4 16 0" stroke="#0f172a" strokeWidth="2.5" fill="none" />
          </g>
        );
      case 'sleep':
      case 'nap':
      case 'dream':
        return (
          <g>
            <circle cx="32" cy="34" r="17" fill="#e0e7ff" stroke="#4338ca" strokeWidth="2.5" />
            <text x="32" y="38" textAnchor="middle" fontSize="16" fontWeight="800" fill="#312e81" fontFamily="Outfit, sans-serif">Zzz</text>
          </g>
        );
      case 'sing':
      case 'music':
        return (
          <g>
            <path d="M26 42V18l20-4v24" stroke="#7c3aed" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="21" cy="43" r="6" fill="#a855f7" />
            <circle cx="41" cy="39" r="6" fill="#a855f7" />
          </g>
        );
      case 'fast':
      case 'run':
        return (
          <g>
            <polygon points="36,10 16,35 30,35 26,54 48,28 34,28" fill="#facc15" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'jump':
      case 'hop':
        return (
          <g>
            <path d="M14 44c8-24 28-24 36 0" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" fill="none" />
            <polygon points="50,44 53,34 43,39" fill="#16a34a" />
          </g>
        );
      case 'swim':
        return (
          <g>
            <path d="M10 30c6-4 12 4 18 0s12 4 18 0 12 4 12 0" stroke="#0ea5e9" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M10 42c6-4 12 4 18 0s12 4 18 0 12 4 12 0" stroke="#0284c7" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'stop':
        return (
          <g>
            <polygon points="23,10 41,10 54,23 54,41 41,54 23,54 10,41 10,23" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
            <rect x="21" y="21" width="22" height="22" rx="4" fill="#ffffff" />
          </g>
        );
      case 'look':
        return (
          <g>
            <circle cx="28" cy="28" r="14" fill="#bae6fd" stroke="#0369a1" strokeWidth="3.5" />
            <line x1="38" y1="38" x2="52" y2="52" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      case 'hear':
      case 'loud':
      case 'quiet':
        return (
          <g>
            <polygon points="12,26 24,26 36,14 36,50 24,38 12,38" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2" strokeLinejoin="round" />
            {iconKey === 'quiet' ? (
              <line x1="42" y1="24" x2="52" y2="40" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
            ) : (
              <>
                <path d="M42 24a10 10 0 010 16" stroke="#0ea5e9" strokeWidth="3" fill="none" strokeLinecap="round" />
                {iconKey === 'loud' && <path d="M48 18a18 18 0 010 28" stroke="#0ea5e9" strokeWidth="3" fill="none" strokeLinecap="round" />}
              </>
            )}
          </g>
        );
      case 'dig':
        return (
          <g>
            <line x1="32" y1="12" x2="32" y2="38" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            <path d="M22 36h20l-4 14H26l-4-14z" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'fix':
        return (
          <g>
            <path d="M42 14a10 10 0 00-12 12L14 42l6 6 16-16a10 10 0 0012-12l-6 4-4-4 4-6z" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      case 'wash':
      case 'clean':
        return (
          <g>
            <circle cx="24" cy="34" r="11" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
            <circle cx="42" cy="24" r="8" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="44" cy="42" r="6" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
          </g>
        );
      case 'cook':
      case 'bake':
      case 'mix':
        return (
          <g>
            <path d="M18 32c-4-1-6-5-5-9 1-4 5-6 9-5 2-4 6-6 10-6s8 2 10 6c4-1 8 1 9 5 1 4-1 8-5 9v10H18V32z" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="18" y="42" width="28" height="8" rx="2" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
          </g>
        );
      case 'talk':
      case 'chat':
        return (
          <g>
            <path d="M10 16h30a4 4 0 014 4v14a4 4 0 01-4 4H24l-8 7v-7h-6a4 4 0 01-4-4V20a4 4 0 014-4z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="20" cy="27" r="2.2" fill="#ffffff" />
            <circle cx="27" cy="27" r="2.2" fill="#ffffff" />
            <circle cx="34" cy="27" r="2.2" fill="#ffffff" />
          </g>
        );
      case 'farm':
        return (
          <g>
            <polygon points="10,32 32,14 54,32 50,32 50,52 14,52 14,32" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="24" y="36" width="16" height="16" fill="#fef3c7" stroke="#78350f" strokeWidth="2" />
            <line x1="24" y1="36" x2="40" y2="52" stroke="#78350f" strokeWidth="2" />
            <line x1="40" y1="36" x2="24" y2="52" stroke="#78350f" strokeWidth="2" />
          </g>
        );
      case 'park':
        return (
          <g>
            <rect x="12" y="46" width="40" height="6" rx="3" fill="#22c55e" />
            <rect x="16" y="36" width="32" height="5" rx="2" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
            <rect x="20" y="41" width="4" height="6" fill="#78350f" />
            <rect x="40" y="41" width="4" height="6" fill="#78350f" />
            <circle cx="46" cy="20" r="9" fill="#16a34a" />
          </g>
        );
      case 'game':
        return (
          <g>
            <rect x="14" y="14" width="36" height="36" rx="8" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.5" />
            <circle cx="24" cy="24" r="3" fill="#ef4444" />
            <circle cx="40" cy="24" r="3" fill="#ef4444" />
            <circle cx="32" cy="32" r="3" fill="#ef4444" />
            <circle cx="24" cy="40" r="3" fill="#ef4444" />
            <circle cx="40" cy="40" r="3" fill="#ef4444" />
          </g>
        );
      case 'walk':
      case 'play':
      case 'dance':
      case 'clap':
      case 'hug':
      case 'open':
      case 'close':
      case 'push':
      case 'pull':
      case 'early':
      case 'time': {
        const hebrewActionMap: Record<string, { label: string; icon: string; bg: string; stroke: string }> = {
          walk: { label: 'ללכת', icon: '🚶', bg: '#dcfce7', stroke: '#16a34a' },
          play: { label: 'לשחק', icon: '⚽', bg: '#fef3c7', stroke: '#d97706' },
          dance: { label: 'לרקוד', icon: '💃', bg: '#fce7f3', stroke: '#db2777' },
          clap: { label: 'למחוא', icon: '👏', bg: '#fef9c3', stroke: '#ca8a04' },
          hug: { label: 'לחבק', icon: '🤗', bg: '#ffe4e6', stroke: '#e11d48' },
          open: { label: 'פתוח', icon: '🔓', bg: '#dcfce7', stroke: '#15803d' },
          close: { label: 'סגור', icon: '🔒', bg: '#fee2e2', stroke: '#b91c1c' },
          push: { label: 'לדחוף', icon: '➡', bg: '#e0f2fe', stroke: '#0284c7' },
          pull: { label: 'למשוך', icon: '⬅', bg: '#f3e8ff', stroke: '#9333ea' },
          early: { label: 'מוקדם', icon: '🌅', bg: '#fef9c3', stroke: '#ca8a04' },
          time: { label: 'זמן', icon: '⏰', bg: '#e0f2fe', stroke: '#0284c7' },
        };
        const badge = hebrewActionMap[iconKey] || { label: 'מילה', icon: '★', bg: '#e0f2fe', stroke: '#0284c7' };
        return (
          <g>
            <rect x="8" y="10" width="48" height="44" rx="12" fill={badge.bg} stroke={badge.stroke} strokeWidth="2.5" />
            <text x="32" y="31" textAnchor="middle" fontSize="18">
              {badge.icon}
            </text>
            <text
              x="32"
              y="47"
              textAnchor="middle"
              fontSize="12"
              fontWeight="800"
              fill="#0f172a"
              fontFamily="Heebo, sans-serif"
            >
              {badge.label}
            </text>
          </g>
        );
      }
      case 'globe':
        return (
          <g>
            <circle cx="32" cy="32" r="20" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.5" />
            <path d="M19 26c5-4 10 2 14-2s8 4 6 10-7 8-12 5-12-7-8-13z" fill="#22c55e" />
            <path d="M36 42c4-2 8 2 6 6-4 2-8-3-6-6z" fill="#22c55e" />
          </g>
        );
      default:
        return (
          <g>
            <rect x="12" y="14" width="40" height="36" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
            <polygon points="32,20 35,28 43,29 37,34 39,42 32,38 25,42 27,34 21,29 29,28" fill="#f59e0b" />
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
