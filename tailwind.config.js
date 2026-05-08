/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      colors: {
        neon: {
          purple: '#a855f7',
          blue: '#3b82f6',
          pink: '#ec4899',
          cyan: '#06b6d4'
        },
        dark: {
          DEFAULT: '#0f172a',
          card: '#1e293b',
        }
      },
      backgroundImage: {
        'gradient-neon': 'linear-gradient(to right, #a855f7, #3b82f6, #ec4899)',
      },
      boxShadow: {
        'neon-purple': '0 0 15px rgba(168, 85, 247, 0.5)',
        'neon-blue': '0 0 15px rgba(59, 130, 246, 0.5)',
        'neon-pink': '0 0 15px rgba(236, 72, 153, 0.5)',
        'glass': '0 4px 30px rgba(0, 0, 0, 0.1)',
      }
    },
  },
  plugins: [],
}
