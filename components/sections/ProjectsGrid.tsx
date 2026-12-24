'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, isMobile } from '@/lib/gsap';
import { projects, Project } from '@/data/studio';
import { sound } from '@/lib/sound';
import Waveform from '@/components/ui/Waveform';
import EchoText from '@/components/ui/EchoText';
import SpotifyPlayer from '@/components/ui/SpotifyPlayer';

function ProjectCard({ p, index }: { p: Project; index: number }) {
  const [hover, setHover] = useState(false);
  // La portada de Spotify es la imagen. Si no hay o no carga, se muestra una portada tipográfica.
  const [coverOk, setCoverOk] = useState(!!p.cover);
  const imgRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const im = imgRef.current;
    // la imagen pudo fallar antes de que React conectara onError
    if (im && im.complete && im.naturalWidth === 0) setCoverOk(false);
  }, []);
  const src = coverOk && p.cover ? p.cover : '';
  const href = p.spotifyUrl ?? undefined;
  // el reproductor de Spotify se abre dentro de la tarjeta
  const [open, setOpen] = useState(false);
  const toggle = (e?: React.MouseEvent) => {
    if (!href) return;
    e?.preventDefault();
    setOpen((v) => !v);
  };

  // con sonido activo, el hover reproduce la vista previa (si hay MP3)
  const enter = () => {
    setHover(true);
    if (p.audio && sound?.enabled) sound.preview(p.audio);
  };
  const leave = () => {
    setHover(false);
    if (p.audio) sound?.stopPreview();
  };

  const credits = [...p.credits, p.year ? String(p.year) : null].filter(Boolean).join(' · ');

  return (
    <article className="proj group">
      <a
        href={href}
        target={href ? '_blank' : undefined}
        rel="noopener"
        onClick={toggle}
        className="relative block w-full overflow-hidden rounded-img bg-surface"
        style={{ aspectRatio: '1' }}
        data-cursor={href ? 'play' : undefined}
        onMouseEnter={enter}
        onMouseLeave={leave}
        aria-label={href ? `Escuchar ${p.title} de ${p.artist}` : `${p.title} de ${p.artist}`}
      >
        <div className="proj-media absolute inset-0">
          {coverOk ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={imgRef} src={src} alt={`Portada de ${p.title} de ${p.artist}`} loading="lazy" onError={() => setCoverOk(false)} className="proj-img h-full w-full object-cover" />
              {/* rebanadas RGB para el glitch del reveal */}
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="proj-slice pointer-events-none absolute inset-x-0 opacity-0"
                  style={{ top: `${(i / 6) * 100}%`, height: `${100 / 6}%`, backgroundImage: `url(${src})`, backgroundSize: '100% 600%', backgroundPosition: `0 ${(i / 5) * 100}%`, mixBlendMode: i % 2 ? 'screen' : 'multiply', filter: i % 2 ? 'hue-rotate(-30deg) saturate(3)' : 'hue-rotate(160deg) saturate(3)' }}
                />
              ))}
            </>
          ) : (
            <div className="proj-img cover-fallback flex h-full w-full flex-col justify-between p-6 md:p-8">
              <span className="mono text-paper/70">{p.artist}</span>
              <span className="font-display text-[11vw] leading-[0.9] tracking-[-0.03em] text-paper md:text-[4vw]">{p.title}</span>
            </div>
          )}
        </div>
        <div className={`absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/60 to-transparent p-6 text-paper transition-opacity duration-500 ${hover ? 'opacity-100' : 'opacity-0'}`}>
          <Waveform active={hover} />
        </div>
      </a>
      <div className="proj-meta mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-display text-[22px] leading-tight text-light">{p.title}</p>
          <p className="mono mt-1 text-muted">{p.artist}</p>
        </div>
        {href ? (
          <button
            onClick={toggle}
            aria-expanded={open}
            className={`mono shrink-0 rounded-full border px-3 py-2 transition-colors hover:border-red hover:bg-red ${open ? 'border-red bg-red text-paper' : 'border-[#444] text-light'}`}
          >
            {open ? '■ CERRAR' : '▶ ESCUCHAR'}
          </button>
        ) : (
          <span className="mono shrink-0 rounded-full border border-[#333] px-3 py-2 text-muted">PRÓXIMAMENTE</span>
        )}
      </div>
      {open && href && (
        <div className="mt-4 flex flex-col gap-2">
          <SpotifyPlayer url={href} title={`${p.title} de ${p.artist}`} />
          <a href={href} target="_blank" rel="noopener" className="mono self-end text-muted hover:text-red">
            ABRIR EN SPOTIFY ↗
          </a>
        </div>
      )}
      {credits &&
        (p.redCaption ? (
          <EchoText as="p" lines={[credits]} className="mono mt-3 text-red" ghostClassName="text-red" ghosts={1} options={{ start: 'top 92%' }} />
        ) : (
          <p className="proj-cap mono mt-3 text-light/70">{credits}</p>
        ))}
      <span className="sr-only">Proyecto {index + 1}</span>
    </article>
  );
}

/** Grid editorial asimétrico de 2 columnas desfasadas */
export default function ProjectsGrid() {
  const ref = useRef<HTMLElement>(null);
  const left = projects.filter((_, i) => i % 2 === 0);
  const right = projects.filter((_, i) => i % 2 === 1);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.proj').forEach((card) => {
        const media = card.querySelector('.proj-media');
        const img = card.querySelector('.proj-img');
        const slices = card.querySelectorAll<HTMLElement>('.proj-slice');
        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 85%', once: true } });
        tl.fromTo(media, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.out' }, 0)
          .fromTo(img, { scale: 1.2 }, { scale: 1, duration: 1.2, ease: 'expo.out' }, 0)
          // glitch RGB 150 ms
          .set(slices, { opacity: 0.9, x: () => gsap.utils.random(-40, 40) }, 0.18)
          .set(slices, { x: () => gsap.utils.random(-20, 20) }, 0.25)
          .set(slices, { opacity: 0, x: 0 }, 0.33)
          .from(card.querySelectorAll('.proj-meta, .proj-cap'), { y: 10, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08 }, 0.3);
      });
      if (!isMobile()) {
        gsap.fromTo('.col-right', { y: 0 }, { y: -160, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } });
      }
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="section-dark relative z-10 px-5 pb-6 md:px-12 md:pb-10">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-16 md:grid-cols-12 md:gap-8">
        <div className="col-left flex flex-col gap-16 md:col-span-5 md:gap-32">
          {left.map((p) => (
            <ProjectCard key={p.artist} p={p} index={projects.indexOf(p)} />
          ))}
        </div>
        <div className="col-right flex flex-col gap-16 md:col-span-6 md:col-start-7 md:gap-32 md:pt-48">
          {right.map((p) => (
            <ProjectCard key={p.artist} p={p} index={projects.indexOf(p)} />
          ))}
        </div>
      </div>
    </section>
  );
}
