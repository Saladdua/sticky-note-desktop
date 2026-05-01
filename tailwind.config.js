/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/renderer/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a',
          300: '#fcd34d', 400: '#fbbf24', 500: '#f59e0b',
          600: '#d97706', 700: '#b45309', 800: '#92400e', 900: '#78350f'
        },
        neutral: {
          50: '#fafaf9', 100: '#f5f5f4', 200: '#e7e5e4',
          300: '#d6d3d1', 400: '#a8a29e', 500: '#78716c',
          600: '#57534e', 700: '#44403c', 800: '#292524', 900: '#1c1917'
        },
        note: {
          yellow: '#fef3c7', pink: '#fce7f3', green: '#dcfce7',
          blue: '#dbeafe', purple: '#e9d5ff', orange: '#fed7aa'
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif']
      },
      fontSize: {
        'note': ['0.875rem', { lineHeight: '1.6' }]
      },
      boxShadow: {
        'note': '0 2px 8px rgba(0, 0, 0, 0.1)',
        'note-hover': '0 4px 12px rgba(0, 0, 0, 0.15)',
        'note-drag': '0 8px 24px rgba(0, 0, 0, 0.2)',
        'app': '0 0 0 1px rgba(0, 0, 0, 0.05), 0 4px 12px rgba(0, 0, 0, 0.1)'
      }
    },
  },
  plugins: [],
}