'use client';
import { useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { faq } from '@/data/studio';
import EchoText from '@/components/ui/EchoText';

function Item({ q, a, i }: { q: string; a: string; i: number }) {
  const [open, setOpen] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const plus = useRef<HTMLSpanElement>(null);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    const el = body.current!;
    const reduced = prefersReducedMotion();
    gsap.to(plus.current, { rotation: next ? 45 : 0, duration: reduced ? 0 : 0.9, ease: 'elastic.out(1, 0.45)' });
    if (next) {
      gsap.set(el, { height: 'auto' });
      gsap.from(el, { height: 0, duration: reduced ? 0 : 0.6, ease: 'expo.out' });
      gsap.fromTo(el.firstElementChild, { clipPath: 'inset(0 0 100% 0)', y: 12 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: reduced ? 0 : 0.8, ease: 'expo.out' });
    } else {
      gsap.to(el, { height: 0, duration: reduced ? 0 : 0.4, ease: 'power3.inOut' });
    }
  };

  return (
    <li className={`faq-card overflow-hidden rounded-card border transition-colors duration-500 ${open ? 'border-red bg-red text-paper' : 'border-red/40 bg-[#1a0507]/80 text-light hover:border-red hover:bg-[#2a070a]'}`}>
      <button onClick={toggle} aria-expanded={open} aria-controls={`faq-${i}`} className="flex w-full items-center justify-between gap-6 px-6 py-6 text-left text-[17px] md:px-8 md:text-[20px]">
        <span className="flex items-baseline gap-4">
          <span className={`mono ${open ? 'text-paper/70' : 'text-red'}`}>{String(i + 1).padStart(2, '0')}</span>
          <span>{q}</span>
        </span>
        <span ref={plus} className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-sans text-[26px] font-light leading-none ${open ? 'bg-paper text-red' : 'bg-red text-paper'}`} aria-hidden>
          +
        </span>
      </button>
      <div ref={body} id={`faq-${i}`} className="h-0 overflow-hidden">
        <p className="px-6 pb-7 text-[15px] leading-relaxed text-paper/90 md:px-8 md:pl-[4.6rem]">{a}</p>
      </div>
    </li>
  );
}

/** (05) Preguntas frecuentes */
export default function FAQ() {
  return (
    <section id="preguntas" className="section-dark relative z-10 px-5 py-16 md:px-12 md:py-28">
      <div className="mx-auto flex max-w-[900px] flex-col items-center gap-14">
        <div className="text-center">
          <p className="mono mb-8 text-muted">{faq.eyebrow}</p>
          <EchoText lines={faq.headline} className="font-display text-[11vw] leading-[0.95] tracking-[-0.03em] text-light md:text-[4.4vw]" ghostClassName="text-light" />
        </div>
        <ul className="faq-list flex w-full flex-col gap-3">
          {faq.items.map((it, i) => (
            <Item key={it.q} {...it} i={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
