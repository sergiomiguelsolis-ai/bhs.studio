'use client';
/**
 * Catálogo de beats (página aparte). Pensado para artistas que no navegan mucho:
 * una sola lista, un solo reproductor (abajo) y un botón claro para apartar por WhatsApp.
 * Vista previa: MP3 en /public/audio/beats; sin archivo suena un tono de muestra.
 */
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { beats, brand, contact, whatsappMessages } from '@/data/studio';
import { whatsappLink } from '@/lib/whatsapp';
import { sound } from '@/lib/sound';
import { routes } from '@/lib/routes';

const PREVIEW = 15; // segundos de vista previa
const money = (n: number) => `$${n.toLocaleString('es-MX')}`;
const clock = (s: number) => `0:${String(Math.floor(s)).padStart(2, '0')}`;

function Cover({ src, className = '' }: { src: string; className?: string }) {
  // portada provisional: foto del estudio en duotono rojo/negro
  return (
    <span className={`bt-cover relative block overflow-hidden bg-red ${className}`}>
      <img src={src} alt="" className="h-full w-full object-cover mix-blend-multiply grayscale contrast-125" loading="lazy" />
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

export default function Beats() {
  const ref = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [genre, setGenre] = useState('Todos');
  const [playing, setPlaying] = useState<number | null>(null);
  const [current, setCurrent] = useState<number | null>(null); // último beat elegido (queda en el reproductor)
  const [elapsed, setElapsed] = useState(0);
  const started = useRef(0);

  const list = beats.items.map((b, i) => ({ ...b, i })).filter((b) => genre === 'Todos' || b.genre === genre);
  const heroCovers = beats.items.slice(0, 5);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    gsap.fromTo(ref.current.querySelectorAll('.bt-row'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'expo.out', stagger: 0.035, overwrite: true });
  }, [genre]);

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
    if (sound && !sound.enabled) sound.set(true);
    sound?.preview(beats.items[i].audio, PREVIEW);
    started.current = performance.now();
    setElapsed(0);
    setCurrent(i);
    setPlaying(i);
  };

  const now = current !== null ? beats.items[current] : null;
  const meta = (b: (typeof beats.items)[number]) => `${b.genre} · ${b.bpm ?? '—'} BPM · ${b.key ?? '—'}`;

  return (
    <section ref={ref} id="beats" className="relative z-10 pb-40">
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

      {/* hero */}
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-6 px-5 pt-2 md:grid-cols-2 md:gap-10 md:px-12 md:pt-6">
        <div className="order-2 md:order-1">
          <h1 className="font-display text-[13vw] leading-[0.95] tracking-[-0.03em] text-light md:text-[5.2vw]">{beats.headline}</h1>
          <div className="mt-4 flex h-5 items-center gap-[3px]" aria-hidden>
            {Array.from({ length: 34 }, (_, i) => (
              <span key={i} className="w-[3px] rounded-sm bg-red" style={{ height: `${25 + Math.abs(Math.sin(i * 1.7)) * 75}%` }} />
            ))}
          </div>
          <p className="mt-5 max-w-[440px] text-[17px] leading-snug text-light md:text-[19px]">
            Toca <span aria-hidden>▶</span> para escuchar. Toca <b className="font-display font-normal">LO QUIERO</b> para apartarlo por WhatsApp.
          </p>
        </div>
        <div className="bt-shelf order-1 h-[52vw] max-h-[340px] md:order-2 md:h-[30vw]" aria-hidden>
          {heroCovers.map((b, i) => {
            const pos = i - 2;
            return (
              <div
                key={i}
                className="bt-case"
                style={{
                  transform: `translateX(${pos * 58}%) translateZ(${-Math.abs(pos) * 140}px) rotateY(${pos * -18}deg)`,
                  zIndex: 10 - Math.abs(pos),
                  animationDelay: `${i * 0.4}s`,
                }}
              >
                <Cover src={b.cover} className="h-full w-full" />
                <span className="bt-gloss" />
              </div>
            );
          })}
        </div>
      </div>

      {/* filtros + lista */}
      <div className="mx-auto mt-10 max-w-[1280px] px-5 md:mt-14 md:px-12">
        <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por género">
          {beats.genres.map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={genre === g}
              onClick={() => setGenre(g)}
              className={`rounded-full border px-5 py-2 text-[15px] transition-colors ${genre === g ? 'border-red bg-red text-paper' : 'border-light/30 text-light hover:border-light'}`}
            >
              {g}
            </button>
          ))}
        </div>

        <ul className="flex flex-col gap-2">
          {list.map((b) => {
            const on = playing === b.i;
            return (
              <li
                key={b.i}
                className={`bt-row grid grid-cols-[56px_auto_1fr] items-center gap-x-4 gap-y-3 rounded-2xl border p-3 transition-colors md:grid-cols-[72px_auto_1fr_auto_auto] md:gap-x-6 md:px-4 ${
                  on ? 'border-red/70 bg-gradient-to-r from-red/35 to-red/5' : 'border-transparent hover:bg-surface/70'
                }`}
              >
                <Cover src={b.cover} className="aspect-square w-14 rounded-md md:w-[72px]" />
                <button
                  type="button"
                  onClick={() => toggle(b.i)}
                  aria-label={on ? `Pausar ${b.name}` : `Escuchar ${b.name}`}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink transition-transform hover:scale-105"
                >
                  <PlayIcon on={on} />
                </button>
                <div className="min-w-0">
                  <p className="truncate font-display text-[18px] text-light md:text-[22px]">{b.name}</p>
                  <p className="mono mt-1 normal-case tracking-normal text-light/70">{meta(b)}</p>
                </div>
                <div className="col-span-3 flex items-center justify-end gap-3 md:col-span-2">
                  <span className="whitespace-nowrap rounded-full border-2 border-red px-4 py-2 font-display text-[16px] text-light md:text-[18px]">
                    {money(b.price)} <span className="mono text-light/70">MXN</span>
                  </span>
                  <a
                    href={whatsappLink(whatsappMessages.beat(b.name))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="whitespace-nowrap rounded-full bg-red px-6 py-3 font-display text-[15px] text-paper transition-transform hover:scale-105 md:text-[17px]"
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
