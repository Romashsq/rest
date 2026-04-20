/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ocean:   '#1B4D6E',
        coral:   '#F4845F',
        sand:    '#E8C98A',
        shell:   '#F9F6F0',
        deep:    '#0D2233',
        mist:    '#EBF3F8',

        // Table map aliases (same as above, explicit)
        'tm-bg':    '#F5F8FA',
        'tm-bar':   '#0D2233',
        'tm-mist':  '#EBF3F8',
        'tm-white': '#FFFFFF',
        'tm-ocean': '#1B4D6E',
        'tm-deep':  '#0D2233',
        'tm-coral': '#F4845F',
        'tm-sand':  '#E8C98A',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans:    ['"DM Sans"', 'system-ui', 'sans-serif'],
        logo:    ['"Cormorant Garamond"', 'serif'],
      },
      backgroundImage: {
        'wave-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='20' viewBox='0 0 60 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10 Q15 0 30 10 Q45 20 60 10' fill='none' stroke='%231B4D6E' stroke-width='0.5' stroke-opacity='0.15'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
}
