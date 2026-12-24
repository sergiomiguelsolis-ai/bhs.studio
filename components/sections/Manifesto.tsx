'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { manifesto } from '@/data/studio';

/**
 * (01) Manifiesto — centrado; el texto se va tornando rojo al hacer scroll.
 * Los objetos 3D (Y2K) se agregarán aquí cuando estén listos.
 */
export default function Manifesto() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // palabra por palabra: de blanco a rojo conforme se hace scroll
      // la entrada (fade + desplazamiento) la controla el zoom del Hero; aquí solo el rojo
      gsap.fromTo(
        '.mf-word',
        { color: '#EDEDED' },
        { color: '#E1121B', stagger: 0.1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom 25%', scrub: true } }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="manifiesto" className="mf-overlap section-dark relative z-10 flex min-h-[100svh] items-center justify-center overflow-hidden px-5 py-16 md:px-12">
      {/* Espacio reservado para los objetos 3D */}
      <div className="mf-inner relative z-10 mx-auto w-full max-w-[1400px] text-center">
        <p className="mono mb-8 text-muted">{manifesto.eyebrow}</p>
        <h2 className="mf-head font-display text-[9vw] leading-[1.0] tracking-[-0.02em] text-light md:text-[4.5vw]" aria-label={manifesto.lines.join(' ')}>
          {manifesto.lines.map((line, li) => (
            <span key={li} className="block overflow-hidden pb-[0.06em]" aria-hidden>
              <span className="mf-line block">
                {line.split(' ').map((w, wi) => (
                  <span key={wi} className="mf-word">
                    {w}
                    {wi < line.split(' ').length - 1 ? ' ' : ''}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
