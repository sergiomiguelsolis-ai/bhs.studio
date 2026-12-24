/** Film grain animado (~5% opacidad, overlay) */
export default function Grain() {
  return (
    <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[90] mix-blend-overlay">
      <svg className="h-[200%] w-[200%]">
        <filter id="grainNoise">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grainNoise)" />
      </svg>
    </div>
  );
}
