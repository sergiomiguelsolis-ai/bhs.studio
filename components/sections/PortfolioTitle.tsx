'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { portfolio } from '@/data/studio';

/** "SESIONES" — letras que caen girando en 3D, rebotan y se nivelan (se repite cada vez que entras a la sección) */
export default function PortfolioTitle() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const chars = gsap.utils.toArray<HTMLElement>('.pt-char');
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 70%', toggleActions: 'restart none restart none' } });
      tl.from(chars, {
        y: () => -gsap.utils.random(300, 600),
        rotationX: () => gsap.utils.random(-180, 180),
        rotationZ: () => gsap.utils.random(-60, 60),
        opacity: 0,
        duration: 1.4,
        ease: 'bounce.out',
        stagger: { each: 0.06, from: 'random' },
      })
        // quedan un poco desalineadas…
        .to(chars, { y: () => gsap.utils.random(-14, 14), rotationZ: () => gsap.utils.random(-6, 6), duration: 0.4, ease: 'power2.out' }, '-=0.3')
        // …y luego se nivelan
        .to(chars, { y: 0, rotationZ: 0, duration: 1, ease: 'elastic.out(1, 0.45)', stagger: 0.03 });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="sesiones" className="section-dark relative z-10 overflow-hidden px-5 pb-10 pt-4 md:px-12 md:pt-16">
      <p className="mono mb-6 text-muted">{portfolio.eyebrow}</p>
      <h2 className="flex justify-center font-display text-[15vw] leading-none tracking-[-0.03em] md:text-[13vw]" style={{ perspective: 800 }} aria-label={portfolio.title}>
        {portfolio.title.split('').map((c, i) => (
          <span key={i} className="pt-char foil-red-flow inline-block" style={{ animationDelay: `${-i * 0.45}s` }} aria-hidden>
            {c}
          </span>
        ))}
      </h2>
    </section>
  );
}
