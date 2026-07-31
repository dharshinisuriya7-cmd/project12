/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cyber: {
          50: '#e8f4fd',
          100: '#c6e4f9',
          200: '#8ec9f2',
          300: '#56aee9',
          400: '#2d96e0',
          500: '#1a7fc4',
          600: '#1465a0',
          700: '#0f4c7a',
          800: '#0a3454',
          900: '#061e30',
        },
        accent: {
          cyan: '#00d4ff',
          green: '#00ff9f',
          red: '#ff3860',
          orange: '#ff9100',
          purple: '#a855f7',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'cyber-grid': "linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)",
        'hero-gradient': 'linear-gradient(135deg, #061e30 0%, #0a3454 50%, #061e30 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 2s linear infinite',
      },
    },
  },
  plugins: [],
}
