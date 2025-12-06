/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      fontSize: {
        'xs': ['11px', '14px'],
        'sm': ['13px', '16px'],
        'base': ['13px', '16px'],
        'lg': ['15px', '20px'],
        'xl': ['17px', '22px'],
      },
      colors: {
        lamoda: {
          black: '#000000',
          white: '#FFFFFF',
          gray: {
            50: '#FAFAFA',
            100: '#F5F5F5',
            200: '#E5E5E5',
            300: '#D4D4D4',
            400: '#A3A3A3',
            500: '#737373',
            600: '#525252',
            700: '#404040',
            800: '#262626',
            900: '#171717',
          },
          orange: {
            50: '#FFF7ED',
            100: '#FFEDD5',
            500: '#F93C00', // Lamoda sale badge color
            600: '#EA580C',
          },
          green: {
            50: '#F0FDF4',
            100: '#DCFCE7',
            500: '#22C55E',
            600: '#16A34A',
          },
          blue: {
            50: '#EFF6FF',
            100: '#DBEAFE',
            500: '#3B82F6',
            600: '#2563EB',
          },
        },
      },
      borderRadius: {
        'sm': '4px',
        'DEFAULT': '4px',
      },
    },
  },
  plugins: [],
}

