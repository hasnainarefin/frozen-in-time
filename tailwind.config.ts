import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: {
      ink: '#08090b', panel: '#14161b', line: '#262a31', mist: '#9aa0aa', ice: '#f0b44c', bone: '#f1efe9',
    },
    fontFamily: { display: ['var(--font-display)', 'system-ui', 'sans-serif'], sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
  } },
  plugins: [],
} satisfies Config;
