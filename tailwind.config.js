/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Calibri', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        'pptx-navy': {
          DEFAULT: '#172554',
          mid: '#24356B',
          blue: '#1E3A8A',
          soft: '#E8EEFB',
        },
        'pptx-surface': {
          DEFAULT: '#F4F7FB',
          alt: '#F1F5FB',
          muted: '#EAF0F8',
          border: '#D6DEE8',
        },
        'pptx-ink': {
          DEFAULT: '#1E293B',
          muted: '#526072',
        },
        'kkm-blue': {
          DEFAULT: '#1E3A8A',
          light: '#3B82F6',
          dark: '#172554',
          soft: '#E8EEFB',
        },
        'kkm-teal': {
          DEFAULT: '#0F766E',
          dark: '#0B5A54',
          light: '#14B8A6',
          mint: '#99F6E4',
          soft: '#F0FDFA',
        },
        'kkm-red': {
          DEFAULT: '#B91C1C',
          dark: '#991B1B',
          light: '#EF4444',
          soft: '#FDECEC',
        },
        'kkm-green': {
          DEFAULT: '#15803D',
          dark: '#166534',
          light: '#22C55E',
          soft: '#E3F6E9',
        },
        'kkm-amber': {
          DEFAULT: '#D97706',
          dark: '#92400E',
          light: '#F59E0B',
          soft: '#FEF3E2',
        },
      },
      keyframes: {
        stampSlam: {
          '0%': { transform: 'scale(2.2) rotate(-14deg)', opacity: '0' },
          '60%': { transform: 'scale(0.96) rotate(-5deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(-6deg)', opacity: '1' },
        },
        radarPing: {
          '0%': { transform: 'scale(0.9)', opacity: '0.85' },
          '100%': { transform: 'scale(2.1)', opacity: '0' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        mascotPop: {
          '0%': { opacity: '0', transform: 'scale(0.92) translateY(6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
      animation: {
        'stamp-slam': 'stampSlam 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'radar-ping': 'radarPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite',
        'slide-in-right': 'slideInRight 0.25s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.26s ease-out forwards',
        'mascot-pop': 'mascotPop 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
    },
  },
  plugins: [],
};
