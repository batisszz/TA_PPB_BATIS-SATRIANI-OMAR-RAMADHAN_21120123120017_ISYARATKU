/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDD0', // Base background
          100: '#FEF3C7',
          200: '#FDE68A',
        },
        melon: {
          red: '#FF3B3F', // Semangka Merah (Accent)
          green: '#4CAF50', // Kulit Semangka (Secondary)
          dark: '#1F2937',  // Biji Semangka (Text)
        }
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'], // Pastikan import font di index.css [cite: 133]
      }
    },
  },
  plugins: [],
}