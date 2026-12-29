/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        alabaster: '#F5F5F7',
        surface: '#FFFFFF',
        ink: '#141414',
        slate: '#6B7280',
        hairline: '#E5E7EB',
        signal: '#E11D48',
        'signal-dark': '#BE123C',
        moss: '#1E6B45',
        amber: '#A6631B',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Instrument Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
