/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        /* Warm charcoal scale (was deep green). Name kept so existing classes still apply. */
        brand: {
          950: '#141210',
          900: '#1d1a17',
          800: '#2b2622',
          700: '#3e3731',
          600: '#5a5047',
          200: '#ddd5c9',
          100: '#ede7dd',
          50: '#f7f3ec',
        },
        /* Brass / gold accent */
        brass: {
          700: '#7d5f2e',
          600: '#9a7641',
          500: '#b8955e',
          300: '#dcc69c',
          100: '#f5eee1',
        },
        /* Clove / burgundy secondary accent, used sparingly (required marks, alerts, highlights) */
        clove: {
          800: '#5c231d',
          700: '#7a2e26',
          600: '#9c3f2e',
          500: '#b0583f',
          300: '#e0b4a5',
          100: '#f7ebe6',
        },
        ink: {
          DEFAULT: '#1f1c19',
          soft: '#4f4942',
          muted: '#6f675d',
        },
        paper: '#f8f5ef',
        line: '#e7e1d7',
      },
      fontFamily: {
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      maxWidth: {
        site: '1240px',
        wide: '1400px',
      },
      screens: {
        '3xl': '1920px',
      },
    },
  },
  plugins: [],
}
