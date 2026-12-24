'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { services } from '@/data/studio';
import EchoText from '@/components/ui/EchoText';
import { sound } from '@/lib/sound';

/** (03) Servicios */
export default function Services() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.sv-item', { y: 20, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.sv-list', start: 'top 85%', once: true } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="servicios" className="section-dark relative z-10 px-5 py-32 md:px-12 md:py-44">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-14 md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="mono mb-8 text-muted">{services.eyebrow}</p>
          <EchoText lines={services.headline} className="font-display text-[12vw] leading-[0.95] tracking-[-0.03em] text-light md:text-[5vw]" ghostClassName="text-light" />
        </div>
        <div className="md:col-span-5 md:col-start-8 md:pt-16">
          <ul className="sv-list border-t border-line">
            {services.list.map((s, i) => (
              <li key={s} className="sv-item group border-b border-line" onMouseEnter={() => sound?.pop()}>
                <div className="flex items-center gap-3 py-5 text-[15px] text-light md:text-[13px]">
                  <span className="mono w-6 text-muted">{String(i + 1).padStart(2, '0')}</span>
                  <span className="balloon h-3 w-3 scale-0 rounded-full transition-transform duration-700 ease-[cubic-bezier(.34,1.8,.5,1)] group-hover:scale-100" aria-hidden />
                  <span className="transition-transform duration-500 ease-soft group-hover:translate-x-2">{s}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="mono mt-8 normal-case tracking-normal text-muted">{services.footnote}</p>
        </div>
      </div>
    </section>
  );
}
