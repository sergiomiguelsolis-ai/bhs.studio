/**
 * Encuentra el punto "más sólido" de una letra: el píxel más alejado de cualquier borde
 * (transformada de distancia sobre el glifo dibujado en canvas).
 * Devuelve coordenadas en pantalla y el radio del círculo negro que cabe ahí.
 */
type Glyph = { dx: number; dy: number; r: number }; // relativo al origen del glifo, en em
const cache = new Map<string, Glyph>();

function glyphCore(ch: string, weight: string, family: string): Glyph {
  const S = 200;
  const key = `${ch}|${weight}|${family}`;
  const hit = cache.get(key);
  if (hit) return hit;
  // si la fuente aún no carga, el canvas usaría otra: no guardar ese resultado
  const ready = typeof document.fonts?.check !== 'function' || document.fonts.check(`${weight} ${S}px ${family}`, ch);
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  const font = `${weight} ${S}px ${family}`;
  ctx.font = font;
  const m = ctx.measureText(ch);
  const pad = 4;
  const W = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + pad * 2;
  const H = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + pad * 2;
  c.width = W;
  c.height = H;
  ctx.font = font;
  ctx.textBaseline = 'alphabetic';
  const x0 = pad + m.actualBoundingBoxLeft;
  const y0 = pad + m.actualBoundingBoxAscent;
  ctx.fillText(ch, x0, y0);
  const a = ctx.getImageData(0, 0, W, H).data;
  const INF = 1e9;
  const d = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) d[i] = a[i * 4 + 3] > 128 ? INF : 0;
  // chamfer 3-4 (aprox. euclidiana), dos pasadas
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[y * W + x]);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!d[i]) continue;
      d[i] = Math.min(d[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4);
    }
  for (let y = H - 1; y >= 0; y--)
    for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x;
      if (!d[i]) continue;
      d[i] = Math.min(d[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4);
    }
  let best = 0;
  let bx = 0;
  let by = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const v = d[y * W + x];
      if (v > best) {
        best = v;
        bx = x;
        by = y;
      }
    }
  const g = { dx: (bx + 0.5 - x0) / S, dy: (by + 0.5 - y0) / S, r: best / 3 / S };
  if (ready) cache.set(key, g);
  return g;
}

/** Para cada letra candidata calcula el zoom necesario para cubrir la pantalla y devuelve la mejor. */
export function bestZoomTarget(letters: HTMLElement[], vw: number, vh: number) {
  let best: { x: number; y: number; scale: number } | null = null;
  for (const el of letters) {
    const ch = el.textContent?.trim();
    if (!ch) continue;
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    const g = glyphCore(ch, cs.fontWeight, cs.fontFamily);
    // línea base: un marcador vacío alineado a baseline
    const mk = document.createElement('span');
    mk.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    el.appendChild(mk);
    const base = mk.getBoundingClientRect().top;
    el.removeChild(mk);
    const left = el.getBoundingClientRect().left;
    const x = left + g.dx * size;
    const y = base + g.dy * size;
    const r = Math.max(1, g.r * size * 0.9); // margen para el antialias del borde
    const far = Math.max(Math.hypot(x, y), Math.hypot(vw - x, y), Math.hypot(x, vh - y), Math.hypot(vw - x, vh - y));
    const scale = (far / r) * 1.05;
    if (!best || scale < best.scale) best = { x, y, scale };
  }
  return best;
}
