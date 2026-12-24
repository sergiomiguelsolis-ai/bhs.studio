'use client';
/**
 * Motor de sonido.
 * - pop(): "pop" de globo suave para hovers (sintetizado, sin archivos).
 * - Pad de olas ambiental en loop (ruido filtrado con LFO).
 * - preview(src): reproduce 10 s de un MP3 con Howler; si no hay archivo
 *   reproduce un tono de muestra sintetizado.
 */
import { Howl } from 'howler';

type Listener = (on: boolean) => void;

class SoundEngine {
  enabled = false;
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private waves: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private listeners = new Set<Listener>();
  private howl: Howl | null = null;
  private synthStop: (() => void) | null = null;
  private previewTimer: ReturnType<typeof setTimeout> | null = null;
  private lastPop = 0;

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.6;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  toggle() {
    this.set(!this.enabled);
  }

  set(on: boolean) {
    this.enabled = on;
    if (on) {
      this.ensureCtx();
      this.startWaves();
    } else {
      this.stopWaves();
      this.stopPreview();
    }
    this.listeners.forEach((l) => l(on));
  }

  pop() {
    if (!this.enabled || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    if (now - this.lastPop < 0.06) return;
    this.lastPop = now;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 + Math.random() * 180, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.09);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.18, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  private startWaves() {
    if (!this.ctx || !this.master || this.waves) return;
    const ctx = this.ctx;
    const len = ctx.sampleRate * 6;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02; // ruido café
        d[i] = last * 3.5;
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    // "respiración" de las olas
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.12;
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain).connect(gain.gain);
    lfo.start();
    src.connect(lp).connect(gain).connect(this.master);
    src.start();
    gain.gain.setTargetAtTime(0.07, ctx.currentTime, 1.5);
    this.waves = { src, gain };
  }

  private stopWaves() {
    if (!this.waves || !this.ctx) return;
    const { src, gain } = this.waves;
    gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    setTimeout(() => src.stop(), 1200);
    this.waves = null;
  }

  /** Reproduce 10 s de vista previa. Devuelve true si comenzó. */
  preview(src: string | null, seconds = 10) {
    if (!this.enabled) return false;
    this.stopPreview();
    if (src) {
      this.howl = new Howl({ src: [src], volume: 0, html5: true });
      this.howl.play();
      this.howl.fade(0, 0.8, 400);
    } else {
      this.synthStop = this.synthDemo(seconds);
    }
    this.previewTimer = setTimeout(() => this.stopPreview(), seconds * 1000);
    return true;
  }

  stopPreview() {
    if (this.previewTimer) clearTimeout(this.previewTimer);
    this.previewTimer = null;
    if (this.howl) {
      const h = this.howl;
      h.fade(h.volume(), 0, 300);
      setTimeout(() => h.unload(), 350);
      this.howl = null;
    }
    this.synthStop?.();
    this.synthStop = null;
  }

  /** Muestra sintetizada (acordes suaves) mientras no haya audios reales */
  private synthDemo(seconds: number) {
    const ctx = this.ensureCtx();
    if (!this.master) return () => {};
    const out = ctx.createGain();
    out.gain.value = 0.0001;
    out.connect(this.master);
    const now = ctx.currentTime;
    out.gain.exponentialRampToValueAtTime(0.12, now + 0.6);
    const chords = [
      [220, 277.18, 329.63],
      [196, 246.94, 293.66],
      [174.61, 220, 261.63],
      [164.81, 207.65, 246.94],
    ];
    const oscs: OscillatorNode[] = [];
    const step = 2.5;
    for (let t = 0; t < seconds; t += step) {
      const chord = chords[Math.floor(t / step) % chords.length];
      chord.forEach((f) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now + t);
        g.gain.exponentialRampToValueAtTime(0.25, now + t + 0.2);
        g.gain.exponentialRampToValueAtTime(0.0001, now + t + step);
        o.connect(g).connect(out);
        o.start(now + t);
        o.stop(now + t + step + 0.05);
        oscs.push(o);
      });
    }
    return () => {
      const t = ctx.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setTargetAtTime(0.0001, t, 0.1);
      setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {}
        });
        out.disconnect();
      }, 500);
    };
  }
}

export const sound = typeof window !== 'undefined' ? new SoundEngine() : (null as unknown as SoundEngine);
