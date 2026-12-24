'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { featured } from '@/data/studio';
import EchoText from '@/components/ui/EchoText';
import SpotifyPlayer from '@/components/ui/SpotifyPlayer';

/** Video en loop, sin sonido; solo corre mientras se ve. Con "reducir movimiento" queda la imagen fija. */
function LoopVideo({ className = '', vertical = false }: { className?: string; vertical?: boolean }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    if (prefersReducedMotion()) { el.removeAttribute('autoplay'); el.pause(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause(); }, { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <video key={vertical ? 'v' : 'h'} ref={v} autoPlay muted loop playsInline preload="metadata" poster={vertical ? featured.videoVerticalPoster : featured.videoPoster} aria-label={`Portada animada de ${featured.name} de ${featured.artist}`} className={`h-full w-full object-cover ${className}`}>
      <source src={vertical ? featured.videoVerticalWebm : featured.videoWebm} type="video/webm" />
      <source src={(vertical ? featured.videoVertical : featured.video) ?? undefined} type="video/mp4" />
    </video>
  );
}

function Media({ className = '', portraitOnMobile = false }: { className?: string; portraitOnMobile?: boolean }) {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    if (!portraitOnMobile) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const on = () => setMobile(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [portraitOnMobile]);
  // Portada de Spotify; si no carga, portada tipográfica en rojo
  const [coverOk, setCoverOk] = useState(!!featured.cover);
  const imgRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const im = imgRef.current;
    if (im && im.complete && im.naturalWidth === 0) setCoverOk(false);
  }, []);
  if (featured.video) return <LoopVideo className={className} vertical={portraitOnMobile && mobile} />;
  // portada horizontal local: llena todo el cuadro
  if (featured.wide)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={featured.wide} alt={`Portada de ${featured.name} de ${featured.artist}`} className={`h-full w-full object-cover ${className}`} />
    );
  return coverOk ? (
    <div className={`flex h-full w-full items-center justify-center bg-black ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imgRef} src={featured.cover} alt={`Portada de ${featured.name} de ${featured.artist}`} onError={() => setCoverOk(false)} className="h-full w-auto max-w-full object-contain" />
    </div>
  ) : (
    <div className={`cover-fallback flex h-full w-full flex-col items-center justify-center gap-[0.4em] text-paper ${className}`} style={{ containerType: 'inline-size' }}>
      <span className="font-display leading-none tracking-[-0.03em]" style={{ fontSize: '16cqw' }}>{featured.name}</span>
      <span className="mono" style={{ fontSize: 'max(9px, 1.6cqw)' }}>{featured.artist}</span>
    </div>
  );
}

/**
 * Proyecto destacado (pinneado):
 * 1) la imagen crece de pequeña a casi pantalla completa
 * 2) zoom-out: aparece como pantalla dentro de la sala de control
 * 3) caption con eco + mini reproductor
 */
export default function FeaturedCase() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // sin pin de GSAP: la escena es sticky dentro de una sección alta (evita errores al mover el DOM)
      const tl = gsap.timeline({
        // termina 100svh antes: ese último tramo es el que usa la sección siguiente para subir encimándose
        scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `bottom-=${window.innerHeight} bottom`, scrub: 1, invalidateOnRefresh: true },
      });
      tl.fromTo('.fc-hero', { scale: 0.5, yPercent: 30, borderRadius: 24 }, { scale: 1, yPercent: 0, borderRadius: 12, ease: 'power2.inOut', duration: 1 })
        .fromTo('.fc-cta', { opacity: 1 }, { opacity: 0, duration: 0.3 }, 0.6)
        .fromTo('.fc-room', { scale: 1.4, opacity: 0 }, { scale: 1, opacity: 1, ease: 'power2.inOut', duration: 1 }, 1.1)
        .to('.fc-hero', { opacity: 0, duration: 0.4 }, 1.5)
        .from('.fc-caption', { y: 40, opacity: 0, duration: 0.5 }, 1.8)
        .to({}, { duration: 0.4 });
      // mientras la siguiente sección sube, la escena se hunde un poco y se oscurece
      gsap.to('.fc-stage', {
        scale: 0.93,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: () => `bottom-=${window.innerHeight} bottom`, end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="destacado" className="fc-section section-dark relative z-10">
      <div className="fc-stage sticky top-0 h-[100svh] overflow-hidden">
        <div className="fc-cta absolute inset-x-0 top-[12vh] z-10 px-5 text-center md:px-12">
          <EchoText
            as="p"
            lines={[featured.cta]}
            className="font-display text-[8vw] leading-none tracking-[-0.02em] text-[#ff5d6a] md:text-[4.5vw]"
            ghostClassName="text-[#ff5d6a]"
            trailing={<span className="caret ml-1 inline-block font-sans font-light">|</span>}
          />
        </div>

        {/* Paso 1: imagen que crece */}
        {/* en celular la portada horizontal se ve completa (16:9); en escritorio llena el cuadro */}
        <div className="absolute inset-[4vh_3vw] z-0 flex items-center justify-center">
          <div className="fc-hero relative h-full w-full overflow-hidden rounded-[24px] will-change-transform">
            <Media portraitOnMobile />
            <div className="stripes pointer-events-none absolute inset-0" />
          </div>
        </div>

        {/* Paso 2: la sala de control con la imagen en la pantalla */}
        <div className="fc-room absolute inset-0 overflow-hidden opacity-0">
          {/* caja 16:9 que cubre la pantalla, así la posición del monitor no cambia con el tamaño */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: 'max(100vw, 177.78svh)', aspectRatio: '16 / 9' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={featured.controlRoom} alt="Sala de control de Beach House Studio" className="h-full w-full object-cover" />
          {/* pantalla del monitor: ajusta left/top/width/height si cambias la foto */}
          <div className="absolute left-[50.7%] top-[27.2%] h-[32.5%] w-[27.4%] overflow-hidden rounded-[3px] shadow-[0_0_60px_rgba(225,18,27,0.35)]">
            <Media />
            <div className="stripes pointer-events-none absolute inset-0" />
          </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        </div>

        {/* Paso 3: caption + reproductor */}
        <div className="fc-caption absolute bottom-6 left-5 right-5 z-10 flex flex-col gap-6 md:bottom-12 md:left-12 md:right-12 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[640px]">
            <p className="mono mb-3 text-muted">{featured.label} · {featured.artist}</p>
            <p className="font-display text-[7vw] leading-[1] text-light md:text-[2.6vw]">{featured.name}</p>
            <p className="mt-2 text-[15px] text-light/80">{featured.description}</p>
          </div>
          <div className="flex w-full flex-col gap-2 md:w-[420px]">
            <SpotifyPlayer url={featured.spotifyUrl} title={`${featured.name} de ${featured.artist}`} />
            <a href={featured.spotifyUrl} target="_blank" rel="noopener" className="mono self-end text-light/70 hover:text-red">
              ABRIR EN SPOTIFY ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
