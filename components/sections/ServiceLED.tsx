'use client';
/**
 * (03) Servicios: letrero LED con barra de progreso circular.
 * Ligado al scroll: el anillo de segmentos LED se llena a lo largo de toda la lista,
 * los títulos suben en columna (el activo brilla, los vecinos se atenúan) y el icono
 * de matriz de puntos se transforma en el del servicio activo.
 * Anillo basado en AnimShelf · https://animshelf.dev/components/circular-progress/ · MIT
 * Transformación de puntos inspirada en AnimShelf · https://animshelf.dev/motion/pixel-transition/ · MIT
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollTrigger } from '@/lib/gsap';
import { serviceDial, ServiceIcon } from '@/data/studio';
import { sound } from '@/lib/sound';
import { routes } from '@/lib/routes';

const G = 16; // matriz de 16 × 16 LEDs
const SEGMENTS = 72; // segmentos del anillo

type Grid = boolean[];
const raster = (draw: (on: (x: number, y: number) => void) => void): Grid => {
  const g: Grid = Array(G * G).fill(false);
  draw((x, y) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi >= 0 && xi < G && yi >= 0 && yi < G) g[yi * G + xi] = true;
  });
  return g;
};
const line = (on: (x: number, y: number) => void, x0: number, y0: number, x1: number, y1: number) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 || 1;
  for (let i = 0; i <= n; i++) on(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
};
const rect = (on: (x: number, y: number) => void, x0: number, y0: number, x1: number, y1: number, fill = true) => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (fill || x === x0 || x === x1 || y === y0 || y === y1) on(x, y);
};

const ICONS: Record<ServiceIcon, Grid> = {
  // micrófono de condensador con soporte
  mic: raster((on) => {
    rect(on, 6, 1, 9, 1);
    rect(on, 5, 2, 10, 7, false);
    line(on, 5, 4, 10, 4);
    line(on, 5, 6, 10, 6);
    line(on, 3, 5, 3, 8);
    line(on, 12, 5, 12, 8);
    on(4, 9);
    on(11, 9);
    line(on, 5, 10, 10, 10);
    rect(on, 7, 11, 8, 12);
    line(on, 4, 13, 11, 13);
  }),
  // controlador de pads 3 × 3
  pads: raster((on) => {
    rect(on, 0, 0, 15, 15, false);
    [2, 7, 11].forEach((py) => [2, 7, 11].forEach((px) => rect(on, px, py, px + 2, py + 2)));
  }),
  // tres faders de consola
  faders: raster((on) => {
    [3, 8, 12].forEach((x) => line(on, x, 1, x, 14));
    rect(on, 2, 9, 4, 11);
    rect(on, 7, 3, 9, 5);
    rect(on, 11, 6, 13, 8);
    line(on, 0, 15, 15, 15);
  }),
  // vúmetro con aguja
  master: raster((on) => {
    const cx = 7.5;
    const cy = 12;
    for (let a = 200; a <= 340; a += 4) {
      const t = (a * Math.PI) / 180;
      on(cx + Math.cos(t) * 7, cy + Math.sin(t) * 7);
    }
    [215, 240, 270, 300, 325].forEach((a) => {
      const t = (a * Math.PI) / 180;
      on(cx + Math.cos(t) * 5.6, cy + Math.sin(t) * 5.6);
    });
    const t = (300 * Math.PI) / 180;
    line(on, cx, cy, cx + Math.cos(t) * 6, cy + Math.sin(t) * 6);
    rect(on, 7, 12, 8, 13);
    line(on, 1, 15, 14, 15);
  }),
  // portada: cuadro con sol y montañas
  cover: raster((on) => {
    rect(on, 0, 0, 15, 15, false);
    rect(on, 10, 3, 12, 5);
    on(11, 2);
    on(13, 4);
    on(11, 6);
    on(9, 4);
    line(on, 1, 13, 5, 7);
    line(on, 5, 7, 9, 12);
    line(on, 8, 11, 10, 9);
    line(on, 10, 9, 14, 13);
  }),
};

export default function ServiceLED() {
  const ref = useRef<HTMLElement>(null);
  const ringRef = useRef<SVGGElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const N = serviceDial.items.length;
  // retraso aleatorio (pero estable) por LED para la transformación
  const delays = useMemo(() => Array.from({ length: G * G }, (_, i) => ((i * 7919) % 97) / 97), []);

  // El scroll manda: el anillo se llena a lo largo de toda la lista y los títulos suben en columna.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const segs = ringRef.current ? (Array.from(ringRef.current.children) as SVGElement[]) : [];
    const rows = listRef.current ? (Array.from(listRef.current.children) as HTMLElement[]) : [];
    const update = (p: number) => {
      const lit = Math.round(p * SEGMENTS);
      segs.forEach((sg, i) => sg.classList.toggle('on', i < lit));
      // cada servicio se queda quieto un buen tramo y solo se mueve en la transición
      const raw = p * (N - 1);
      const base = Math.min(N - 2, Math.floor(raw));
      const t = raw - base;
      const k = Math.min(1, Math.max(0, (t - 0.32) / 0.36));
      const f = base + k * k * (3 - 2 * k); // posición en la lista con pausas
      const rowH = rows[0]?.offsetHeight ?? 160;
      if (listRef.current) listRef.current.style.transform = `translate3d(0, ${-f * rowH - rowH / 2}px, 0)`;
      rows.forEach((r, i) => {
        const d = Math.abs(i - f);
        r.style.opacity = String(Math.max(0.14, 1 - d * 0.62));
        const info = r.querySelector<HTMLElement>('.sl-info');
        if (info) info.style.opacity = String(Math.max(0, 1 - d * 2.2));
      });
      const idx = Math.min(N - 1, Math.round(f));
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
        sound?.pop();
      }
    };
    update(0);
    const st = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (self) => update(self.progress) });
    const onResize = () => update(st.progress);
    window.addEventListener('resize', onResize);
    return () => {
      st.kill();
      window.removeEventListener('resize', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const s = serviceDial.items[active];
  const grid = ICONS[s.icon];
  const cell = 100 / G;

  return (
    <section ref={ref} id="servicios" className="section-dark relative z-10" style={{ height: `${100 + N * 95}svh` }}>
      <div className="sticky top-0 flex h-[100svh] w-full overflow-hidden px-5 md:px-12">
        <p className="mono absolute left-1/2 top-8 -translate-x-1/2 whitespace-nowrap text-muted md:left-12 md:top-10 md:-translate-x-0">{serviceDial.eyebrow}</p>

        <div className="mx-auto grid h-full w-full max-w-[1400px] grid-rows-[auto_1fr] md:grid-cols-12 md:grid-rows-1">
          {/* letrero LED: anillo + icono */}
          <div className="flex items-end justify-center pb-10 pt-16 md:col-span-3 md:col-start-1 md:items-center md:pb-0 md:pt-0">
            <div className="relative aspect-square w-[36vw] max-w-[240px] md:w-[16vw]" role="img" aria-label={`Icono de ${s.name}`}>
              <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
                <g ref={ringRef}>
                  {Array.from({ length: SEGMENTS }, (_, i) => {
                    const a = (i / SEGMENTS) * Math.PI * 2;
                    return (
                      <line
                        key={i}
                        className="led-seg"
                        x1={100 + Math.cos(a) * 86}
                        y1={100 + Math.sin(a) * 86}
                        x2={100 + Math.cos(a) * 97}
                        y2={100 + Math.sin(a) * 97}
                      />
                    );
                  })}
                </g>
              </svg>
              <svg viewBox="0 0 100 100" className="absolute left-1/2 top-1/2 h-[46%] w-[46%] -translate-x-1/2 -translate-y-1/2" aria-hidden>
                {grid.map((on, i) => (
                  <circle
                    key={i}
                    cx={(i % G) * cell + cell / 2}
                    cy={Math.floor(i / G) * cell + cell / 2}
                    r={cell * 0.36}
                    className={`led-dot ${on ? 'on' : ''}`}
                    style={{ transitionDelay: `${Math.round(delays[i] * 380)}ms` }}
                  />
                ))}
              </svg>
              <p className="mono absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-red">
                {String(active + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
              </p>
            </div>
          </div>

          {/* columna de títulos que sube con el scroll */}
          <div className="sl-mask relative overflow-hidden md:col-span-8 md:col-start-5" aria-live="polite">
            <ul ref={listRef} className="absolute left-0 right-0 top-1/2 will-change-transform">
              {serviceDial.items.map((it, i) => (
                <li key={it.name} className="grid h-[250px] grid-cols-1 content-center justify-items-center gap-3 text-center md:h-[24svh] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-center md:justify-items-start md:gap-10 md:text-left">
                  <h3 className={`font-display text-[8.5vw] uppercase leading-[0.92] tracking-[-0.02em] md:text-[clamp(30px,3vw,60px)] ${i === active ? 'led-text' : 'text-light'}`}>{it.name}</h3>
                  <div className="sl-info">
                    <p className="mx-auto max-w-[340px] text-[13px] md:mx-0 leading-relaxed text-light/75 md:text-[14px]">{it.desc}</p>
                    <p className="mt-4 inline-flex items-baseline gap-2 rounded-2xl border border-red/50 bg-red/10 px-4 py-2 shadow-[0_0_24px_rgba(225,18,27,0.25)]">
                      <span className="whitespace-nowrap font-display text-[22px] tracking-[-0.02em] text-red md:text-[1.6vw]">{it.price}</span>
                      <span className="mono text-muted">{it.unit}</span>
                    </p>
                    {it.link && (
                      <a href={it.link.href === 'beats' ? routes.beats : it.link.href} target={it.link.href === 'beats' ? '_blank' : undefined} className="mono mt-3 block text-light underline decoration-red underline-offset-4 hover:text-red">
                        {it.link.label}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
