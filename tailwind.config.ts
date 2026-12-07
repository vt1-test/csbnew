import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f7f0fe',
          100: '#efe0fd',
          200: '#ddc0fb',
          300: '#c48ef7',
          400: '#b45cf3',
          500: '#a435f0',
          600: '#a435f0',
          700: '#8710d8',
          800: '#6d0fb0',
          900: '#4d0b7c',
          950: '#2f074c',
        },
        ink: {
          50: '#f7f9fa',
          100: '#f2f3f5',
          200: '#d1d7dc',
          300: '#b8bfc4',
          400: '#9da3a7',
          500: '#6a6f73',
          600: '#5a5f63',
          700: '#3e4143',
          800: '#2d2f31',
          900: '#1c1d1f',
          950: '#111213',
        },
        star: '#e59819',
        deal: '#eceb98',
        success: '#1e7a52',
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        display: ['"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        sm: '2px',
        DEFAULT: '4px',
        md: '4px',
        lg: '4px',
        xl: '8px',
        '2xl': '12px',
        '3xl': '16px',
      },
      boxShadow: {
        soft: '0 2px 4px rgb(0 0 0 / 0.08), 0 4px 12px rgb(0 0 0 / 0.08)',
        card: '0 1px 2px rgb(0 0 0 / 0.04)',
      },
      maxWidth: {
        container: '1340px',
      },
    },
  },
  plugins: [],
} satisfies Config;
