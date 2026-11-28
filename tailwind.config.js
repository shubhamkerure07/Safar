/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        safar: {
          navy: '#152A3A',
          'navy-deep': '#0E1D29',
          'navy-soft': '#213D52',
          terracotta: '#E97845',
          'terracotta-dark': '#D2602D',
          'terracotta-tint': '#FDF1EB',
          cream: '#FAF9F6',
          white: '#FFFFFF',
          muted: '#75818A',
          ink: '#202D38',
          border: '#E4E7EA',
          surface: '#F3F5F7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(21, 42, 58, 0.06), 0 1px 3px rgba(21, 42, 58, 0.04)',
        elevated: '0 20px 44px -12px rgba(21, 42, 58, 0.16), 0 4px 12px -2px rgba(21, 42, 58, 0.06)',
        panel: '0 24px 60px -15px rgba(14, 29, 41, 0.22)',
      },
    },
  },
  plugins: [],
};
