'use client';
import { useId } from 'react';
import type { IconName } from '@/data/studio';

export type Material = 'red' | 'chrome' | 'iridescent';
type Props = {
  shape: IconName | 'shard';
  material?: Material;
  className?: string;
  style?: React.CSSProperties;
};

const PALETTE: Record<Material, { stops: [string, string, string, string]; rim: string; shadow: string }> = {
  red: { stops: ['#ff8a8f', '#e1121b', '#9e0a10', '#4a0306'], rim: '#ff5a61', shadow: '#2a0204' },
  chrome: { stops: ['#ffffff', '#c9c9c9', '#7a7a7a', '#2c2c2c'], rim: '#f0f0f0', shadow: '#111' },
  iridescent: { stops: ['#fff6f6', '#d9e8f0', '#e0d0ee', '#8f8aa0'], rim: '#f2d4d4', shadow: '#3a3646' },
};

/**
 * Objetos "inflados" tipo globo de foil, dibujados en SVG
 * (fallback ligero del 3D: gradiente radial + brillos especulares + arrugas).
 */
export default function Inflatable({ shape, material = 'red', className = '', style }: Props) {
  const uid = useId().replace(/:/g, '');
  const p = PALETTE[material];
  const body = `url(#b${uid})`;
  const gloss = `url(#g${uid})`;

  const defs = (
    <defs>
      <radialGradient id={`b${uid}`} cx="35%" cy="28%" r="80%">
        <stop offset="0%" stopColor={p.stops[0]} />
        <stop offset="28%" stopColor={p.stops[1]} />
        <stop offset="70%" stopColor={p.stops[2]} />
        <stop offset="100%" stopColor={p.stops[3]} />
      </radialGradient>
      <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      {material === 'iridescent' && (
        <linearGradient id={`i${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f2d4d4" stopOpacity="0.7" />
          <stop offset="35%" stopColor="#d9e8f0" stopOpacity="0.5" />
          <stop offset="65%" stopColor="#efe6c8" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#e0d0ee" stopOpacity="0.7" />
        </linearGradient>
      )}
      <filter id={`s${uid}`} x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor={p.shadow} floodOpacity="0.55" />
      </filter>
    </defs>
  );

  const wrinkle = (d: string, k = 0) => (
    <path key={k} d={d} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
  );

  let content: React.ReactNode = null;
  switch (shape) {
    case 'mic':
      content = (
        <g filter={`url(#s${uid})`}>
          <rect x="70" y="150" width="60" height="20" rx="10" fill={body} />
          <path d="M60 110 Q60 160 100 160 Q140 160 140 110" fill="none" stroke={body} strokeWidth="14" strokeLinecap="round" />
          <rect x="92" y="160" width="16" height="22" rx="8" fill={body} />
          <ellipse cx="100" cy="188" rx="40" ry="10" fill={body} />
          <rect x="68" y="20" width="64" height="118" rx="32" fill={body} />
          {[45, 62, 79, 96, 113].map((y, i) => (
            <path key={i} d={`M74 ${y} Q100 ${y + 6} 126 ${y}`} stroke="#000" strokeOpacity="0.22" strokeWidth="3" fill="none" />
          ))}
          <ellipse cx="86" cy="48" rx="9" ry="22" fill={gloss} opacity="0.8" />
          {wrinkle('M120 40 Q114 70 122 100')}
        </g>
      );
      break;
    case 'vinyl':
      content = (
        <g filter={`url(#s${uid})`}>
          <circle cx="100" cy="100" r="84" fill={body} />
          {[72, 60, 48].map((r) => (
            <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="2" />
          ))}
          <circle cx="100" cy="100" r="28" fill={material === 'chrome' ? '#e1121b' : '#e9e7e2'} />
          <circle cx="100" cy="100" r="5" fill="#111" />
          <path d="M40 70 Q60 30 105 24" stroke="#fff" strokeOpacity="0.85" strokeWidth="9" strokeLinecap="round" fill="none" />
          {wrinkle('M140 150 Q160 130 168 100')}
        </g>
      );
      break;
    case 'headphones':
      content = (
        <g filter={`url(#s${uid})`}>
          <path d="M40 120 Q40 30 100 30 Q160 30 160 120" fill="none" stroke={body} strokeWidth="18" strokeLinecap="round" />
          <rect x="22" y="100" width="44" height="72" rx="22" fill={body} />
          <rect x="134" y="100" width="44" height="72" rx="22" fill={body} />
          <ellipse cx="36" cy="122" rx="7" ry="16" fill={gloss} opacity="0.85" />
          <ellipse cx="148" cy="122" rx="7" ry="16" fill={gloss} opacity="0.85" />
          <path d="M62 44 Q80 34 100 34" stroke="#fff" strokeOpacity="0.8" strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
      );
      break;
    case 'cloud':
      content = (
        <g filter={`url(#s${uid})`}>
          <path
            d="M48 150 Q14 150 18 118 Q22 88 54 92 Q58 52 98 54 Q134 52 142 86 Q182 82 184 118 Q186 150 152 150 Z"
            fill={body}
          />
          <ellipse cx="80" cy="80" rx="22" ry="12" fill={gloss} opacity="0.85" />
          {wrinkle('M60 120 Q72 112 86 122', 1)}
          {wrinkle('M120 110 Q134 104 146 116', 2)}
        </g>
      );
      break;
    case 'note':
      content = (
        <g filter={`url(#s${uid})`}>
          <rect x="112" y="30" width="18" height="120" rx="9" fill={body} />
          <path d="M120 32 Q170 46 164 96 Q150 70 124 66 Z" fill={body} />
          <ellipse cx="96" cy="152" rx="38" ry="28" transform="rotate(-20 96 152)" fill={body} />
          <ellipse cx="82" cy="140" rx="12" ry="7" transform="rotate(-20 82 140)" fill={gloss} opacity="0.9" />
          <rect x="116" y="38" width="5" height="60" rx="2.5" fill="#fff" opacity="0.6" />
        </g>
      );
      break;
    case 'shard':
      content = (
        <g filter={`url(#s${uid})`}>
          <path d="M100 18 L162 86 L118 182 L42 120 Z" fill={body} />
          <path d="M100 18 L118 182" stroke="#000" strokeOpacity="0.2" strokeWidth="2" />
          <path d="M100 30 L64 112" stroke="#fff" strokeOpacity="0.8" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
      break;
  }

  return (
    <svg viewBox="0 0 200 200" className={className} style={style} aria-hidden="true">
      {defs}
      {content}
    </svg>
  );
}
