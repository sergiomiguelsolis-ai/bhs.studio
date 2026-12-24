'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap';
import { quote } from '@/data/studio';
import { whatsappLink } from '@/lib/whatsapp';

type Ans = { songs: number; beat?: boolean; mix?: boolean; content?: boolean };
const money = (n: number) => '$' + n.toLocaleString('es-MX');

/** Cálculo: suma de servicios sueltos, y si un paquete sale mejor, se recomienda el paquete. */
function calc(a: Ans) {
  const n = a.songs;
  const lines: { label: string; price: number }[] = [];
  if (a.beat) lines.push({ label: `Beat (desde) ×${n}`, price: quote.beatPrice * n });
  lines.push({ label: `Capturación ×${n}`, price: quote.vocalsPrice * n }); // la sesión siempre es aquí
  if (a.mix) lines.push({ label: `Edición / Mezcla + Mastering ×${n}`, price: quote.mixPrice * n });
  const loose = lines.reduce((s, l) => s + l.price, 0);
  if (a.content) {
    if (n === 1) return { lines: [{ label: 'Paquete ARTISTA (todo + contenido)', price: quote.artistPrice }], total: quote.artistPrice, pack: 'ARTISTA', consult: false };
    return { lines, total: loose, pack: 'RELEASE', consult: true };
  }
  if (a.beat && a.mix && quote.singlePrice * n < loose)
    return { lines: [{ label: `Paquete SINGLE ×${n}`, price: quote.singlePrice * n }], total: quote.singlePrice * n, pack: 'SINGLE', consult: false, saved: loose - quote.singlePrice * n };
  return { lines, total: loose, pack: null as string | null, consult: false };
}

const STEPS = [
  { key: 'songs', q: '¿Cuántas canciones quieres grabar?' },
  { key: 'beat', q: '¿Cuentas con beat?', yes: 'Sí, ya tengo beat', no: 'No, necesito uno' },
  { key: 'mix', q: '¿Quieres la edición, mezcla y máster aquí en el estudio?', yes: 'Sí, que quede terminada', no: 'No, solo grabar' },
  { key: 'content', q: '¿Quieres contenido para tu lanzamiento?', yes: 'Sí: portada, fotos, video y clips', no: 'Por ahora no' },
] as const;

export default function Quote() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Ans>({ songs: 1 });
  const [songs, setSongs] = useState(1);
  const box = useRef<HTMLDivElement>(null);
  const totalEl = useRef<HTMLSpanElement>(null);
  const shown = useRef({ v: 0 });
  const r = useMemo(() => calc(a), [a]);
  const done = step >= STEPS.length;

  // el total cuenta hasta el nuevo valor
  useEffect(() => {
    const el = totalEl.current;
    if (!el) return;
    if (prefersReducedMotion()) { el.textContent = money(r.total); return; }
    gsap.to(shown.current, { v: r.total, duration: 0.7, ease: 'power3.out', onUpdate: () => { el.textContent = money(Math.round(shown.current.v)); } });
  }, [r.total]);

  // cualquier botón que lleve a #cotizador (p. ej. "RESERVA TU SESIÓN" del Hero) lo abre directo
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('a[href="#cotizador"]')) setOpen(true);
    };
    document.addEventListener('click', onClick);
    if (location.hash === '#cotizador') setOpen(true);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // al abrir cambia la altura de la página: recalcular las animaciones de scroll de abajo
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [open]);

  // cada pregunta entra desde abajo
  useEffect(() => {
    if (!open || prefersReducedMotion() || !box.current) return;
    gsap.fromTo(box.current.children, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05 });
  }, [step, open]);

  const answer = (key: string, val: boolean | number) => {
    // "sí, ya tengo" significa que NO se cobra ese servicio
    const needs = key === 'beat' ? !val : val;
    setA((p) => ({ ...p, [key]: key === 'songs' ? val : needs }));
    setStep((s) => s + 1);
  };
  const reset = () => { setA({ songs: 1 }); setSongs(1); setStep(0); };

  const summary = [
    `Hola, quiero grabar en Beach House Studio. Mi cotización:`,
    `• Canciones: ${a.songs}`,
    `• Beat: ${a.beat ? 'necesito' : 'ya tengo'}`,
    `• Grabación de voces en el estudio`,
    `• Edición, mezcla y máster: ${a.mix ? 'sí' : 'no'}`,
    `• Contenido: ${a.content ? 'sí' : 'no'}`,
    r.pack ? `• Paquete sugerido: ${r.pack}` : '',
    `Total estimado: ${r.consult ? money(r.total) + ' + contenido (a cotizar)' : money(r.total) + ' MXN'}`,
  ].filter(Boolean).join('\n');

  const pill = 'mono rounded-full border px-5 py-3 text-left transition-colors duration-300';

  // Cerrado: un llamado a la acción grande; al picarle se abre el cotizador
  if (!open)
    return (
      <div id="cotizador" className="mx-auto mt-24 max-w-[1400px] px-5 md:px-12">
        <div className="relative overflow-hidden rounded-card border border-red/40 bg-gradient-to-br from-red/25 via-surface/80 to-surface/80 p-7 backdrop-blur md:p-14">
          <p className="mono mb-4 text-red">{quote.eyebrow}</p>
          <p className="max-w-[16ch] font-display text-[11vw] leading-[0.92] tracking-[-0.03em] text-light md:text-[5vw]">{quote.headline}</p>
          <p className="mt-4 max-w-[46ch] text-[15px] text-light/70 md:text-[17px]">{quote.intro}</p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-8 inline-flex items-center rounded-full bg-red px-8 py-4 font-display text-[18px] text-paper shadow-[0_10px_40px_rgba(225,18,27,0.45)] transition-transform duration-300 hover:scale-105 md:text-[22px]"
          >
            {quote.open}
          </button>
        </div>
      </div>
    );

  return (
    <div id="cotizador" className="mx-auto mt-24 max-w-[1400px] px-5 md:px-12">
      <div className="grid grid-cols-1 gap-8 rounded-card border border-line bg-surface/80 p-6 backdrop-blur md:grid-cols-12 md:p-10">
        <div className="md:col-span-7">
          <p className="mono mb-4 text-red">{quote.eyebrow}</p>
          <p className="font-display text-[9vw] leading-[0.95] tracking-[-0.03em] text-light md:text-[3vw]">{quote.headline}</p>
          <p className="mt-3 text-[14px] text-muted">{quote.intro}</p>

          {/* progreso */}
          <div className="mt-8 flex gap-1.5" aria-hidden>
            {STEPS.map((_, i) => (
              <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i < step ? 'bg-red' : i === step ? 'bg-light/60' : 'bg-line'}`} />
            ))}
          </div>

          <div ref={box} className="mt-8 min-h-[190px]" aria-live="polite">
            {!done && (
              <>
                <p className="mb-5 text-[20px] text-light md:text-[24px]">{STEPS[step].q}</p>
                {STEPS[step].key === 'songs' ? (
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-3 rounded-full border border-[#444] px-2 py-1">
                      <button className="h-10 w-10 rounded-full text-[22px] text-light hover:bg-red" onClick={() => setSongs((v) => Math.max(1, v - 1))} aria-label="Una canción menos">−</button>
                      <span className="mono w-28 whitespace-nowrap text-center text-light">{songs} {songs === 1 ? 'canción' : 'canciones'}</span>
                      <button className="h-10 w-10 rounded-full text-[22px] text-light hover:bg-red" onClick={() => setSongs((v) => Math.min(quote.maxSongs, v + 1))} aria-label="Una canción más">+</button>
                    </div>
                    <button className={`${pill} border-red bg-red text-paper hover:bg-paper hover:text-ink`} onClick={() => answer('songs', songs)}>SIGUIENTE →</button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    <button className={`${pill} border-[#444] text-light hover:border-red hover:bg-red`} onClick={() => answer(STEPS[step].key, true)}>{'yes' in STEPS[step] ? STEPS[step].yes : ''}</button>
                    <button className={`${pill} border-[#444] text-light hover:border-red hover:bg-red`} onClick={() => answer(STEPS[step].key, false)}>{'no' in STEPS[step] ? STEPS[step].no : ''}</button>
                  </div>
                )}
                {STEPS[step].key === 'mix' && (
                  <div className="mt-6 max-w-[60ch] rounded-2xl border border-line bg-night/60 p-4">
                    <p className="mono mb-2 text-red">¿POR QUÉ SE COBRA APARTE?</p>
                    <p className="text-[14px] leading-relaxed text-light/75">{quote.mixWhy}</p>
                  </div>
                )}
                {step > 0 && (
                  <button className="mono mt-6 text-muted hover:text-red" onClick={() => setStep((s) => s - 1)}>← ATRÁS</button>
                )}
              </>
            )}
            {done && (
              <div className="flex flex-col items-start gap-4">
                <p className="text-[20px] text-light md:text-[24px]">Listo. Esta es tu cotización.</p>
                <a href={whatsappLink(summary)} target="_blank" rel="noopener" className={`${pill} border-red bg-red text-paper hover:bg-paper hover:text-ink`}>{quote.cta}</a>
                <button className="mono text-muted hover:text-red" onClick={reset}>↺ EMPEZAR DE NUEVO</button>
              </div>
            )}
          </div>
        </div>

        {/* total en vivo */}
        <div className="flex flex-col justify-between rounded-card bg-night p-6 md:col-span-5">
          <div>
            <p className="mono text-muted">TOTAL ESTIMADO</p>
            <p className="mt-2 font-display text-[14vw] leading-none tracking-[-0.03em] text-light md:text-[4.2vw]">
              <span ref={totalEl}>{money(r.total)}</span>
              <span className="mono ml-2 align-middle text-[12px] text-muted">MXN</span>
            </p>
            {r.consult && <p className="mono mt-2 text-red">+ CONTENIDO A COTIZAR (PAQUETE RELEASE)</p>}
            {'saved' in r && r.saved ? <p className="mono mt-2 text-red">AHORRAS {money(r.saved)} CON EL PAQUETE</p> : null}
          </div>
          <ul className="mt-8 border-t border-line">
            {r.lines.length === 0 && <li className="py-3 text-[13px] text-muted">Aún no sumas servicios.</li>}
            {r.lines.map((l) => (
              <li key={l.label} className="flex justify-between gap-4 border-b border-line py-3 text-[13px] text-light">
                <span>{l.label}</span>
                <span className="mono">{money(l.price)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] text-muted">{quote.note}</p>
        </div>
      </div>
    </div>
  );
}
