/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#0f4c81',
          600: '#0c3e6b',
          700: '#093053',
        },
        tealpanel: '#0d9488',
      },
    },
  },
  plugins: [],
};
