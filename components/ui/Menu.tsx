'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { nav } from '@/data/studio';
import { routes } from '@/lib/routes';
import { whatsappLink } from '@/lib/whatsapp';

const LINKS = [
  ...nav,
  { label: 'SESIONES', href: '#sesiones' },
  { label: 'BEATS', href: routes.beats },
  { label: 'PREGUNTAS', href: '#preguntas' },
  { label: 'CONTACTO', href: '#contacto' },
];

/** Botón "MENÚ ↗" fijo + overlay de navegación */
export default function Menu() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const items = el.querySelectorAll('.menu-item');
    if (open) {
      gsap.set(el, { display: 'flex' });
      gsap.fromTo(el, { clipPath: 'circle(0% at 100% 0%)' }, { clipPath: 'circle(150% at 100% 0%)', duration: 0.9, ease: 'power3.inOut' });
      gsap.fromTo(items, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.25 });
    } else {
      gsap.to(el, { clipPath: 'circle(0% at 100% 0%)', duration: 0.6, ease: 'power3.inOut', onComplete: () => { gsap.set(el, { display: 'none' }); } });
    }
  }, [open]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const t = () => setOpen((v) => !v);
    window.addEventListener('keydown', k);
    window.addEventListener('bh:menu', t);
    return () => {
      window.removeEventListener('keydown', k);
      window.removeEventListener('bh:menu', t);
    };
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`mono fixed right-4 top-4 z-[85] rounded-full px-4 py-2 transition-all duration-500 md:right-8 md:top-8 ${
          scrolled || open ? 'translate-y-0 bg-black/70 text-light opacity-100 backdrop-blur-md' : 'pointer-events-none -translate-y-4 opacity-0'
        }`}
      >
        {open ? 'CERRAR ✕' : 'MENÚ ↗'}
      </button>
      <div
        ref={panel}
        className="fixed inset-0 z-[84] hidden flex-col justify-between bg-red px-6 pb-8 pt-24 text-paper md:px-12"
        onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
      >
        <nav className="flex flex-col">
          {LINKS.map((l) => (
            <a key={l.label} href={l.href} className="block overflow-hidden font-display text-[13vw] leading-[0.9] tracking-[-0.04em] md:text-[7vw]">
              <span className="menu-item block transition-transform duration-500 hover:translate-x-4">{l.label}</span>
            </a>
          ))}
        </nav>
        <div className="mono flex flex-wrap justify-between gap-4">
          <a href={whatsappLink()} target="_blank" rel="noopener" className="underline-offset-4 hover:underline">
            RESERVA POR WHATSAPP →
          </a>
          <span>BEACH HOUSE STUDIO</span>
        </div>
      </div>
    </>
  );
}
