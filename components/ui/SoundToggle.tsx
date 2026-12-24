'use client';
import { useEffect, useState } from 'react';
import { sound } from '@/lib/sound';

/** Botón fijo "SONIDO: OFF / ON" abajo a la derecha */
export default function SoundToggle() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!sound) return;
    const unsub = sound.subscribe(setOn);
    return () => {
      unsub();
    };
  }, []);
  return (
    <button
      onClick={() => sound?.toggle()}
      className="mono fixed bottom-4 right-4 z-[80] flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-4 py-2 text-light backdrop-blur-md transition-colors hover:bg-red md:bottom-6 md:right-6"
      aria-pressed={on}
    >
      <span className="flex h-3 items-end gap-[2px]" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`w-[2px] bg-current ${on ? 'eq-bar' : 'h-[3px]'}`} style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
      </span>
      SONIDO: {on ? 'ON' : 'OFF'}
    </button>
  );
}
