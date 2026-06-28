import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    borderRadius: {
      none: '0px',
      xs: '2px',
      sm: '2px',
      DEFAULT: '2px',
      md: '2px',
      lg: '2px',
      xl: '2px',
      '2xl': '2px',
      '3xl': '2px',
      '4xl': '2px',
      full: '2px',
    },
    extend: {
      colors: {
        // Brand palette — saffron-inspired
        saffron: {
          50:  '#fff8ed',
          100: '#ffefd4',
          200: '#ffdca8',
          300: '#ffc271',
          400: '#ff9e37',
          500: '#ff7f0f',
          600: '#f06205',
          700: '#c74a07',
          800: '#9e3b0e',
          900: '#7f330f',
          950: '#451708',
        },
        spice: {
          50:  '#fef4ee',
          100: '#fce6d7',
          200: '#f9c9ae',
          300: '#f4a37a',
          400: '#ee7244',
          500: '#e84f21',
          600: '#d93717',
          700: '#b42815',
          800: '#902118',
          900: '#741e18',
          950: '#3f0c0a',
        },
        turmeric: {
          50:  '#fffbeb',
          100: '#fff3c6',
          200: '#ffe589',
          300: '#ffd14b',
          400: '#ffbe21',
          500: '#f99b09',
          600: '#dd7304',
          700: '#b75207',
          800: '#943e0d',
          900: '#7a340f',
          950: '#461a03',
        },
        leaf: {
          50:  '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
        hindi: ['Noto Sans Devanagari', 'sans-serif'],
      },
      backgroundImage: {
        'hero-pattern': "url('/patterns/hero-bg.svg')",
        'card-gradient': 'linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.8) 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'shimmer': 'shimmer 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0,0,0,0.08), 0 0 1px rgba(0,0,0,0.04)',
        'card-hover': '0 8px 30px rgba(0,0,0,0.12), 0 0 1px rgba(0,0,0,0.04)',
        'nav': '0 2px 20px rgba(0,0,0,0.08)',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '112': '28rem',
        '128': '32rem',
      },
      aspectRatio: {
        'recipe': '4 / 3',
        'hero': '16 / 9',
        'card': '3 / 2',
      },
    },
  },
  plugins: [],
}

export default config
