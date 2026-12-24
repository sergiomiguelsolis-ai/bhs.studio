'use client';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export const EASE = {
  inflate: 'elastic.out(1, 0.45)',
  breath: 'power3.inOut',
  reveal: 'expo.out',
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isMobile = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;

export { gsap, ScrollTrigger };
