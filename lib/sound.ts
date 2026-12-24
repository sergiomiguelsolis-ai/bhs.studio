'use client';
/**
 * Motor de sonido.
 * - pop(): "pop" de globo suave para hovers (sintetizado, sin archivos).
 * - preview(src): reproduce la vista previa de un beat (MP3) con Howler.
 *   Sin sonido de fondo ni tonos de muestra.
 */
import { Howl } from 'howler';

type Listener = (on: boolean) => void;

class SoundEngine {
  enabled = false;
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private listeners = new Set<Listener>();
  private howl: Howl | null = null;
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
    if (on) this.ensureCtx();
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

  /** Reproduce la vista previa de un beat (MP3). Funciona aunque los sonidos de la interfaz estén apagados. */
  preview(src: string | null, seconds = 60) {
    this.stopPreview();
    if (!src) return false;
    this.howl = new Howl({ src: [src], volume: 0, html5: true });
    this.howl.play();
    this.howl.fade(0, 0.9, 400);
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
  }

}

export const sound = typeof window !== 'undefined' ? new SoundEngine() : (null as unknown as SoundEngine);
