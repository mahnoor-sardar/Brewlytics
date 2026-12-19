/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        espresso: {
          bg: '#211E1B',
          sidebar: '#1B1917',
          card: '#2D2823',
          secondary: '#393027',
          deep: '#171412',
        },
        cream: {
          primary: '#F0E6D5',
          secondary: '#B9AA96',
          muted: '#8C7E6C',
        },
        accent: {
          gold: '#C6A46A',
          caramel: '#A97951',
          sage: '#78846F',
          mahogany: '#6B3424',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 20px 45px -20px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(210, 185, 145, 0.16)',
        panel: '0 24px 64px -18px rgba(0, 0, 0, 0.8)',
        glow: '0 0 80px rgba(198, 164, 106, 0.08)',
      },
    },
  },
  plugins: [],
};
