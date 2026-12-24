'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { packages, Package } from '@/data/studio';
import { whatsappLink } from '@/lib/whatsapp';
import { whatsappMessages } from '@/data/studio';
import EchoText from '@/components/ui/EchoText';
import Odometer from '@/components/ui/Odometer';
import { sound } from '@/lib/sound';
import Quote from '@/components/sections/Quote';

function Card({ p }: { p: Package }) {
  const ref = useRef<HTMLDivElement>(null);

  const enter = () => {
    sound?.pop();
    if (prefersReducedMotion()) return;
    gsap.to(ref.current, { y: -8, scale: 1.03, duration: 0.8, ease: 'elastic.out(1, 0.45)' });
  };
  const leave = () => {
    gsap.to(ref.current, { y: 0, scale: 1, duration: 0.6, ease: 'power3.out' });
  };

  const featured = p.featured;
  return (
    <div className="pk-card relative w-[82vw] shrink-0 snap-center sm:w-[60vw] md:w-auto" onMouseEnter={enter} onMouseLeave={leave}>
      <div
        ref={ref}
        className={`relative flex h-full flex-col rounded-card border p-6 md:p-7 ${featured ? 'border-paper bg-paper text-ink' : 'border-line bg-surface text-light'}`}
      >
        <div className="mb-10 flex items-center justify-between gap-2">
          <p className="mono">{p.name}</p>
          {p.badge && <span className="mono rounded-full bg-red px-3 py-1 text-paper">{p.badge}</span>}
        </div>
        <p className={`text-[14px] ${featured ? 'text-ink/70' : 'text-muted'}`}>{p.subtitle}</p>
        <div className="mb-8 mt-3 flex flex-wrap items-baseline gap-x-2">
          <Odometer value={p.price} className="font-display text-[42px] tracking-[-0.03em] md:text-[2.6vw]" echo={false} />
          {p.unit && <span className="mono opacity-70">{p.unit}</span>}
        </div>
        <ul className={`mb-10 flex-1 border-t ${featured ? 'border-ink/15' : 'border-line'}`}>
          {p.includes.map((it) => (
            <li key={it} className={`border-b py-3 text-[13px] ${featured ? 'border-ink/15' : 'border-line'}`}>
              {it}
            </li>
          ))}
        </ul>
        <a
          href={whatsappLink(whatsappMessages.package(p.name))}
          target="_blank"
          rel="noopener"
          className={`mono inline-flex justify-center rounded-full px-5 py-3 transition-colors duration-300 ${
            featured ? 'bg-ink text-paper hover:bg-red' : 'border border-[#444] hover:border-red hover:bg-red'
          }`}
        >
          {p.cta}
        </a>
      </div>
    </div>
  );
}

/** (04) Paquetes y precios */
export default function Packages() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.pk-card', { scale: 0.85, opacity: 0, duration: 1.4, ease: 'elastic.out(1, 0.5)', stagger: 0.1, scrollTrigger: { trigger: '.pk-row', start: 'top 85%', once: true } });
      gsap.from('.pk-extra', { y: 14, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '.pk-extras', start: 'top 92%', once: true } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="paquetes" className="section-dark relative z-10 py-16 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 md:px-12">
        <p className="mono mb-8 text-muted">{packages.eyebrow}</p>
        <EchoText lines={packages.headline} className="max-w-[14ch] font-display text-[12vw] leading-[0.95] tracking-[-0.03em] text-light md:text-[5vw]" ghostClassName="text-light" />
      </div>
      <div className="pk-row no-scrollbar mt-16 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 pt-12 md:mx-auto md:grid md:max-w-[1400px] md:grid-cols-3 md:overflow-visible md:px-12">
        {packages.items.map((p) => (
          <Card key={p.name} p={p} />
        ))}
      </div>
      <div className="mx-auto mt-12 max-w-[1400px] px-5 md:px-12">
        <div className="pk-extras flex flex-wrap gap-3">
          {packages.extras.map((e) => (
            <span key={e} className="pk-extra mono rounded-full border border-[#444] px-4 py-2 text-light">
              {e}
            </span>
          ))}
        </div>
        <p className="mt-6 text-[13px] text-muted">{packages.note}</p>
      </div>
      <Quote />
    </section>
  );
}
