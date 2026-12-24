'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { sound } from '@/lib/sound';

/**
 * Cursor: punto pequeño que se infla (scale 1→3) sobre links, imágenes y botones.
 * mix-blend-mode: difference. Sobre un proyecto ([data-cursor="play"]) muestra "▶ ESCUCHAR".
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled || !dot.current || !label.current) return;
    document.documentElement.classList.add('has-cursor');
    const xTo = gsap.quickTo([dot.current, label.current], 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo([dot.current, label.current], 'y', { duration: 0.35, ease: 'power3.out' });
    let current: Element | null = null;

    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      // en el hero la mancha de tinta es el cursor: ocultamos el punto (salvo sobre links y botones)
      const inHero = !!(e.target as HTMLElement).closest('[data-cursor-hide]');
      const overUi = !!(e.target as HTMLElement).closest('a, button');
      gsap.set(dot.current, { autoAlpha: inHero && !overUi ? 0 : 1 });
      const t = (e.target as HTMLElement).closest('a, button, img, [data-cursor]');
      if (t === current) return;
      current = t;
      const mode = t?.getAttribute('data-cursor');
      if (mode === 'play') {
        gsap.to(dot.current, { scale: 0, duration: 0.3 });
        gsap.to(label.current, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'elastic.out(1,0.45)' });
      } else if (t) {
        gsap.to(dot.current, { scale: 3, duration: 0.6, ease: 'elastic.out(1,0.45)' });
        gsap.to(label.current, { autoAlpha: 0, scale: 0.6, duration: 0.2 });
        sound?.pop();
      } else {
        gsap.to(dot.current, { scale: 1, duration: 0.4, ease: 'power3.out' });
        gsap.to(label.current, { autoAlpha: 0, scale: 0.6, duration: 0.2 });
      }
    };
    window.addEventListener('pointermove', move);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div
        ref={dot}
        className="pointer-events-none fixed left-0 top-0 z-[100] -ml-[5px] -mt-[5px] h-[10px] w-[10px] rounded-full bg-white mix-blend-difference"
      />
      <div
        ref={label}
        className="pointer-events-none invisible fixed left-0 top-0 z-[100] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-red px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-paper opacity-0"
      >
        ▶ ESCUCHAR
      </div>
    </>
  );
}
