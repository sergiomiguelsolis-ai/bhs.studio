'use client';
/**
 * Carrusel 3D de la galería del estudio.
 * Basado en AnimShelf · https://animshelf.dev/ui-blocks/carousel-3d/ · MIT
 * (mikky-creative-toolkit: animshelf/carousel-3d, aprobado para beach-house-studio).
 * Misma mecánica: cilindro con rotateY + translateZ, transición .8s cubic-bezier(.22,.61,.36,1),
 * opacidad por distancia al frente, autoplay cada 3.2 s que se pausa con hover, arrastre de 40 px, flechas y teclado.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { gallery } from '@/data/studio';

export default function StudioCarousel() {
  const items = gallery.items;
  const n = items.length;
  const theta = 360 / n;
  const root = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const [size, setSize] = useState({ pw: 240, ph: 300, radius: 400 });
  const hover = useRef(false);
  const visible = useRef(false);
  const dragX = useRef<number | null>(null);

  // tamaño de paneles y radio según el ancho disponible
  useEffect(() => {
    const layout = () => {
      const W = root.current?.clientWidth || 720;
      const pw = Math.max(170, Math.min(300, W * 0.34));
      const ph = Math.round(pw * 1.25);
      const radius = Math.round(pw / 2 / Math.tan(Math.PI / n)) + Math.round(pw * 0.18);
      setSize({ pw, ph, radius });
    };
    layout();
    window.addEventListener('resize', layout);
    return () => window.removeEventListener('resize', layout);
  }, [n]);

  const go = useCallback((dir: number) => setCur((c) => c + dir), []);
  const goTo = (i: number) =>
    setCur((c) => {
      const m = ((c % n) + n) % n;
      let diff = i - m;
      if (diff > n / 2) diff -= n;
      if (diff < -n / 2) diff += n;
      return c + diff;
    });

  // autoplay: solo si se ve, sin hover y sin "reducir movimiento"
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.2 });
    if (root.current) io.observe(root.current);
    const t = setInterval(() => {
      if (visible.current && !hover.current && !document.hidden) go(1);
    }, 3200);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  }, [go]);

  const m = ((cur % n) + n) % n;
  return (
    <div
      ref={root}
      className="relative mx-auto flex w-full max-w-[900px] flex-col items-center gap-8 py-10 outline-none"
      role="group"
      aria-roledescription="carrusel"
      aria-label="Galería del estudio"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1);
        else if (e.key === 'ArrowRight') go(1);
      }}
      onPointerEnter={() => (hover.current = true)}
      onPointerLeave={() => (hover.current = false)}
    >
      <div className="relative flex w-full justify-center" style={{ perspective: 1200, height: size.ph }}>
        <div
          className="relative"
          style={{
            width: size.pw,
            height: size.ph,
            transformStyle: 'preserve-3d',
            transform: `translateZ(${-size.radius}px) rotateY(${-cur * theta}deg)`,
            transition: 'transform .8s cubic-bezier(.22,.61,.36,1)',
            touchAction: 'pan-y',
          }}
          onPointerDown={(e) => (dragX.current = e.clientX)}
          onPointerUp={(e) => {
            if (dragX.current == null) return;
            const dx = e.clientX - dragX.current;
            dragX.current = null;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }}
        >
          {items.map((it, i) => {
            let d = Math.abs((((i - m) % n) + n) % n);
            if (d > n / 2) d = n - d;
            return (
              <button
                key={it.src}
                type="button"
                aria-label={it.t}
                onClick={() => goTo(i)}
                className="absolute left-0 top-0 overflow-hidden rounded-img border border-white/15 text-left text-paper shadow-[0_30px_60px_-30px_rgba(0,0,0,.8)]"
                style={{
                  width: size.pw,
                  height: size.ph,
                  transform: `rotateY(${i * theta}deg) translateZ(${size.radius}px)`,
                  opacity: d === 0 ? 1 : d === 1 ? 0.5 : 0.15,
                  pointerEvents: d === 0 ? 'auto' : 'none',
                  transition: 'opacity .8s',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.src} alt={it.alt} loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex flex-col p-5">
                  <span className="mono text-paper/80">{it.k}</span>
                  <span className="mt-1 font-display text-[20px] leading-tight">{it.t}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <button type="button" onClick={() => go(-1)} aria-label="Foto anterior" className="absolute left-0 top-[44%] z-10 h-11 w-11 -translate-y-1/2 rounded-full border border-white/15 bg-black/60 text-[22px] text-paper backdrop-blur hover:bg-red md:left-4">
        ‹
      </button>
      <button type="button" onClick={() => go(1)} aria-label="Foto siguiente" className="absolute right-0 top-[44%] z-10 h-11 w-11 -translate-y-1/2 rounded-full border border-white/15 bg-black/60 text-[22px] text-paper backdrop-blur hover:bg-red md:right-4">
        ›
      </button>
      <div className="flex gap-2">
        {items.map((it, i) => (
          <button
            key={it.src}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Ir a ${it.t}`}
            aria-current={i === m}
            className={`h-2 rounded-full transition-all duration-300 ${i === m ? 'w-6 bg-red' : 'w-2 bg-white/25'}`}
          />
        ))}
      </div>
    </div>
  );
}
