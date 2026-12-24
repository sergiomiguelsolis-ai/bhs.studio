'use client';
import { useEffect, useRef } from 'react';

/**
 * Film grain animado (~5% opacidad, overlay).
 * El ruido se genera una sola vez en un mosaico chico (160 px) y se repite;
 * antes era un feTurbulence del doble de la pantalla, mucho más pesado de pintar.
 */
export default function Grain() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const S = 160;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const g = c.getContext('2d');
    if (!g) return;
    const img = g.createImageData(S, S);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    el.style.backgroundImage = `url(${c.toDataURL('image/png')})`;
  }, []);
  return (
    <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[90] mix-blend-overlay">
      <div ref={ref} className="grain-tile" />
    </div>
  );
}
