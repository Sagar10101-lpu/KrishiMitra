/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          900: '#0F2E1A',
          800: '#143D23',
          700: '#1B512F',
        },
        agri: {
          50: '#F4FAF5',
          100: '#E4F4E7',
          200: '#C6E7CD',
          500: '#2E7D32',
          600: '#236627',
          700: '#1B521F',
        },
        harvest: {
          100: '#FEF9C3',
          200: '#FEF08A',
          400: '#FACC15',
          500: '#EAB308',
          600: '#CA8A04',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
