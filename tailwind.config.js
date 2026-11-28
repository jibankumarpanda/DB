/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          main: '#090B0F',
          sidebar: '#0D1016',
          card: '#151922',
          table: '#11151C',
        },
        border: {
          subtle: '#272D37',
        },
        brand: {
          green: '#16A34A',
          red: '#DC2626',
        }
      }
    },
  },
  plugins: [],
}
