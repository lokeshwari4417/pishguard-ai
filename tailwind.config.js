/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        pg: {
          bg: '#F7F9FC',
          surface: '#FFFFFF',
          blue: '#2563EB',
          navy: '#14213D',
          lightblue: '#EFF6FF',
          cyan: '#06B6D4',
          green: '#16A34A',
          amber: '#F59E0B',
          red: '#DC2626',
          text: '#172033',
          muted: '#64748B',
          border: '#E2E8F0',
        },
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(20, 33, 61, 0.05), 0 1px 2px -1px rgba(20, 33, 61, 0.04)',
        'card-hover': '0 10px 25px -5px rgba(20, 33, 61, 0.08), 0 4px 10px -6px rgba(20, 33, 61, 0.04)',
      },
    },
  },
  plugins: [],
};
