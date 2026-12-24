'use client';
import { ElementType, useRef } from 'react';
import { useEchoText, EchoOptions } from '@/hooks/useEchoText';

type Props = {
  lines: string[] | string;
  as?: ElementType;
  className?: string;
  ghostClassName?: string;
  /** Número de copias fantasma (1–2) */
  ghosts?: 1 | 2;
  options?: EchoOptions;
  /** Elemento extra al final de la última línea (p. ej. cursor) */
  trailing?: React.ReactNode;
};

const GHOSTS = [
  { offset: '0.35em', opacity: 0.35 },
  { offset: '0.7em', opacity: 0.15 },
];

/** Titular con eco fantasma. Usa el hook useEchoText. */
export default function EchoText({ lines, as: Tag = 'h2', className = '', ghostClassName = '', ghosts = 2, options, trailing }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEchoText(ref, options);
  const arr = Array.isArray(lines) ? lines : lines.split(' / ');

  return (
    <Tag ref={ref} className={className} aria-label={arr.join(' ')}>
      {arr.map((line, i) => (
        <span key={i} className="echo-line relative block" aria-hidden="true">
          {GHOSTS.slice(0, ghosts).map((g, gi) => (
            <span
              key={gi}
              className={`echo-ghost pointer-events-none absolute inset-x-0 top-0 block select-none ${ghostClassName}`}
              data-offset={g.offset}
              data-opacity={g.opacity}
              style={{ transform: `translateY(${g.offset})`, opacity: g.opacity }}
            >
              {line}
            </span>
          ))}
          <span className="echo-clip block overflow-hidden pb-[0.08em] -mb-[0.08em]">
            <span className="echo-main block">
              {line}
              {i === arr.length - 1 && trailing}
            </span>
          </span>
        </span>
      ))}
    </Tag>
  );
}
