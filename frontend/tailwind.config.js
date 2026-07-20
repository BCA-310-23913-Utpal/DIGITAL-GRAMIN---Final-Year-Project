/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'gov-blue': '#004a99',
        'gov-dark': '#003366',
        'gov-light': '#e6f0ff',
        'gov-accent': '#facc15'
      }
    },
  },
  plugins: [],
}
