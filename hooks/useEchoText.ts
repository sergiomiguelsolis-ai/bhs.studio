'use client';
import { RefObject, useEffect } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap';

export type EchoOptions = {
  /** Ligar el colapso del eco al scroll en lugar de reproducirlo una vez */
  scrub?: boolean | number;
  /** Punto de inicio del ScrollTrigger */
  start?: string;
  end?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  /** Reproducir sin esperar al scroll (p. ej. dentro de una timeline propia) */
  immediate?: boolean;
};

/**
 * useEchoText — "reverb visual".
 * Busca dentro de `ref` la estructura que genera <EchoText/>:
 *   .echo-line > .echo-clip > .echo-main   (texto real)
 *   .echo-line > .echo-ghost[data-offset][data-opacity]  (copias fantasma)
 * El texto real hace clip-reveal desde abajo (yPercent 100 → 0) y las copias
 * fantasma se colapsan sobre él (y: +0.35em/+0.7em → 0, opacity → 0).
 */
export function useEchoText(ref: RefObject<HTMLElement | null>, opts: EchoOptions = {}) {
  const { scrub = false, start = 'top 85%', end = 'bottom 40%', delay = 0, stagger = 0.08, duration = 1.1, immediate = false } = opts;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>('.echo-line', el);
      const mains = lines.map((l) => l.querySelector<HTMLElement>('.echo-main')).filter(Boolean) as HTMLElement[];
      const ghosts = lines.map((l) => Array.from(l.querySelectorAll<HTMLElement>('.echo-ghost')));

      if (reduced) {
        gsap.set(ghosts.flat(), { autoAlpha: 0 });
        gsap.from(mains, { opacity: 0, duration: 0.6, stagger: 0.05, scrollTrigger: immediate ? undefined : { trigger: el, start } });
        return;
      }

      // Estado inicial
      gsap.set(mains, { yPercent: 105 });
      ghosts.forEach((gs) =>
        gs.forEach((g) => gsap.set(g, { y: g.dataset.offset ?? '0.35em', opacity: Number(g.dataset.opacity ?? 0.35) }))
      );

      const tl = gsap.timeline({
        delay,
        paused: immediate ? false : undefined,
        scrollTrigger: immediate
          ? undefined
          : scrub
            ? { trigger: el, start, end, scrub }
            : { trigger: el, start, once: true },
      });

      lines.forEach((_, i) => {
        const at = i * stagger;
        if (mains[i]) tl.to(mains[i], { yPercent: 0, duration: scrub ? 0.6 : duration * 0.9, ease: 'expo.out' }, at);
        if (ghosts[i].length)
          tl.to(ghosts[i], { y: 0, opacity: 0, duration: scrub ? 1 : duration, ease: 'expo.out', stagger: 0.04 }, at + (scrub ? 0.15 : 0.1));
      });
    }, el);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    return () => ctx.revert();
  }, [ref, scrub, start, end, delay, stagger, duration, immediate]);
}
