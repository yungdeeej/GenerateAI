/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#08080D',
        surface: '#0F0F1A',
        'surface-raised': '#161625',
        border: '#1F1F35',
        accent: '#6366F1',
        'accent-hover': '#4F46E5',
        'accent-glow': 'rgba(99,102,241,0.15)',
        'text-primary': '#F0F0F8',
        'text-secondary': '#8B8BA8',
        'text-muted': '#4A4A6A',
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
