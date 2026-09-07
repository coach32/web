/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'kingdom-black': '#090A0C',
        'deep-charcoal': '#13161A',
        'card-surface': '#1A1E23',
        'premium-white': '#F6F4EE',
        'muted-gray': '#A4A9B0',
        'royal-gold': '#D5A83E',
        'champ-gold': '#F0C75E',
        'border-gray': '#30353C',
        'success-green': '#2E9B66',
        'alert-red': '#B94141',
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"Roboto Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}