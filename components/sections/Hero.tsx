'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, EASE, prefersReducedMotion, isMobile } from '@/lib/gsap';
import { brand, hero, nav } from '@/data/studio';
import { whatsappLink } from '@/lib/whatsapp';
import { routes } from '@/lib/routes';
import { bestZoomTarget } from '@/lib/solidPoint';
import { InkGL, MAX_BLOBS, MAX_STRANDS, MAX_DROPS, MAX_LETTERS, type InkFrame } from '@/lib/inkGL';
import { heroCover } from '@/lib/heroCover';

/**
 * HERO — tarjeta hueso con el wordmark gigante.
 * Animación "ink burst": una mancha de tinta negra recorre el wordmark
 * (abajo-izq → arriba-der) y dentro de ella aparecen las letras como globos
 * de foil rojo que se inflan y desinflan. Gotas negras salen disparadas.
 * Al hacer scroll: zoom tipográfico a través de una letra de HOUSE hacia el manifiesto.
 */
export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const ink = useRef<SVGSVGElement>(null);
  const clip = useRef<SVGClipPathElement>(null);
  const glCanvas = useRef<HTMLCanvasElement>(null);
  const redLayer = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState<number | null>(null);
  const [twoLines, setTwoLines] = useState(false);

  // ---------- Ajuste del wordmark al ancho ----------
  useEffect(() => {
    const fit = () => {
      const m = measure.current;
      const b = box.current;
      if (!m || !b) return;
      const mobile = window.innerWidth < 768;
      setTwoLines(mobile);
      const lines = Array.from(m.children) as HTMLElement[];
      const widest = mobile ? Math.max(...lines.slice(1).map((l) => l.offsetWidth)) : lines[0].offsetWidth;
      const avail = b.clientWidth;
      setFontSize(Math.floor(((100 * avail) / widest) * 0.98));
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  // cuando el wordmark ya se pintó con su tamaño final, recalcular triggers (y el punto del zoom)
  useEffect(() => {
    if (fontSize == null) return;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [fontSize, twoLines]);

  // ---------- Entrada + transición de scroll ----------
  useEffect(() => {
    if (!section.current || !card.current) return;
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.from('.hero-fade', { opacity: 0, duration: 0.8, stagger: 0.05 });
        return;
      }
      heroCover.active = true;
      const tl = gsap.timeline({ delay: 0.15 });
      tl.from('.hero-letter', { scaleY: 0.6, opacity: 0, transformOrigin: '50% 100%', duration: 1.4, ease: EASE.inflate, stagger: 0.05 })
        .from('.hero-fade', { y: 14, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.06 }, 0.3)
        .from('.hero-ink', { opacity: 0, duration: 0.8 }, 0.8);

      // ---- Zoom tipográfico: el Hero queda fijo (sticky) y el título entra a la pantalla
      // a través de la parte más gruesa de una letra de HOUSE. Sin pin de GSAP:
      // el DOM no se mueve, así que ir y volver no truena.
      const b = box.current!;
      let target = { x: 0, y: 0, scale: 40 };
      const measureTarget = () => {
        const prev = b.style.transform;
        b.style.transform = 'none';
        const letters = Array.from(b.querySelectorAll<HTMLElement>('h1 .hero-letter'));
        // letras de "HOUSE" (en escritorio es la 2a palabra de la línea; en celular la 2a línea)
        const text = letters.map((l) => l.textContent ?? '').join('');
        const at = text.replace(/\u00a0/g, ' ').indexOf('HOUSE');
        const house = at >= 0 ? letters.slice(at, at + 5) : letters;
        const t = bestZoomTarget(house, window.innerWidth, window.innerHeight);
        const r = b.getBoundingClientRect();
        b.style.transform = prev;
        if (t) target = { x: t.x - r.left, y: t.y - r.top, scale: Math.min(Math.max(t.scale, 12), 160) };
        gsap.set(b, { transformOrigin: `${target.x}px ${target.y}px` });
      };
      const mf = document.querySelector<HTMLElement>('#manifiesto .mf-inner');

      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
            invalidateOnRefresh: true,
            onRefreshInit: measureTarget,
            onUpdate: (st) => (heroCover.progress = st.progress),
          },
        })
        // 0–20 %: lo periférico se va
        .fromTo('.hero-top', { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: 0.18, ease: 'power1.in' }, 0)
        .fromTo('.hero-bottom', { opacity: 1, y: 0 }, { opacity: 0, y: 30, duration: 0.18, ease: 'power1.in' }, 0)
        .fromTo('.hero-inkwrap', { opacity: 1 }, { opacity: 0, duration: 0.12 }, 0)
        // el título crece de forma exponencial hasta que la letra negra llena todo
        .fromTo(b, { scale: 1 }, { scale: () => target.scale, duration: 0.64, ease: 'expo.in' }, 0.08)
        // cuando la pantalla ya va más de la mitad en negro, el manifiesto empieza a aparecer
        .fromTo('.hero-sticky', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.22, ease: 'power1.in' }, 0.6)
        .fromTo(mf, { opacity: 0 }, { opacity: 1, duration: 0.26, ease: 'power2.out' }, 0.6);

      // Mientras el manifiesto sube detrás del Hero fijo, se compensa su desplazamiento para que
      // aparezca ya centrado en pantalla (sin hueco negro arriba). Va sin suavizado para no tambalearse.
      const travel = () => (section.current ? section.current.offsetHeight - window.innerHeight : 0);
      if (mf)
        gsap.fromTo(
          mf,
          { y: () => -0.42 * travel() + 40 },
          {
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: section.current,
              start: () => `top+=${0.58 * travel()} top`,
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
    }, section);
    return () => {
      heroCover.active = false;
      ctx.revert();
    };
  }, []);

  // ---------- Mancha de tinta + gotas (loop ~3 s) ----------
  useEffect(() => {
    if (prefersReducedMotion() || fontSize == null) return;
    const b = box.current;
    const svg = ink.current;
    const cp = clip.current;
    if (!b || !svg || !cp) return;

    // ---- Render en GPU (WebGL). Si no hay WebGL se usa el SVG de siempre.
    const card = b.closest('.rounded-hero') as HTMLElement | null;
    let gl = glCanvas.current ? InkGL.create(glCanvas.current) : null;
    // si el navegador tira el contexto WebGL (p. ej. app en segundo plano), se vuelve al SVG
    const onLost = (e: Event) => {
      e.preventDefault();
      gl = null;
      svg.style.display = '';
      if (redLayer.current) redLayer.current.style.display = '';
    };
    glCanvas.current?.addEventListener('webglcontextlost', onLost);
    const frame: InkFrame = {
      blobs: new Float32Array(MAX_BLOBS * 3),
      strands: new Float32Array(MAX_STRANDS * 8),
      drops: new Float32Array(MAX_DROPS * 4),
      tails: new Float32Array(MAX_DROPS * 4),
      dropCount: 0,
      wobble: new Float32Array(MAX_LETTERS * 4),
    };
    const wobSeeds = Array.from({ length: MAX_LETTERS }, () => Array.from({ length: 6 }, () => Math.random() * Math.PI * 2));
    if (gl) {
      svg.style.display = 'none';
      if (redLayer.current) redLayer.current.style.display = 'none';
    }
    const layoutGL = () => {
      if (!gl || !card || !glCanvas.current) return;
      const prev = b.style.transform;
      b.style.transform = 'none';
      const br = b.getBoundingClientRect();
      const cr = card.getBoundingClientRect();
      b.style.transform = prev;
      const ox = cr.left - br.left;
      const oy = cr.top - br.top;
      Object.assign(glCanvas.current.style, { left: `${ox}px`, top: `${oy}px`, width: `${cr.width}px`, height: `${cr.height}px` });
      gl.resize(ox, oy, cr.width, cr.height);
      const h1 = b.querySelector('h1') as HTMLElement;
      const cs = getComputedStyle(h1);
      const fs = parseFloat(cs.fontSize);
      const letters = Array.from(h1.querySelectorAll<HTMLElement>('.hero-letter')).map((el) => ({
        ch: el.textContent ?? '',
        x: el.offsetLeft + h1.offsetLeft,
        y: el.offsetTop + h1.offsetTop,
        w: el.offsetWidth,
        h: el.offsetHeight,
      }));
      gl.buildLetters(letters, `${cs.fontWeight} ${fs}px ${cs.fontFamily}`, fs);
    };

    const NS = 'http://www.w3.org/2000/svg';
    const blobG = svg.querySelector('.ink-blob') as SVGGElement;
    const dropG = svg.querySelector('.ink-drops') as SVGGElement;
    const BLOBS = 11;
    const inkEls: SVGEllipseElement[] = [];
    const clipEls: SVGEllipseElement[] = [];
    blobG.innerHTML = '';
    cp.innerHTML = '';
    for (let i = 0; i < BLOBS; i++) {
      const e = document.createElementNS(NS, 'ellipse');
      blobG.appendChild(e);
      inkEls.push(e);
      const c = document.createElementNS(NS, 'ellipse');
      cp.appendChild(c);
      clipEls.push(c);
    }
    // filamentos
    const strands: SVGPathElement[] = [];
    for (let i = 0; i < 5; i++) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', '#0B0B0B');
      p.setAttribute('stroke-linecap', 'round');
      blobG.appendChild(p);
      strands.push(p);
    }

    const seeds = Array.from({ length: BLOBS }, (_, i) => ({
      ox: (Math.random() - 0.5) * 1.6,
      oy: (Math.random() - 0.5) * 1.1,
      r: i === 0 ? 1 : 0.35 + Math.random() * 0.55,
      sp: 1 + Math.random() * 2,
      ph: Math.random() * Math.PI * 2,
    }));
    type Drop = { x: number; y: number; vx: number; vy: number; r: number; life: number; el: SVGCircleElement; sx: number; sy: number; tr: SVGLineElement };
    const drops: Drop[] = [];
    const mobile = isMobile();
    const dropCap = mobile ? 12 : 28;

    let w = 0;
    let h = 0;
    const size = () => {
      w = b.offsetWidth;
      h = b.offsetHeight;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      layoutGL();
    };
    size();
    document.fonts?.ready.then(layoutGL);
    const ro = new ResizeObserver(size);
    ro.observe(b);

    // ---- Seguimiento del cursor ----
    // En equipos con mouse la mancha sigue al cursor por toda la tarjeta del hero.
    // En pantallas táctiles (sin hover) recorre el wordmark sola, como antes.
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const hoverArea = (b.closest('section') as HTMLElement) ?? b;
    const target = { x: -0.3 * (b.offsetWidth || 1000), y: 0, active: false };
    const pos = { x: target.x, y: 0, vx: 0, vy: 0 };
    let presence = 0; // 0 → 1, la mancha se infla al entrar y se desinfla al salir
    const trail: { x: number; y: number }[] = Array.from({ length: 14 }, () => ({ x: pos.x, y: pos.y }));
    const onMove = (e: PointerEvent) => {
      const r = b.getBoundingClientRect();
      target.x = e.clientX - r.left;
      target.y = e.clientY - r.top;
      target.active = true;
    };
    const onLeave = () => (target.active = false);
    if (finePointer) {
      hoverArea.addEventListener('pointermove', onMove);
      hoverArea.addEventListener('pointerleave', onLeave);
    }
    // En celular la mancha sigue al dedo: donde toca o arrastra, ahí pasa.
    // Se usan eventos touch pasivos para no bloquear el scroll del hero.
    let touchUntil = 0; // mientras now < touchUntil manda el dedo; luego vuelve el loop automático
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const r = b.getBoundingClientRect();
      target.x = t.clientX - r.left;
      target.y = t.clientY - r.top;
      target.active = true;
      if (e.type === 'touchstart' && presence < 0.15) {
        // si la mancha no estaba visible, nace bajo el dedo en lugar de volar desde lejos
        pos.x = target.x;
        pos.y = target.y;
        pos.vx = 0;
        pos.vy = 0;
      }
      touchUntil = Infinity;
    };
    const onTouchEnd = () => {
      target.active = false;
      touchUntil = performance.now() + 1400;
    };
    if (!finePointer) {
      hoverArea.addEventListener('touchstart', onTouch, { passive: true });
      hoverArea.addEventListener('touchmove', onTouch, { passive: true });
      hoverArea.addEventListener('touchend', onTouchEnd, { passive: true });
      hoverArea.addEventListener('touchcancel', onTouchEnd, { passive: true });
    }

    const CYCLE = 3.2;
    const t0 = performance.now();
    let lastSpawn = 0;
    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(b);

    const spawn = (x: number, y: number, R: number, dirX: number, dirY: number, speed: number) => {
      if (drops.length >= dropCap) return;
      const el = document.createElementNS(NS, 'circle');
      const tr = document.createElementNS(NS, 'line');
      if (!gl) {
        tr.setAttribute('stroke', '#0B0B0B');
        tr.setAttribute('stroke-linecap', 'round');
        dropG.appendChild(tr);
        dropG.appendChild(el);
      }
      const base = Math.atan2(dirY, dirX);
      const ang = base + (Math.random() - 0.5) * 1.4;
      const sp = R * (1.5 + Math.random() * 2.5) + speed * 0.35;
      drops.push({ x, y, sx: x, sy: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - R * 1.2, r: 1.5 + Math.random() * R * 0.06, life: 0, el, tr });
    };

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || !w || heroCover.progress > 0.14) return;
      const time = now / 1000;

      let goal = 0;
      if (finePointer) {
        // En computadora la mancha ES el cursor: va pegada a él, sin retraso.
        goal = target.active ? 1 : 0;
        const nvx = dt > 0 ? (target.x - pos.x) / dt : 0;
        const nvy = dt > 0 ? (target.y - pos.y) / dt : 0;
        // la velocidad solo se suaviza para el estiramiento y las gotas, no para la posición
        pos.vx += (nvx - pos.vx) * 0.35;
        pos.vy += (nvy - pos.vy) * 0.35;
        if (presence < 0.05) {
          pos.vx = 0;
          pos.vy = 0;
        }
        pos.x = target.x;
        pos.y = target.y;
      } else if (now < touchUntil) {
        // Dedo: la mancha lo persigue con un resorte rápido (se siente líquida, sin brincos)
        goal = target.active ? 1 : 0;
        const k = 60;
        const ax = (target.x - pos.x) * k - pos.vx * 11;
        const ay = (target.y - pos.y) * k - pos.vy * 11;
        pos.vx += ax * dt;
        pos.vy += ay * dt;
        pos.x += pos.vx * dt;
        pos.y += pos.vy * dt;
      } else {
        // Celular (sin cursor): loop de ida y vuelta, izquierda → derecha → izquierda
        const phase = (((now - t0) / 1000) % (CYCLE * 2)) / CYCLE; // 0 → 2
        const p = phase < 1 ? phase : phase - 1;
        const e0 = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const e = phase < 1 ? e0 : 1 - e0;
        target.x = -0.12 * w + e * 1.24 * w;
        target.y = h * (0.78 - e * 0.5);
        goal = Math.sin(p * Math.PI);
        const k = 14;
        const ax = (target.x - pos.x) * k - pos.vx * 5.5;
        const ay = (target.y - pos.y) * k - pos.vy * 5.5;
        pos.vx += ax * dt;
        pos.vy += ay * dt;
        pos.x += pos.vx * dt;
        pos.y += pos.vy * dt;
      }
      presence += (goal - presence) * Math.min(1, dt * (goal > presence ? 14 : 4));
      trail.unshift({ x: pos.x, y: pos.y });
      trail.pop();

      const speed = Math.hypot(pos.vx, pos.vy);
      const stretch = Math.min(1, speed / (h * 6));
      const swell = presence;
      const cx = pos.x;
      const cy = pos.y;
      const R = h * (0.48 + 0.25 * stretch) * presence;

      seeds.forEach((s, i) => {
        // las primeras gotas forman el cuerpo; las demás siguen la estela (cola líquida)
        const tp = i < 5 ? { x: cx, y: cy } : trail[Math.min(trail.length - 1, (i - 4) * 2)];
        const tailShrink = i < 5 ? 1 : 1 - (i - 4) * 0.07;
        const x = tp.x + s.ox * R * 0.55 * (0.8 + 0.25 * Math.sin(time * s.sp + s.ph));
        const y = tp.y + s.oy * R * 0.55 * (0.8 + 0.25 * Math.cos(time * s.sp + s.ph));
        const r = Math.max(0, R * s.r * tailShrink * (0.85 + 0.15 * Math.sin(time * s.sp * 1.3 + s.ph)));
        if (gl) {
          frame.blobs[i * 3] = x;
          frame.blobs[i * 3 + 1] = y;
          frame.blobs[i * 3 + 2] = r;
          return;
        }
        inkEls[i].setAttribute('cx', x.toFixed(1));
        inkEls[i].setAttribute('cy', y.toFixed(1));
        inkEls[i].setAttribute('rx', (r * 1.08).toFixed(1));
        inkEls[i].setAttribute('ry', (r * 1.02).toFixed(1));
        // máscara de letras rojas (unidades objectBoundingBox)
        clipEls[i].setAttribute('cx', (x / w).toFixed(4));
        clipEls[i].setAttribute('cy', (y / h).toFixed(4));
        clipEls[i].setAttribute('rx', ((r * 0.92) / w).toFixed(4));
        clipEls[i].setAttribute('ry', ((r * 0.92) / h).toFixed(4));
      });
      strands.forEach((s, i) => {
        const dir = speed > 1 ? Math.atan2(pos.vy, pos.vx) : -Math.PI / 4;
        const a = dir + (i - 2) * 0.45 + Math.sin(time * 2 + i) * 0.15;
        const len = R * (0.4 + 0.5 * Math.sin(time * 3 + i * 2) + 1.4 * stretch) * swell;
        const x2 = cx + Math.cos(a) * (R + len);
        const y2 = cy + Math.sin(a) * (R + len);
        const mx = cx + Math.cos(a + 0.3) * (R + len * 0.5);
        const my = cy + Math.sin(a + 0.3) * (R + len * 0.5);
        const sw = (1.5 + 3.5 * stretch) * swell;
        if (gl) {
          frame.strands.set([cx, cy, mx, my, x2, y2, sw, 0], i * 8);
          return;
        }
        s.setAttribute('d', `M${cx},${cy} Q${mx},${my} ${x2},${y2}`);
        s.setAttribute('stroke-width', sw.toFixed(1));
      });

      // salpicaduras: más gotas cuanto más rápido se mueve
      const spawnEvery = finePointer ? 140 - 110 * stretch : 70;
      if (now - lastSpawn > spawnEvery && presence > 0.4 && (stretch > 0.08 || !finePointer)) {
        lastSpawn = now;
        const dx = speed > 1 ? pos.vx / speed : 0.7;
        const dy = speed > 1 ? pos.vy / speed : -0.7;
        spawn(cx + dx * R * 0.8, cy + dy * R * 0.8, Math.max(R, h * 0.2), dx, dy, speed);
      }
      const G = h * 2.4;
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.life += dt;
        d.vy += G * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const tl = Math.max(0, 1 - d.life * 3);
        if (!gl) {
          d.el.setAttribute('cx', d.x.toFixed(1));
          d.el.setAttribute('cy', d.y.toFixed(1));
          d.el.setAttribute('r', d.r.toFixed(1));
          d.tr.setAttribute('x1', (d.x - d.vx * 0.05 * tl).toFixed(1));
          d.tr.setAttribute('y1', (d.y - d.vy * 0.05 * tl).toFixed(1));
          d.tr.setAttribute('x2', d.x.toFixed(1));
          d.tr.setAttribute('y2', d.y.toFixed(1));
          d.tr.setAttribute('stroke-width', (d.r * 0.7).toFixed(1));
        }
        if (d.life > 1.6 || d.y > h * 1.6) {
          d.el.remove();
          d.tr.remove();
          drops.splice(i, 1);
        }
      }
      if (gl) {
        if (presence < 0.01 && drops.length === 0) {
          gl.clear();
          return;
        }
        frame.dropCount = drops.length;
        // rectángulo que ocupa la tinta en este cuadro
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        const grow = (x: number, y: number, r: number) => {
          if (x - r < x0) x0 = x - r;
          if (y - r < y0) y0 = y - r;
          if (x + r > x1) x1 = x + r;
          if (y + r > y1) y1 = y + r;
        };
        for (let i = 0; i < MAX_BLOBS; i++) if (frame.blobs[i * 3 + 2] > 0.5) grow(frame.blobs[i * 3], frame.blobs[i * 3 + 1], frame.blobs[i * 3 + 2] * 1.05 + 14);
        drops.forEach((d, i) => {
          grow(d.x, d.y, d.r + 2);
          grow(d.x - d.vx * 0.05, d.y - d.vy * 0.05, d.r + 2);
          const tl = Math.max(0, 1 - d.life * 3);
          frame.drops.set([d.x, d.y, d.r, 0], i * 4);
          frame.tails.set([d.x - d.vx * 0.05 * tl, d.y - d.vy * 0.05 * tl, d.r * 0.7, 0], i * 4);
        });
        // bamboleo de las letras rojas (antes era un tween de GSAP por letra)
        for (let i = 0; i < MAX_LETTERS; i++) {
          const q = wobSeeds[i];
          frame.wobble[i * 4] = 1 + 0.06 * Math.sin(time * (2.6 + q[3]) + q[0]);
          frame.wobble[i * 4 + 1] = 0.99 + 0.09 * Math.sin(time * (2.2 + q[4]) + q[1]);
          frame.wobble[i * 4 + 2] = 0.052 * Math.sin(time * (1.9 + q[5]) + q[2]);
        }
        gl.draw(frame, 22, [x0, y0, x1, y1]);
      }
    };
    raf = requestAnimationFrame(loop);

    // letras rojas: se inflan, arrugan y desinflan
    const redLetters = b.querySelectorAll<HTMLElement>('.red-letter');
    const wob = gl ? null : gsap.to(redLetters, {
      scaleX: () => gsap.utils.random(0.94, 1.06),
      scaleY: () => gsap.utils.random(0.9, 1.08),
      rotation: () => gsap.utils.random(-3, 3),
      duration: () => gsap.utils.random(0.5, 0.9),
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
      repeatRefresh: true,
      stagger: { each: 0.07, from: 'random' },
    });

    return () => {
      cancelAnimationFrame(raf);
      hoverArea.removeEventListener('pointermove', onMove);
      hoverArea.removeEventListener('pointerleave', onLeave);
      hoverArea.removeEventListener('touchstart', onTouch);
      hoverArea.removeEventListener('touchmove', onTouch);
      hoverArea.removeEventListener('touchend', onTouchEnd);
      hoverArea.removeEventListener('touchcancel', onTouchEnd);
      ro.disconnect();
      io.disconnect();
      wob?.kill();
      gl?.destroy();
      glCanvas.current?.removeEventListener('webglcontextlost', onLost);
      svg.style.display = '';
      if (redLayer.current) redLayer.current.style.display = '';
      drops.forEach((d) => {
        d.el.remove();
        d.tr.remove();
      });
    };
  }, [fontSize, twoLines]);

  const lines = twoLines ? brand.wordmark : [brand.wordmark.join(' ')];
  const word = (cls: string, letterCls: string) =>
    lines.map((line, li) => (
      <span key={li} className={`block whitespace-nowrap ${cls}`}>
        {line.split('').map((ch, i) => (
          <span key={i} className={`inline-block ${letterCls}`}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </span>
    ));

  return (
    <section ref={section} id="inicio" className="hero-track relative z-20">
      <div data-cursor-hide className="hero-sticky sticky top-0 h-[100svh] overflow-hidden bg-night p-3 md:p-4">
      <div ref={card} className="relative flex h-full flex-col overflow-hidden rounded-hero bg-paper text-ink">
        {/* Top */}
        <div className="hero-top flex items-start justify-between gap-6 p-5 md:p-8">
          <div className="flex max-w-[320px] flex-col gap-4 md:flex-row md:gap-8">
            <a href="#inicio" className="hero-fade text-[18px] font-bold leading-none tracking-tight" aria-label="Beach House Studio">
              {brand.logo}
              <sup className="text-[11px]">°</sup>
            </a>
            <p className="hero-fade text-[13px] leading-snug md:text-[15px]">
              {hero.intro[0]}
              <br />
              {hero.intro[1]}
            </p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <button className="hero-fade mono whitespace-nowrap hover:text-red" onClick={() => window.dispatchEvent(new Event('bh:menu'))}>
              MENÚ ↗
            </button>
            <nav className="hero-fade mono hidden gap-2 md:flex" aria-label="Principal">
              {nav.map((n, i) => (
                <span key={n.label} className="flex gap-2">
                  <a href={n.href} className="hover:text-red">
                    {n.label}
                  </a>
                  <span aria-hidden>·</span>
                </span>
              ))}
              <a href={routes.beats} className="text-red hover:underline">
                BEATS ↗
              </a>
            </nav>
          </div>
        </div>

        {/* Wordmark */}
        <div className="relative flex flex-1 items-center px-4 md:px-6">
          {/* medidor invisible a 100px */}
          <div ref={measure} aria-hidden className="pointer-events-none invisible absolute left-0 top-0 font-display tracking-[-0.04em]" style={{ fontSize: 100 }}>
            <span className="inline-block whitespace-nowrap">{brand.wordmark.join(' ')}</span>
            {brand.wordmark.map((l) => (
              <span key={l} className="block w-max whitespace-nowrap">
                {l}
              </span>
            ))}
          </div>

          <div ref={box} className="relative w-full" style={{ fontSize: fontSize ?? undefined, opacity: fontSize ? 1 : 0 }}>
            <h1 className="relative font-display leading-[0.82] tracking-[-0.04em]" aria-label="Beach House Studio">
              <span className="relative block" aria-hidden>
                {word('', 'hero-letter')}
              </span>
            </h1>

            <div className="hero-inkwrap pointer-events-none absolute inset-0">
            {/* Tinta + gotas */}
            <svg ref={ink} className="hero-ink pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              <defs>
                <filter id="goo" x="-50%" y="-100%" width="200%" height="300%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="blur" />
                  <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
                </filter>
                <clipPath id="inkClip" ref={clip} clipPathUnits="objectBoundingBox" />
              </defs>
              <g className="ink-blob" fill="#0B0B0B" filter="url(#goo)" />
              <g className="ink-drops" fill="#0B0B0B" />
            </svg>

            {/* Tinta + letras rojas en GPU (WebGL) */}
            <canvas ref={glCanvas} className="hero-ink pointer-events-none absolute" aria-hidden />

            {/* Letras de globo rojo dentro de la tinta (respaldo sin WebGL) */}
            <div
              ref={redLayer}
              className="hero-ink pointer-events-none absolute inset-0 font-display leading-[0.82] tracking-[-0.04em]"
              style={{ clipPath: 'url(#inkClip)' }}
              aria-hidden
            >
              {word('', 'red-letter foil-red')}
            </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="hero-bottom grid grid-cols-1 items-end gap-4 p-5 md:grid-cols-3 md:p-8">
          <a
            href="#cotizador"
            className="hero-fade mono inline-flex w-max items-center rounded-full bg-ink px-5 py-3 text-paper transition-colors duration-300 hover:bg-red"
          >
            {hero.cta}
          </a>
          <p className="hero-fade mono hidden text-center md:block">{hero.location}</p>
          <p className="hero-fade mono flex items-center gap-2 md:justify-end">
            <span className="blink inline-block h-2 w-2 rounded-full bg-red" aria-hidden />
            {hero.live}
          </p>
        </div>
      </div>
      </div>
    </section>
  );
}
