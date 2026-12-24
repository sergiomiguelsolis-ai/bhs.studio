'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';

type Props = {
  value: string;
  className?: string;
  /** Mostrar eco fantasma mientras ruedan */
  echo?: boolean;
  start?: string;
  delay?: number;
};

/**
 * Rueda de odómetro: cada dígito es una columna 0–9 (repetida 2 veces)
 * que rueda hasta su valor. Los caracteres no numéricos se muestran fijos,
 * así "$[PRECIO]" se ve tal cual hasta que pongas el número real.
 */
export default function Odometer({ value, className = '', echo = true, start = 'top 85%', delay = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const chars = value.split('');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cols = el.querySelectorAll<HTMLElement>('.odo-col');
    const ghosts = el.querySelectorAll<HTMLElement>('.odo-ghost');
    if (!cols.length) return;
    if (prefersReducedMotion()) {
      cols.forEach((c) => gsap.set(c, { yPercent: -(Number(c.dataset.digit) + 10) * 5 }));
      gsap.set(ghosts, { autoAlpha: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay, scrollTrigger: { trigger: el, start, once: true } });
      cols.forEach((c, i) => {
        // 20 celdas: cada una = 5% de la columna
        tl.fromTo(c, { yPercent: 0 }, { yPercent: -(Number(c.dataset.digit) + 10) * 5, duration: 1.6, ease: 'power4.out' }, i * 0.1);
      });
      tl.fromTo(ghosts, { opacity: (i) => (i % 2 ? 0.15 : 0.35) }, { opacity: 0, duration: 1.4, ease: 'power2.out' }, 0.3);
    }, el);
    return () => ctx.revert();
  }, [value, start, delay]);

  return (
    <span ref={ref} className={`relative inline-flex leading-none tabular-nums ${className}`} aria-label={value}>
      {chars.map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} className="relative inline-block h-[1em] overflow-hidden" aria-hidden>
            <span className="invisible">0</span>
            <span className="odo-col absolute inset-x-0 top-0 flex flex-col items-center" data-digit={ch}>
              {Array.from({ length: 20 }).map((_, n) => (
                <span key={n} className="block h-[1em] text-center">
                  {n % 10}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden>
            {ch}
          </span>
        )
      )}
      {echo &&
        [0.35, 0.7].map((o, gi) => (
          <span
            key={gi}
            aria-hidden
            className="odo-ghost pointer-events-none absolute inset-x-0 top-0 whitespace-nowrap text-center"
            style={{ transform: `translateY(${o}em)`, opacity: 0 }}
          >
            {value}
          </span>
        ))}
    </span>
  );
}
