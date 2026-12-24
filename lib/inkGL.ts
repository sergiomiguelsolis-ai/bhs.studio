/**
 * Render de la mancha de tinta del Hero en WebGL (GPU).
 *
 * Reemplaza el filtro SVG "goo" (feGaussianBlur por cuadro) y el clip-path de las letras
 * rojas, que repintaban todo en CPU en cada cuadro. Aquí todo es un solo shader:
 *  - la tinta es una unión suave (smooth-min) de círculos + filamentos → mismo efecto "goo";
 *  - las gotas son círculos con su estela;
 *  - las letras de foil rojo se pre-dibujan una vez en un atlas y el shader las muestra
 *    solo dentro de la mancha, con su bamboleo (escala/rotación por letra).
 */

export const MAX_BLOBS = 11;
export const MAX_STRANDS = 5;
export const MAX_DROPS = 28;
export const MAX_LETTERS = 20;

export type InkFrame = {
  blobs: Float32Array; // x, y, r  (MAX_BLOBS * 3)
  strands: Float32Array; // p0x p0y cx cy p1x p1y width _ (MAX_STRANDS * 8)
  drops: Float32Array; // x y r _  (MAX_DROPS * 4)
  tails: Float32Array; // x1 y1 w _ (MAX_DROPS * 4)
  dropCount: number;
  wobble: Float32Array; // scaleX scaleY rot _ (MAX_LETTERS * 4)
};

const VERT = `
attribute vec2 a;
void main(){ gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;       // tamaño del canvas en px físicos
uniform vec2 uOrigin;    // esquina sup-izq del canvas en coords css del wordmark
uniform float uDpr;
uniform vec3 uBlob[${MAX_BLOBS}];
uniform vec4 uStrandA[${MAX_STRANDS}]; // p0, mid
uniform vec4 uStrandB[${MAX_STRANDS}]; // p1, width, _
uniform vec4 uDrop[${MAX_DROPS}];
uniform vec4 uTail[${MAX_DROPS}];
uniform int uDropCount;
uniform vec4 uLBox[${MAX_LETTERS}];   // caja de la letra en coords css (x, y, w, h) con margen
uniform vec4 uLWob[${MAX_LETTERS}];   // scaleX, scaleY, rot, atlasX (css)
uniform int uLetterCount;
uniform vec2 uAtlas;      // tamaño del atlas en css px
uniform sampler2D uTex;
uniform float uK;

float smin(float a, float b, float k){
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float seg(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
  return length(pa - ba * h);
}

void main(){
  vec2 fc = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = uOrigin + fc / uDpr;
  float aa = 0.75;

  // ---- tinta (unión suave de círculos + filamentos)
  float d = 1e5;
  float red = 1e5;
  for (int i = 0; i < ${MAX_BLOBS}; i++) {
    vec3 b = uBlob[i];
    if (b.z < 0.5) continue;
    float di = length(p - b.xy);
    d = smin(d, di - b.z * 1.05, uK);
    red = min(red, di - b.z * 0.92);
  }
  for (int i = 0; i < ${MAX_STRANDS}; i++) {
    vec4 A = uStrandA[i];
    vec4 B = uStrandB[i];
    if (B.z < 0.05) continue;
    // como en el goo original, el filamento solo no se ve: únicamente estira el borde de la mancha
    float ds = min(seg(p, A.xy, A.zw), seg(p, A.zw, B.xy)) + 4.0 - B.z;
    d = smin(d, ds, uK);
  }
  float ink = 1.0 - smoothstep(-aa, aa, d);

  // ---- gotas + estela (sin goo, como antes)
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    if (i >= uDropCount) break;
    vec4 dr = uDrop[i];
    vec4 tl = uTail[i];
    float dd = length(p - dr.xy) - dr.z;
    if (tl.z > 0.0) dd = min(dd, seg(p, tl.xy, dr.xy) - tl.z * 0.5);
    ink = max(ink, 1.0 - smoothstep(-aa, aa, dd));
  }

  vec4 col = vec4(0.043, 0.043, 0.043, 1.0) * ink;

  // ---- letras rojas dentro de la mancha
  float m = 1.0 - smoothstep(-aa, aa, red);
  if (m > 0.0) {
    vec4 L = vec4(0.0);
    for (int i = 0; i < ${MAX_LETTERS}; i++) {
      if (i >= uLetterCount) break;
      vec4 bx = uLBox[i];
      vec4 wb = uLWob[i];
      vec2 c = vec2(bx.x + bx.z * 0.5, bx.y + bx.w * 0.6);
      vec2 q = p - c;
      float cs = cos(-wb.z), sn = sin(-wb.z);
      q = vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y) / wb.xy + c;
      vec2 lp = q - bx.xy;
      if (lp.x < 0.0 || lp.y < 0.0 || lp.x > bx.z || lp.y > bx.w) continue;
      vec4 s = texture2D(uTex, vec2(wb.w + lp.x, lp.y) / uAtlas);
      L = s + L * (1.0 - s.a);
    }
    L *= m;
    col = L + col * (1.0 - L.a);
  }
  gl_FragColor = col;
}
`;

type Letter = { ch: string; x: number; y: number; w: number; h: number };

export class InkGL {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  tex: WebGLTexture;
  u: Record<string, WebGLUniformLocation | null> = {};
  letters: { box: Float32Array; atlasX: Float32Array; count: number } = { box: new Float32Array(MAX_LETTERS * 4), atlasX: new Float32Array(MAX_LETTERS), count: 0 };
  atlasSize = [1, 1];
  dpr = 1;
  origin = [0, 0];
  cleared = false;

  private static cache = new WeakMap<HTMLCanvasElement, InkGL>();

  /** Una instancia por canvas: se reutiliza si el efecto de React vuelve a correr. */
  static create(canvas: HTMLCanvasElement): InkGL | null {
    const prev = InkGL.cache.get(canvas);
    if (prev && !prev.gl.isContextLost()) return prev;
    try {
      const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'high-performance' }) as WebGLRenderingContext | null;
      if (!gl || gl.isContextLost()) return null;
      const inst = new InkGL(canvas, gl);
      InkGL.cache.set(canvas, inst);
      return inst;
    } catch {
      return null;
    }
  }

  private constructor(canvas: HTMLCanvasElement, gl: WebGLRenderingContext) {
    this.canvas = canvas;
    this.gl = gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
    this.prog = prog;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uRes', 'uOrigin', 'uDpr', 'uBlob', 'uStrandA', 'uStrandB', 'uDrop', 'uTail', 'uDropCount', 'uLBox', 'uLWob', 'uLetterCount', 'uAtlas', 'uTex', 'uK'])
      this.u[n] = gl.getUniformLocation(prog, n);
    this.tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(this.u.uTex, 0);
  }

  /** Tamaño del canvas: (ox, oy) es su esquina en coords del wordmark; cw/ch en css px. */
  resize(ox: number, oy: number, cw: number, ch: number) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.origin = [ox, oy];
    this.canvas.width = Math.max(1, Math.round(cw * this.dpr));
    this.canvas.height = Math.max(1, Math.round(ch * this.dpr));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.cleared = false;
  }

  /** Pre-dibuja las letras de foil rojo (gradiente + sombras) en un atlas, una celda por letra. */
  buildLetters(letters: Letter[], font: string, fontSize: number) {
    const pad = Math.ceil(fontSize * 0.12);
    const list = letters.filter((l) => l.ch.trim()).slice(0, MAX_LETTERS);
    const scale = this.dpr;
    let ax = 0;
    const cells = list.map((l) => {
      const c = { l, ax, w: l.w + pad * 2, h: l.h + pad * 2 };
      ax += c.w + 2;
      return c;
    });
    const aw = Math.max(1, ax);
    const ah = Math.max(1, ...cells.map((c) => c.h));
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(aw * scale);
    cv.height = Math.ceil(ah * scale);
    const g = cv.getContext('2d')!;
    g.scale(scale, scale);
    g.font = font;
    g.textBaseline = 'alphabetic';
    const met = g.measureText('BHSOU');
    const asc = met.fontBoundingBoxAscent ?? fontSize * 0.9;
    const desc = met.fontBoundingBoxDescent ?? fontSize * 0.25;

    // capa temporal para encadenar las dos sombras como el CSS (drop-shadow blanco → drop-shadow negro)
    const tmp = document.createElement('canvas');
    tmp.width = cv.width;
    tmp.height = cv.height;
    const t = tmp.getContext('2d')!;
    t.scale(scale, scale);
    t.font = font;
    t.textBaseline = 'alphabetic';

    cells.forEach(({ l, ax: cx }) => {
      const x0 = cx + pad;
      const y0 = pad;
      const base = y0 + (l.h - (asc + desc)) / 2 + asc;
      // gradiente CSS de 172° sobre la caja de la letra
      const ang = (172 * Math.PI) / 180;
      const dx = Math.sin(ang);
      const dy = -Math.cos(ang);
      const len = Math.abs(l.w * dx) + Math.abs(l.h * dy);
      const mx = x0 + l.w / 2;
      const my = y0 + l.h / 2;
      const gr = t.createLinearGradient(mx - (dx * len) / 2, my - (dy * len) / 2, mx + (dx * len) / 2, my + (dy * len) / 2);
      [
        [0, '#ffb3b7'], [0.18, '#ff3b45'], [0.34, '#e1121b'], [0.52, '#8a070c'], [0.66, '#ff5a61'], [0.8, '#c10f17'], [1, '#5c0307'],
      ].forEach(([o, c]) => gr.addColorStop(o as number, c as string));
      t.fillStyle = gr;
      t.shadowColor = 'rgba(255,255,255,0.25)';
      t.shadowOffsetX = 0;
      t.shadowOffsetY = fontSize * 0.02 * scale;
      t.shadowBlur = 0;
      t.fillText(l.ch, x0, base);
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.shadowColor = 'rgba(0,0,0,0.6)';
    g.shadowOffsetY = fontSize * 0.04 * scale;
    g.shadowBlur = fontSize * 0.04 * scale;
    g.drawImage(tmp, 0, 0);

    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    this.atlasSize = [cv.width / scale, cv.height / scale];
    const box = this.letters.box;
    cells.forEach((c, i) => {
      box[i * 4] = c.l.x - pad;
      box[i * 4 + 1] = c.l.y - pad;
      box[i * 4 + 2] = c.w;
      box[i * 4 + 3] = c.h;
      this.letters.atlasX[i] = c.ax;
    });
    this.letters.count = cells.length;
    this.pad = pad;
  }
  pad = 0;
  private wob = new Float32Array(MAX_LETTERS * 4);
  private lbox = new Float32Array(MAX_LETTERS * 4);

  clear() {
    if (this.cleared) return;
    const gl = this.gl;
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.cleared = true;
  }

  /** bounds: zona a pintar en coords del wordmark (x0, y0, x1, y1); el resto ni se toca. */
  draw(f: InkFrame, k: number, bounds: [number, number, number, number]) {
    const gl = this.gl;
    const u = this.u;
    // borra lo del cuadro anterior y limita el shader al rectángulo de la mancha + gotas
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const W = this.canvas.width;
    const H = this.canvas.height;
    const sx0 = Math.max(0, Math.floor((bounds[0] - this.origin[0]) * this.dpr));
    const sy0 = Math.max(0, Math.floor((bounds[1] - this.origin[1]) * this.dpr));
    const sx1 = Math.min(W, Math.ceil((bounds[2] - this.origin[0]) * this.dpr));
    const sy1 = Math.min(H, Math.ceil((bounds[3] - this.origin[1]) * this.dpr));
    if (sx1 <= sx0 || sy1 <= sy0) {
      this.cleared = true;
      return;
    }
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(sx0, H - sy1, sx1 - sx0, sy1 - sy0);
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform2f(u.uOrigin, this.origin[0], this.origin[1]);
    gl.uniform1f(u.uDpr, this.dpr);
    gl.uniform1f(u.uK, k);
    gl.uniform3fv(u.uBlob, f.blobs);
    const A = new Float32Array(MAX_STRANDS * 4);
    const B = new Float32Array(MAX_STRANDS * 4);
    for (let i = 0; i < MAX_STRANDS; i++) {
      const s = f.strands;
      const o = i * 8;
      // punto medio de la curva cuadrática (t = 0.5)
      const mx = 0.25 * s[o] + 0.5 * s[o + 2] + 0.25 * s[o + 4];
      const my = 0.25 * s[o + 1] + 0.5 * s[o + 3] + 0.25 * s[o + 5];
      A.set([s[o], s[o + 1], mx, my], i * 4);
      B.set([s[o + 4], s[o + 5], s[o + 6], 0], i * 4);
    }
    gl.uniform4fv(u.uStrandA, A);
    gl.uniform4fv(u.uStrandB, B);
    gl.uniform4fv(u.uDrop, f.drops);
    gl.uniform4fv(u.uTail, f.tails);
    gl.uniform1i(u.uDropCount, f.dropCount);
    // letras: caja con margen + bamboleo (el pivote es 50% / 60% de la caja, como el transform-origin del CSS)
    const n = this.letters.count;
    for (let i = 0; i < n; i++) {
      this.lbox[i * 4] = this.letters.box[i * 4];
      this.lbox[i * 4 + 1] = this.letters.box[i * 4 + 1];
      this.lbox[i * 4 + 2] = this.letters.box[i * 4 + 2];
      this.lbox[i * 4 + 3] = this.letters.box[i * 4 + 3];
      this.wob[i * 4] = f.wobble[i * 4];
      this.wob[i * 4 + 1] = f.wobble[i * 4 + 1];
      this.wob[i * 4 + 2] = f.wobble[i * 4 + 2];
      this.wob[i * 4 + 3] = this.letters.atlasX[i];
    }
    gl.uniform4fv(u.uLBox, this.lbox);
    gl.uniform4fv(u.uLWob, this.wob);
    gl.uniform1i(u.uLetterCount, n);
    gl.uniform2f(u.uAtlas, this.atlasSize[0], this.atlasSize[1]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.cleared = false;
  }

  /** Deja el canvas transparente (el contexto se conserva para reutilizarlo). */
  destroy() {
    this.cleared = false;
    this.clear();
  }
}
