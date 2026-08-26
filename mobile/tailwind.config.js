/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#16A34A',
          hover: '#15803D',
          light: '#DCFCE7',
        },
        eco: {
          dark: '#0f172a',
          card: '#ffffff',
          green: '#10B981',
          accent: '#22C55E',
        }
      }
    },
  },
  plugins: [],
}
