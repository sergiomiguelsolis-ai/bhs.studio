/** Mini forma de onda animada */
export default function Waveform({ bars = 28, className = '', active = true }: { bars?: number; className?: string; active?: boolean }) {
  return (
    <div className={`flex h-10 items-center gap-[3px] ${className}`} aria-hidden>
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full bg-current ${active ? 'wave-bar' : ''}`}
          style={{
            height: `${20 + Math.abs(Math.sin(i * 1.7)) * 80}%`,
            animationDelay: `${(i % 7) * 0.09}s`,
          }}
        />
      ))}
    </div>
  );
}
