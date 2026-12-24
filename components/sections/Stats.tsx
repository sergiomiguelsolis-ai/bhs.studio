'use client';
import { stats } from '@/data/studio';
import Odometer from '@/components/ui/Odometer';

/** Cifras con rueda de odómetro */
export default function Stats() {
  return (
    <section id="cifras" className="section-dark relative z-10 border-y border-line px-5 py-24 md:px-12 md:py-32">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-14 md:grid-cols-3 md:gap-8 justify-items-center">
        {stats.map((s, i) => (
          <div key={s.label} className="flex flex-col items-center gap-4 text-center">
            <Odometer value={s.value} delay={i * 0.12} className="font-display text-[22vw] tracking-[-0.02em] text-white md:text-[8vw]" />
            <p className="mono text-muted">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
