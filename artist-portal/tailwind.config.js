/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: '#E8B943',
          50: '#FDF9EC',
          100: '#FBF3D4',
          200: '#F7E7A9',
          300: '#F2D77E',
          400: '#EDC853',
          500: '#E8B943',
          600: '#C79822',
          700: '#9B7415',
          800: '#6E520F',
          900: '#413009',
        },
        wine: {
          DEFAULT: '#7E3044',
          light: '#9E3C56',
          dark: '#581F2E',
        },
        obsidian: {
          DEFAULT: '#0A0A0A',
          card: 'rgba(18, 18, 20, 0.75)',
          border: 'rgba(232, 185, 67, 0.15)',
          muted: '#17171A',
        },
        coral: '#E45F60',
        verified: '#10B981',
      },
      fontFamily: {
        cinzel: ['var(--font-cinzel)', 'Cinzel', 'serif'],
        outfit: ['var(--font-outfit)', 'Outfit', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 0 25px rgba(232, 185, 67, 0.25)',
        'gold-sm': '0 0 12px rgba(232, 185, 67, 0.18)',
        wine: '0 0 25px rgba(126, 48, 68, 0.3)',
        card: '0 20px 40px -15px rgba(0, 0, 0, 0.7)',
      },
      backdropBlur: {
        glass: '16px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-pulse': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 10px rgba(232, 185, 67, 0.2)' },
          '100%': { boxShadow: '0 0 25px rgba(232, 185, 67, 0.45)' },
        },
      },
    },
  },
  plugins: [],
};

