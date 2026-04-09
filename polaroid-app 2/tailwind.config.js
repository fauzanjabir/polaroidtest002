/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        film: {
          bg: '#0d0d0d',
          surface: '#1a1a1a',
          card: '#2a2a2a',
          orange: '#f5a623',
          cream: '#f5f0e8',
          brown: '#3d2b1f',
          red: '#e03e3e',
        },
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'serif'],
        mono: ['var(--font-space-mono)', 'monospace'],
        caption: ['Dancing Script', 'cursive'],
      },
      animation: {
        flash: 'flash 0.4s ease-out forwards',
        blink: 'blink 1.2s step-start infinite',
      },
      keyframes: {
        flash: {
          '0%': { opacity: '0' },
          '20%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
    },
  },
  plugins: [],
}
