'use client';
/**
 * Catálogo de beats (página aparte). Pensado para artistas que no navegan mucho:
 * arriba una repisa de CDs que se desliza con el dedo (o con flechas / teclado); el disco que
 * queda al centro muestra su info, su botón de escuchar y el de apartar por WhatsApp.
 * Abajo, la lista completa y un solo reproductor fijo.
 * Vista previa: MP3 de 60 s en /public/audio/beats.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { beats, brand, contact, whatsappMessages } from '@/data/studio';
import { whatsappLink } from '@/lib/whatsapp';
import { sound } from '@/lib/sound';
import { routes } from '@/lib/routes';

const PREVIEW = 60; // segundos de vista previa (duración de los MP3)
const money = (n: number) => `$${n.toLocaleString('es-MX')}`;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
type Item = (typeof beats.items)[number];
const priceOf = (b: Item) => money(b.price);
const meta = (b: Item) => [b.genre, b.bpm ? `${b.bpm} BPM` : null, b.key].filter(Boolean).join(' · ');

function Cover({ src, className = '' }: { src: string; className?: string }) {
  // portada provisional: foto del estudio en duotono rojo/negro
  return (
    <span className={`bt-cover relative block overflow-hidden bg-red ${className}`}>
      <img src={src} alt="" draggable={false} className="h-full w-full select-none object-cover mix-blend-multiply grayscale contrast-125" loading="lazy" />
    </span>
  );
}

function PlayIcon({ on, className = 'h-4 w-4' }: { on: boolean; className?: string }) {
  return on ? (
    <svg viewBox="0 0 12 12" className={className} aria-hidden>
      <rect x="2" y="1.5" width="2.8" height="9" rx=".6" fill="currentColor" />
      <rect x="7.2" y="1.5" width="2.8" height="9" rx=".6" fill="currentColor" />
    </svg>
  ) : (
    <svg viewBox="0 0 12 12" className={`${className} translate-x-[1px]`} aria-hidden>
      <path d="M2.8 1.4l8 4.6-8 4.6z" fill="currentColor" />
    </svg>
  );
}

/**
 * Repisa de CDs deslizable. La posición es continua (0 … N-1); al soltar se acomoda en el
 * disco más cercano (con inercia). Todo se mueve con transform en rAF, sin re-render de React.
 */
function Shelf({ items, active, onActive }: { items: Item[]; active: number; onActive: (i: number) => void }) {
  const N = items.length;
  const shelf = useRef<HTMLDivElement>(null);
  const cases = useRef<(HTMLDivElement | null)[]>([]);
  const pos = useRef(active);
  const target = useRef(active);
  const last = useRef(active);
  const drag = useRef<{ x: number; start: number; lastX: number; lastT: number; v: number; moved: boolean } | null>(null);
  const raf = useRef(0);

  const paint = useCallback(() => {
    const p0 = pos.current;
    cases.current.forEach((el, i) => {
      if (!el) return;
      const p = i - p0;
      const a = Math.abs(p);
      el.style.transform = `translateX(${p * 58}%) translateZ(${-a * 140}px) rotateY(${Math.max(-1.6, Math.min(1.6, p)) * -18}deg)`;
      el.style.zIndex = String(100 - Math.round(a * 10));
      el.style.opacity = String(Math.max(0, Math.min(1, 2.6 - a)));
    });
    const r = Math.max(0, Math.min(N - 1, Math.round(p0)));
    if (r !== last.current) {
      last.current = r;
      onActive(r);
    }
  }, [onActive, N]);

  const animate = useCallback(() => {
    cancelAnimationFrame(raf.current);
    let t = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - t) / 1000);
      t = now;
      const d = target.current - pos.current;
      pos.current += d * Math.min(1, dt * 9);
      if (Math.abs(d) < 0.001) pos.current = target.current;
      paint();
      if (pos.current !== target.current && !drag.current) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [paint]);

  // cambios desde fuera (lista, flechas)
  useEffect(() => {
    // si el cambio vino de la propia repisa (al deslizar), no se toca
    if (drag.current || active === last.current) return;
    target.current = active;
    last.current = active;
    if (prefersReducedMotion()) {
      pos.current = active;
      paint();
    } else animate();
  }, [active, animate, paint]);

  useEffect(() => {
    paint();
    return () => cancelAnimationFrame(raf.current);
  }, [paint]);

  const unit = () => (shelf.current ? shelf.current.offsetHeight * 0.78 * 0.58 : 200); // px por disco

  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(raf.current);
    drag.current = { x: e.clientX, start: pos.current, lastX: e.clientX, lastT: performance.now(), v: 0, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      shelf.current?.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    d.v = d.v * 0.6 + ((e.clientX - d.lastX) / dt) * 0.4; // px/ms
    d.lastX = e.clientX;
    d.lastT = now;
    let p = d.start - dx / unit();
    // resistencia en las orillas
    if (p < 0) p = p * 0.35;
    if (p > N - 1) p = N - 1 + (p - (N - 1)) * 0.35;
    pos.current = p;
    paint();
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      // toque: si fue sobre un disco de un lado, ese pasa al centro
      const hit = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
      if (hit) {
        const i = Number(hit.dataset.i);
        if (i !== Math.round(pos.current)) {
          target.current = i;
          animate();
          return;
        }
      }
      return;
    }
    const fling = (-d.v * 220) / unit(); // inercia
    target.current = Math.max(0, Math.min(N - 1, Math.round(pos.current + Math.max(-2, Math.min(2, fling)))));
    animate();
  };

  const go = (dir: number) => {
    target.current = Math.max(0, Math.min(N - 1, Math.round(target.current) + dir));
    animate();
  };

  return (
    <div className="relative">
      <div
        ref={shelf}
        className="bt-shelf h-[62vw] max-h-[360px] cursor-grab touch-pan-y select-none outline-none active:cursor-grabbing md:h-[30vw]"
        role="listbox"
        tabIndex={0}
        aria-label="Discos: desliza para escoger un beat"
        aria-activedescendant={`bt-case-${active}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') go(-1);
          if (e.key === 'ArrowRight') go(1);
        }}
      >
        {items.map((b, i) => (
          <div
            key={b.name + i}
            id={`bt-case-${i}`}
            role="option"
            aria-selected={i === active}
            aria-label={b.name}
            data-i={i}
            ref={(el) => {
              cases.current[i] = el;
            }}
            className="bt-case will-change-transform"
          >
            <Cover src={b.cover} className="h-full w-full" />
            <span className="bt-gloss" />
          </div>
        ))}
      </div>
      {/* flechas + puntos */}
      <div className="mt-2 flex items-center justify-center gap-5">
        <button type="button" onClick={() => go(-1)} disabled={active === 0} aria-label="Beat anterior" className="flex h-10 w-10 items-center justify-center rounded-full border border-light/30 text-light transition-opacity hover:border-light disabled:opacity-30">
          ←
        </button>
        {N <= 12 ? (
          <div className="flex gap-2" aria-hidden>
            {items.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? 'w-6 bg-red' : 'w-1.5 bg-light/30'}`} />
            ))}
          </div>
        ) : (
          <span className="mono w-16 text-center text-light/70" aria-hidden>
            {active + 1} / {N}
          </span>
        )}
        <button type="button" onClick={() => go(1)} disabled={active === N - 1} aria-label="Beat siguiente" className="flex h-10 w-10 items-center justify-center rounded-full border border-light/30 text-light transition-opacity hover:border-light disabled:opacity-30">
          →
        </button>
      </div>
    </div>
  );
}

export default function Beats() {
  const ref = useRef<HTMLElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const genres = ['Todos', ...Array.from(new Set(beats.items.map((b) => b.genre)))];
  const [genre, setGenre] = useState('Todos');
  const list = beats.items.map((b, gi) => ({ ...b, gi })).filter((b) => genre === 'Todos' || b.genre === genre);
  const N = list.length;
  const [active, setActive] = useState(Math.floor((N - 1) / 2)); // disco al centro (índice dentro de la lista filtrada)
  const [playing, setPlaying] = useState<number | null>(null);
  const [current, setCurrent] = useState<number | null>(null); // último beat elegido (queda en el reproductor)
  const [elapsed, setElapsed] = useState(0);
  const started = useRef(0);

  const onActive = useCallback((i: number) => {
    setActive(i);
    sound?.pop();
  }, []);

  // la info del disco del centro entra con un pequeño deslizamiento
  useEffect(() => {
    if (!info.current || prefersReducedMotion()) return;
    gsap.fromTo(info.current.children, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'expo.out', stagger: 0.04, overwrite: true });
  }, [active]);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    gsap.fromTo(ref.current.querySelectorAll('.bt-row'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'expo.out', stagger: 0.04, delay: 0.2 });
  }, []);

  // progreso de la vista previa
  useEffect(() => {
    if (playing === null) return;
    let raf = 0;
    const tick = () => {
      const t = (performance.now() - started.current) / 1000;
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, t / PREVIEW)})`;
      setElapsed(Math.min(PREVIEW, t));
      if (t >= PREVIEW) {
        setPlaying(null);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => () => sound?.stopPreview(), []);

  const toggle = (i: number) => {
    if (playing === i) {
      sound?.stopPreview();
      setPlaying(null);
      return;
    }
    sound?.preview(beats.items[i].audio, PREVIEW);
    started.current = performance.now();
    setElapsed(0);
    setCurrent(i);
    setPlaying(i);
  };

  const now = current !== null ? beats.items[current] : null;
  const sel = list[Math.min(active, N - 1)];
  const selOn = playing === sel.gi;
  const pickGenre = (g: string) => {
    const n = beats.items.filter((b) => g === 'Todos' || b.genre === g).length;
    setGenre(g);
    setActive(Math.floor((n - 1) / 2));
  };

  return (
    <section ref={ref} id="beats" className="relative z-10 overflow-x-clip pb-40">
      {/* encabezado */}
      <header className="flex items-center justify-between px-5 py-5 md:px-12">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-light/80 font-display text-[15px] text-light">{brand.logo}</span>
          <span className="font-display text-[15px] leading-[1.05] text-light">
            BEACH HOUSE
            <br />
            STUDIO
          </span>
        </div>
        <div className="flex items-center gap-6">
          <p className="mono hidden text-light/80 md:block">◉ {contact.city}, B.C. México</p>
          <a href={routes.home} className="mono rounded-full border border-light/30 px-4 py-2 text-light hover:border-light">
            VER EL ESTUDIO →
          </a>
        </div>
      </header>

      {/* repisa + info del disco al centro */}
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-6 px-5 pt-1 md:grid-cols-2 md:gap-10 md:px-12 md:pt-6">
        <div className="order-2 md:order-1">
          <h1 className="font-display text-[11vw] leading-[0.95] tracking-[-0.03em] text-light md:text-[4.4vw]">{beats.headline}</h1>
          <p className="mt-3 max-w-[440px] text-[15px] leading-snug text-light/75 md:text-[17px]">{beats.intro}</p>

          <div ref={info} className="mt-6 rounded-3xl border border-light/15 bg-surface/60 p-5 md:mt-8 md:p-6" aria-live="polite">
            <p className="mono text-red">
              {String(active + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
            </p>
            <p className="mt-2 font-display text-[34px] leading-none text-light md:text-[44px]">{sel.name}</p>
            <p className="mono mt-3 normal-case tracking-normal text-light/70">
              {meta(sel)} · {sel.ref}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => toggle(sel.gi)}
                aria-label={selOn ? `Pausar ${sel.name}` : `Escuchar ${sel.name}`}
                className={`flex h-14 w-14 items-center justify-center rounded-full transition-transform hover:scale-105 ${selOn ? 'bg-red text-paper' : 'bg-paper text-ink'}`}
              >
                <PlayIcon on={selOn} className="h-5 w-5" />
              </button>
              <span className="whitespace-nowrap rounded-full border border-red/70 px-3 py-1.5 font-display text-[14px] text-light md:text-[16px]">
                {priceOf(sel)} <span className="mono text-[9px] text-light/70">MXN</span>
              </span>
              <a
                href={whatsappLink(whatsappMessages.beat(sel.name))}
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-nowrap rounded-full bg-red px-6 py-3 font-display text-[15px] text-paper transition-transform hover:scale-105 md:text-[17px]"
              >
                {beats.cta}
              </a>
            </div>
          </div>
        </div>
        <div className="order-1 md:order-2">
          {genres.length > 2 && (
            <div className="mb-4 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filtrar por género">
              {genres.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={genre === g}
                  onClick={() => pickGenre(g)}
                  className={`rounded-full border px-4 py-1.5 text-[14px] transition-colors ${genre === g ? 'border-red bg-red text-paper' : 'border-light/30 text-light hover:border-light'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          )}
          <Shelf key={genre} items={list} active={Math.min(active, N - 1)} onActive={onActive} />
        </div>
      </div>

      {/* lista completa */}
      <div className="mx-auto mt-14 max-w-[1280px] px-5 md:mt-20 md:px-12">
        <p className="mono mb-4 text-light/60">TODOS LOS BEATS</p>
        <ul className="flex flex-col gap-2">
          {list.map((b, i) => {
            const on = playing === b.gi;
            return (
              <li
                key={b.gi}
                className={`bt-row grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 rounded-2xl border p-3 transition-colors md:grid-cols-[72px_minmax(0,1fr)_auto_auto_auto] md:gap-x-6 md:px-4 ${
                  on ? 'border-red/70 bg-gradient-to-r from-red/35 to-red/5' : 'border-light/10 hover:bg-surface/70 md:border-transparent'
                }`}
              >
                <button type="button" onClick={() => setActive(i)} aria-label={`Ver ${b.name} en la repisa`} className="block">
                  <Cover src={b.cover} className="aspect-square w-[52px] rounded-md md:w-[72px]" />
                </button>
                <div className="min-w-0">
                  <p className="truncate font-display text-[17px] text-light md:text-[22px]">{b.name}</p>
                  <p className="mt-1 truncate text-[12px] text-light/60 md:text-[13px]">
                    {meta(b)} · {b.ref}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActive(i);
                    toggle(b.gi);
                  }}
                  aria-label={on ? `Pausar ${b.name}` : `Escuchar ${b.name}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-transform hover:scale-105 md:hidden"
                >
                  <PlayIcon on={on} />
                </button>
                <div className="col-span-3 flex items-center justify-between gap-3 md:col-span-3 md:col-start-3 md:row-start-1 md:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setActive(i);
                      toggle(b.gi);
                    }}
                    aria-label={on ? `Pausar ${b.name}` : `Escuchar ${b.name}`}
                    className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-transform hover:scale-105 md:flex"
                  >
                    <PlayIcon on={on} />
                  </button>
                  <span className="whitespace-nowrap rounded-full border border-red/70 px-3 py-1.5 font-display text-[14px] text-light md:text-[16px]">
                    {priceOf(b)} <span className="mono text-[9px] text-light/70">MXN</span>
                  </span>
                  <a
                    href={whatsappLink(whatsappMessages.beat(b.name))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="whitespace-nowrap rounded-full bg-red px-5 py-2.5 font-display text-[14px] text-paper transition-transform hover:scale-105 md:text-[16px]"
                  >
                    {beats.cta}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mono mt-8 text-center normal-case tracking-normal text-muted">{beats.note}</p>
      </div>

      {/* único reproductor */}
      <div className={`fixed inset-x-0 bottom-0 z-40 bg-ink/95 backdrop-blur transition-transform duration-500 ${now ? 'translate-y-0' : 'translate-y-full'}`} aria-live="polite">
        <span className="absolute inset-x-0 top-0 block h-[3px] bg-light/15">
          <span ref={barRef} className="absolute inset-0 origin-left scale-x-0 bg-red" />
        </span>
        <div className="mx-auto flex max-w-[1280px] items-center gap-4 px-5 py-3 md:gap-8 md:px-12">
          {now && <Cover src={now.cover} className="aspect-square w-12 shrink-0 rounded md:w-16" />}
          <div className="min-w-0 flex-1 md:flex-none md:basis-[260px]">
            <p className="truncate font-display text-[16px] text-light md:text-[18px]">{now?.name}</p>
            {now && <p className="mono hidden normal-case tracking-normal text-light/70 md:block">{meta(now)}</p>}
          </div>
          <button
            type="button"
            onClick={() => current !== null && toggle(current)}
            aria-label={playing !== null ? 'Pausar' : 'Reproducir'}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-paper text-ink"
          >
            <PlayIcon on={playing !== null} />
          </button>
          <div className="hidden flex-1 items-center justify-end gap-4 md:flex">
            <span className="mono text-light/70">
              {clock(elapsed)} / {clock(PREVIEW)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
