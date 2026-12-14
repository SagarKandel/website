/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans:  ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        mono:  ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      colors: {
        bg:     v('bg'),
        paper:  v('paper'),
        ink:    v('ink'),
        'ink-2': v('ink-2'),
        muted:  v('muted'),
        line:   v('line'),
        accent: v('accent'),
        forest: v('forest'),
        sun:    v('sun'),
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        sway:    { from: { transform: 'rotate(-7deg)' }, to: { transform: 'rotate(7deg)' } },
        blink:   { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.25 } },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        sway:    'sway 2.8s ease-in-out infinite alternate',
        blink:   'blink 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
