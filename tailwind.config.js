/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        rh: {
          orange: '#FF6D00',
          'orange-light': '#FFF3E0',
          'orange-dark': '#E65100',
        },
        gray: {
          50:  '#FAFAFA',
          100: '#F5F5F5',
          200: '#EEEEEE',
          300: '#E0E0E0',
          400: '#BDBDBD',
          500: '#9E9E9E',
          600: '#757575',
          700: '#616161',
          800: '#424242',
          900: '#212121',
        },
      },
      width: {
        sidebar: '240px',
        'right-panel': '280px',
      },
      maxWidth: {
        content: '740px',
      },
    },
  },
  plugins: [],
};
