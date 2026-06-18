/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0f172a',
          secondary: '#1e293b',
          tertiary: '#334155',
        },
        jazz: {
          DEFAULT: '#22c55e',
          dark: '#16a34a',
          muted: '#14532d',
        },
        easy: {
          DEFAULT: '#f97316',
          dark: '#ea580c',
          muted: '#7c2d12',
        },
        sound: {
          DEFAULT: '#a78bfa',
          dark: '#7c3aed',
          muted: '#2e1065',
        },
        telecom: {
          DEFAULT: '#38bdf8',
          dark: '#0284c7',
          muted: '#0c4a6e',
        },
        warn: '#fbbf24',
        danger: '#f87171',
        success: '#4ade80',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      animation: {
        'slide-up': 'slideUp 0.25s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
