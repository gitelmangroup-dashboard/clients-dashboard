/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          dark:    '#193D48',
          sand:    '#CEBD9B',
          tan:     '#A89268',
          light:   '#F6F7F7',
        },
        bg: {
          base:    '#0f2830',
          surface: '#193D48',
          card:    '#1a3d49',
          deep:    '#1e4a57',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
