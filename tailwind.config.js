/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FDFBF7',
          100: '#FAF6EE',
          200: '#F3ECE0',
          300: '#E8DEC8',
        },
        maroon: {
          50: '#FDF2F4',
          100: '#FCE7EA',
          200: '#F5C6CE',
          600: '#8B1E2E',
          700: '#721523',
          800: '#5C0F1B',
          900: '#450A13',
        },
        gold: {
          50: '#FBF8EF',
          100: '#F6EED6',
          300: '#DEC078',
          400: '#C9A24D',
          500: '#B5892E',
          600: '#946D1F',
        },
        charcoal: {
          500: '#5E5B57',
          600: '#4A4744',
          700: '#353230',
          800: '#24211F',
          900: '#1A1817',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(36, 33, 31, 0.06)',
        card: '0 8px 30px -4px rgba(92, 15, 27, 0.08)',
      },
    },
  },
  plugins: [],
};
