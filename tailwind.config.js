/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        ink: '#010101',
        paper: '#ffffff',
        rule: '#343434',
        muted: '#666666'
      },
      fontFamily: {
        sans: ['Arial', 'sans-serif'],
        'hero-body': ['Google Sans Flex Variable', 'Arial', 'sans-serif'],
        'hero-display': ['Hero Display', 'Arimo Variable', 'Arial', 'sans-serif']
      }
    }
  },
  plugins: []
};
