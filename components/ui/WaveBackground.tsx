'use client';
import { useEffect, useRef } from 'react';
import { heroCover } from '@/lib/heroCover';

/**
 * Fondo de ondas rojas estilo "Unknown Pleasures": líneas horizontales apiladas,
 * con picos más altos al centro, que se levantan donde pasa el cursor.
 * En celular reacciona al dedo; con "reducir movimiento" se queda quieto.
 */
export default function WaveBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let lines = 0;
    let points = 0;
    // ruido fijo por línea para que cada una tenga su propio "perfil"
    let seeds: number[][] = [];

    const resize = () => {
      // en celular la barra del navegador cambia solo la altura: no se rehace el lienzo
      // (se dibuja ya con la altura máxima para que no quede un hueco)
      if (w && window.innerWidth === w && matchMedia('(pointer: coarse)').matches) {
        if (window.innerHeight <= h) return;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mobile = w < 768;
      lines = mobile ? 28 : 46;
      points = mobile ? 100 : 120;
      seeds = Array.from({ length: lines }, () => Array.from({ length: 8 }, () => Math.random() * Math.PI * 2));
    };
    resize();
    window.addEventListener('resize', resize);

    // cursor (suavizado solo para la forma de la onda, no para la posición del puntero)
    const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999, energy: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.energy = 1;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    let raf = 0;
    let running = true;
    const onVis = () => {
      running = !document.hidden;
      if (running) raf = requestAnimationFrame(draw);
    };
    document.addEventListener('visibilitychange', onVis);

    const bg = '#0A0A0A';
    function draw(now: number) {
      if (!running) return;
      // el Hero fijo tapa toda la pantalla: no tiene caso dibujar debajo
      if (!reduced && heroCover.active && heroCover.progress < 0.6) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const t = reduced ? 0 : now / 1000;
      mouse.sx += (mouse.x - mouse.sx) * 0.18;
      mouse.sy += (mouse.y - mouse.sy) * 0.18;
      mouse.energy *= 0.985;

      ctx!.fillStyle = bg;
      ctx!.fillRect(0, 0, w, h);

      const top = h * 0.12;
      const span = h * 0.82;
      const gap = span / lines;
      const amp = gap * 5.5;
      const marginX = w * 0.04;
      const innerW = w - marginX * 2;

      for (let i = 0; i < lines; i++) {
        const baseY = top + i * gap;
        const s = seeds[i];
        ctx!.beginPath();
        let first = true;
        const pts: [number, number][] = [];
        for (let j = 0; j <= points; j++) {
          const u = j / points;
          const x = marginX + u * innerW;
          // envolvente: plano en los bordes, montañoso al centro (como el pulsar)
          const env = Math.pow(Math.sin(Math.PI * u), 6);
          let n =
            Math.sin(u * 23 + s[0] + t * 0.7) * 0.35 +
            Math.sin(u * 41 + s[1] - t * 1.1) * 0.22 +
            Math.sin(u * 67 + s[2] + t * 1.7) * 0.15 +
            Math.sin(u * 9 + s[3] + t * 0.4) * 0.28;
          n = Math.max(0, n + 0.25);
          let y = baseY - env * n * amp;
          // el cursor levanta las líneas cercanas
          const dx = (x - mouse.sx) / (w * 0.09);
          const dy = (baseY - mouse.sy) / (h * 0.14);
          const d2 = dx * dx + dy * dy;
          if (d2 < 9) {
            const bump = Math.exp(-d2) * (0.6 + 0.4 * mouse.energy);
            y -= bump * amp * 1.3 * (0.75 + 0.25 * Math.sin(u * 90 + t * 6 + s[4]));
          }
          pts.push([x, y]);
          if (first) {
            ctx!.moveTo(x, y);
            first = false;
          } else ctx!.lineTo(x, y);
        }
        // rellenar debajo para tapar las líneas de atrás (efecto montaña)
        ctx!.lineTo(marginX + innerW, h);
        ctx!.lineTo(marginX, h);
        ctx!.closePath();
        ctx!.fillStyle = bg;
        ctx!.fill();
        // trazo de grosor variable: delgado en los lados, más grueso al centro, con un brillo suave
        const fade = 0.35 + 0.65 * (i / lines);
        const strokePass = (widthOf: (e: number) => number, alpha: number, minEnv: number) => {
          let level = -1;
          for (let j = 0; j < pts.length - 1; j++) {
            const e = Math.pow(Math.sin(Math.PI * ((j + 0.5) / points)), 3);
            if (e < minEnv) {
              if (level >= 0) ctx!.stroke();
              level = -1;
              continue;
            }
            const k = Math.round(e * 8);
            if (k !== level) {
              if (level >= 0) ctx!.stroke();
              level = k;
              ctx!.beginPath();
              ctx!.moveTo(pts[j][0], pts[j][1]);
              ctx!.lineWidth = widthOf(k / 8);
              // color opaco ya mezclado con el fondo: así los tramos que se tocan no dejan puntos más brillantes
              const a = alpha * fade;
              ctx!.strokeStyle = `rgb(${Math.round(10 + (235 - 10) * a)}, ${Math.round(10 + (30 - 10) * a)}, ${Math.round(10 + (40 - 10) * a)})`;
            }
            ctx!.lineTo(pts[j + 1][0], pts[j + 1][1]);
          }
          if (level >= 0) ctx!.stroke();
        };
        ctx!.lineCap = 'butt';
        ctx!.lineJoin = 'round';
        strokePass((e) => 2 + e * 7, 0.07, 0.12); // halo
        strokePass((e) => 0.6 + e * 1.9, 0.6, 0); // línea
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 opacity-[0.45]" />;
}
