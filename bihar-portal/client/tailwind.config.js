/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          blue: '#004a99',
          dark: '#003366',
          light: '#e6f0ff',
          accent: '#facc15'
        }
      }
    },
  },
  plugins: [],
}
