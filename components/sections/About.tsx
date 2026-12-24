'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { gallery, testimonials } from '@/data/studio';
import EchoText from '@/components/ui/EchoText';
import StudioCarousel from '@/components/ui/StudioCarousel';

/** Testimonios de artistas + galería 3D del estudio */
export default function About() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // misma entrada que las tarjetas de paquetes
      gsap.from('.ts-card', { scale: 0.9, opacity: 0, duration: 1.4, ease: 'elastic.out(1, 0.5)', stagger: 0.1, scrollTrigger: { trigger: '.ts-row', start: 'top 85%', once: true } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="estudio" className="fc-next section-dark relative z-20 px-5 py-16 md:px-12 md:py-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="text-center">
          <p className="mono mb-8 text-muted">{testimonials.eyebrow}</p>
          <EchoText lines={testimonials.headline} className="mx-auto max-w-[18ch] font-display text-[11vw] leading-[0.95] tracking-[-0.03em] text-light md:text-[4.4vw]" ghostClassName="text-light" />
        </div>
        <ul className="ts-row mt-16 grid grid-cols-1 gap-4 md:grid-cols-2">
          {testimonials.items.map((t, i) => (
            <li key={i} className={`ts-card ${i === testimonials.items.length - 1 && testimonials.items.length % 2 === 1 ? 'md:col-span-2' : ''} flex flex-col justify-between gap-10 rounded-card border border-line bg-surface/80 p-7 backdrop-blur md:p-8`}>
              <div>
                <span className="font-display text-[56px] leading-[0.6] text-red" aria-hidden>
                  “
                </span>
                <blockquote className="mt-4 text-[17px] leading-relaxed text-light md:text-[18px]">{t.quote}</blockquote>
              </div>
              <div className="border-t border-line pt-5">
                <p className="font-display text-[18px] text-light">{t.name}</p>
                <p className="mono mt-1 text-red">{t.project}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="mx-auto mt-32 max-w-[1400px] md:mt-40">
        <p className="mono mb-2 text-center text-muted">{gallery.eyebrow}</p>
        <StudioCarousel />
      </div>
    </section>
  );
}
