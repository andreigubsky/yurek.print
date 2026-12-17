/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {
    fontFamily: { sans: ['DM Sans', 'sans-serif'], display: ['Manrope', 'sans-serif'] },
    colors: { ink: '#17191d', violet: '#7657e8', lime: '#d7fa68' },
    boxShadow: { soft: '0 18px 55px rgba(25, 22, 45, .09)' }
  }},
  plugins: []
}
