/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './src/app/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0B122B',
          foreground: '#F5F7FA',
          accent: '#2563eb',
          accentMuted: '#1d4ed8',
          soft: '#1E293B'
        }
      },
      fontFamily: {
        sans: [ 'Inter', 'system-ui', 'sans-serif' ],
        display: [ 'Poppins', 'system-ui', 'sans-serif' ]
      },
      keyframes: {
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'scale-in': { '0%': { transform: 'scale(.95)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } }
      },
      animation: {
        'fade-in': 'fade-in .3s ease both',
        'scale-in': 'scale-in .25s ease both'
      }
    }
  },
  plugins: []
};
