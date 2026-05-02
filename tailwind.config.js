/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fefbf3',
          100: '#faf0d6',
          200: '#f4dfa8',
          300: '#ecc96f',
          400: '#e4b43e',
          500: '#d49a2a',
          600: '#b87a20',
          700: '#95591e',
          800: '#7a4620',
          900: '#653b1e',
          950: '#3b1d0e',
        },
        cream: {
          50: '#fefdfb',
          100: '#fdf9f0',
          200: '#faf0dc',
          300: '#f5e3c1',
          400: '#edd19e',
          500: '#e3bb78',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-scale': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-down': {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out both',
        'fade-in-scale': 'fade-in-scale 0.3s ease-out both',
        'slide-up': 'slide-up 0.6s ease-out both',
        'slide-down': 'slide-down 0.3s ease-out both',
        shimmer: 'shimmer 2s linear infinite',
        'spin-slow': 'spin-slow 1.5s linear infinite',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #e4b43e 0%, #d49a2a 50%, #b87a20 100%)',
        'gold-shimmer': 'linear-gradient(90deg, #e4b43e 0%, #f4dfa8 50%, #e4b43e 100%)',
      },
    },
  },
  plugins: [],
};
