/** Convierte un link de Spotify (track, album o playlist) en la URL de su reproductor embebido. */
export function spotifyEmbed(url: string | null | undefined) {
  if (!url) return null;
  const m = url.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
  if (!m) return null;
  return { type: m[1], src: `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0` };
}
