'use client';
/**
 * Beats más recientes en la landing: los 3 primeros del catálogo, con vista previa
 * y botón para apartar por WhatsApp, sin tener que entrar a la página de beats.
 */
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { beats, whatsappMessages } from '@/data/studio';
import { whatsappLink } from '@/lib/whatsapp';
import { sound } from '@/lib/sound';
import { routes } from '@/lib/routes';

const PREVIEW = 60;
const money = (n: number) => `$${n.toLocaleString('es-MX')}`;

export default function RecentBeats() {
  const ref = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const list = beats.items.slice(0, 3);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.rb-card', { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: ref.current, start: 'top 75%' } });
    }, ref);
    return () => ctx.revert();
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      sound?.stopPreview();
    },
    [],
  );

  const toggle = (i: number) => {
    if (timer.current) clearTimeout(timer.current);
    if (playing === i) {
      sound?.stopPreview();
      setPlaying(null);
      return;
    }
    sound?.preview(list[i].audio, PREVIEW);
    setPlaying(i);
    timer.current = setTimeout(() => setPlaying(null), PREVIEW * 1000);
  };

  return (
    <section ref={ref} id="beats" className="section-dark relative z-10 overflow-x-clip py-16 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 md:px-12">
        <div className="mb-8 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mono mb-4 text-red">{beats.recent.eyebrow}</p>
            <h2 className="font-display text-[11vw] leading-[0.92] tracking-[-0.03em] text-light md:text-[4.6vw]">{beats.recent.headline}</h2>
            <p className="mt-3 max-w-[48ch] text-[15px] text-light/70 md:text-[17px]">{beats.recent.intro}</p>
          </div>
          <a href={routes.beats} className="mono inline-flex w-max items-center rounded-full border border-light/30 px-5 py-3 text-light transition-colors hover:border-red hover:bg-red">
            {beats.recent.all}
          </a>
        </div>

        <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
          {list.map((b, i) => {
            const on = playing === i;
            return (
              <li key={b.name} className="rb-card w-[78vw] shrink-0 snap-center md:w-auto">
                <div className={`rounded-3xl border p-4 transition-colors duration-300 md:p-5 ${on ? 'border-red/70 bg-red/10' : 'border-light/10 bg-surface/60'}`}>
                  {/* portada tipo CD */}
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    aria-label={on ? `Pausar ${b.name}` : `Escuchar ${b.name}`}
                    className="group relative block aspect-square w-full overflow-hidden rounded-xl border border-white/25 bg-red"
                  >
                    <img src={b.cover} alt="" loading="lazy" className="h-full w-full object-cover mix-blend-multiply grayscale contrast-125 transition-transform duration-700 group-hover:scale-105" />
                    <span className="absolute inset-y-0 left-0 w-3 border-r border-white/25 bg-gradient-to-r from-white/25 to-white/5" aria-hidden />
                    <span className="bt-gloss" aria-hidden />
                    <span className={`absolute bottom-4 right-4 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-transform duration-300 group-hover:scale-110 ${on ? 'bg-red text-paper' : 'bg-paper text-ink'}`}>
                      {on ? (
                        <svg viewBox="0 0 12 12" className="h-5 w-5" aria-hidden>
                          <rect x="2" y="1.5" width="2.8" height="9" rx=".6" fill="currentColor" />
                          <rect x="7.2" y="1.5" width="2.8" height="9" rx=".6" fill="currentColor" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 12 12" className="h-5 w-5 translate-x-[1px]" aria-hidden>
                          <path d="M2.8 1.4l8 4.6-8 4.6z" fill="currentColor" />
                        </svg>
                      )}
                    </span>
                    {on && (
                      <span className="absolute left-5 top-4 flex h-4 items-end gap-[3px]" aria-hidden>
                        {[0, 1, 2, 3].map((k) => (
                          <span key={k} className="eq-bar w-[3px] rounded-sm bg-paper" style={{ animationDelay: `${k * 0.12}s` }} />
                        ))}
                      </span>
                    )}
                  </button>
                  <p className="mt-4 truncate font-display text-[22px] text-light md:text-[26px]">{b.name}</p>
                  <p className="mt-1 truncate text-[13px] text-light/60">
                    {b.genre} · {b.ref}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="whitespace-nowrap rounded-full border border-red/70 px-3 py-1.5 font-display text-[14px] text-light">
                      {money(b.price)} <span className="mono text-[9px] text-light/70">MXN</span>
                    </span>
                    <a
                      href={whatsappLink(whatsappMessages.beat(b.name))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="whitespace-nowrap rounded-full bg-red px-5 py-2.5 font-display text-[14px] text-paper transition-transform hover:scale-105"
                    >
                      {beats.cta}
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
