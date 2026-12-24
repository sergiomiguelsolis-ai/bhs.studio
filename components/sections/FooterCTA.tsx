'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { contact, footer } from '@/data/studio';
import { whatsappLink, mailLink, isPlaceholder } from '@/lib/whatsapp';
import EchoText from '@/components/ui/EchoText';

/** CTA final + wordmark iridiscente inflado cortado por el borde */
export default function FooterCTA() {
  const ref = useRef<HTMLElement>(null);
  const mark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const letters = gsap.utils.toArray<HTMLElement>('.ft-letter');
      gsap.from(letters, {
        yPercent: 80,
        scale: 0.2,
        opacity: 0,
        duration: 1.6,
        ease: 'elastic.out(1, 0.45)',
        stagger: 0.08,
        scrollTrigger: { trigger: mark.current, start: 'top bottom', once: true },
        onComplete: () => {
          // en reposo respiran
          gsap.to(letters, { scaleY: 1.02, transformOrigin: '50% 100%', duration: 1.8, yoyo: true, repeat: -1, ease: 'power3.inOut', stagger: 0.1 });
        },
      });
      gsap.from('.ft-echo', { y: 0, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: mark.current, start: 'top bottom', once: true } });
    }, ref);

    // se inclinan siguiendo el mouse
    const rx = gsap.quickTo('.ft-tilt', 'rotationY', { duration: 0.8, ease: 'power3.out' });
    const ry = gsap.quickTo('.ft-tilt', 'rotationX', { duration: 0.8, ease: 'power3.out' });
    const move = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      rx(x * 14);
      ry(-y * 8);
    };
    window.addEventListener('pointermove', move);
    return () => {
      window.removeEventListener('pointermove', move);
      ctx.revert();
    };
  }, []);

  const social = (href: string) => (isPlaceholder(href) ? '#contacto' : href);

  return (
    <footer ref={ref} id="contacto" className="section-dark relative z-10 overflow-hidden pt-32 md:pt-44">
      <div className="mx-auto max-w-[1400px] px-5 md:px-12">
        <EchoText lines={footer.lines} className="font-display text-[10vw] leading-[1] tracking-[-0.03em] text-light md:text-[5vw]" ghostClassName="text-light" />
        <div className="mt-12 flex flex-wrap gap-3">
          <a href={whatsappLink()} target="_blank" rel="noopener" className="mono rounded-full border border-[#444] px-5 py-3 text-light transition-colors hover:border-red hover:bg-red">
            {footer.whatsappCta}
          </a>
          <a href={mailLink()} className="mono rounded-full border border-[#444] px-5 py-3 text-light transition-colors hover:border-red hover:bg-red">
            {footer.emailCta}
          </a>
        </div>
        <div className="mt-20 grid grid-cols-1 gap-8 border-t border-line pt-8 md:grid-cols-3">
          <ul className="mono flex flex-wrap gap-x-6 gap-y-2 text-light">
            {contact.socials.map((s) => (
              <li key={s.label}>
                <a href={social(s.href)} target={isPlaceholder(s.href) ? undefined : '_blank'} rel="noopener" className="hover:text-red">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
          <p className="mono text-muted md:text-center">
            {contact.address} · {contact.hours}
          </p>
          <p className="mono text-muted md:text-right">{footer.legal}</p>
        </div>
      </div>

      {/* Wordmark gigante, cortado por el borde inferior */}
      <div ref={mark} className="relative mt-16 select-none" style={{ perspective: 1000 }} aria-hidden>
        <div className="ft-tilt relative -mb-[1.8vw] whitespace-nowrap text-center font-display text-[7.9vw] leading-[0.8] tracking-[-0.05em]">
          <span className="ft-echo absolute inset-x-0 top-0 translate-y-[0.12em] text-red/15">{footer.wordmark}</span>
          {footer.wordmark.split('').map((c, i) => (
            <span key={i} className="ft-letter foil-red-flow relative inline-block">
              {c === ' ' ? ' ' : c}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
