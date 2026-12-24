import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './data/**/*.ts'],
  theme: {
    extend: {
      colors: {
        paper: '#E9E7E2',
        ink: '#0B0B0B',
        night: '#0A0A0A',
        surface: '#141414',
        light: '#EDEDED',
        muted: '#8A8A8A',
        line: '#222222',
        red: { DEFAULT: '#E1121B', deep: '#9E0A10' },
      },
      fontFamily: {
        display: ['"Archivo Black"', 'Archivo', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { hero: '24px', card: '20px', img: '4px' },
      transitionTimingFunction: { soft: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
} satisfies Config;
