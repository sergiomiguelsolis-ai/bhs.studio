'use client';
import { spotifyEmbed } from '@/lib/spotify';

/**
 * Reproductor oficial de Spotify dentro del sitio.
 * Con sesión de Spotify se escucha la canción completa; sin sesión, una vista previa de 30 s.
 */
export default function SpotifyPlayer({ url, title, className = '' }: { url: string; title: string; className?: string }) {
  const e = spotifyEmbed(url);
  if (!e) return null;
  const height = e.type === 'track' || e.type === 'episode' ? 152 : 352;
  return (
    <iframe
      title={`Reproductor de Spotify: ${title}`}
      src={e.src}
      width="100%"
      height={height}
      loading="lazy"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      className={`block rounded-[12px] border-0 bg-surface ${className}`}
    />
  );
}
