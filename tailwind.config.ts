import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'ui-sans-serif', 'sans-serif']
      },
      colors: {
        brand: {
          950: '#030712',
          900: '#0F172A',
          800: '#111827',
          700: '#1E293B',
          600: '#334155',
          500: '#475569',
          400: '#64748B',
          300: '#94A3B8',
          200: '#CBD5E1',
          100: '#E2E8F0'
        },
        primary: {
          DEFAULT: '#EF4444',
          50: '#FEF2F2',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626'
        },
        accent: {
          DEFAULT: '#818CF8',
          muted: 'rgba(129, 140, 248, 0.12)'
        }
      },
      boxShadow: {
        soft: '0 20px 45px rgba(2, 6, 23, 0.35)',
        glow: '0 0 60px rgba(239, 68, 68, 0.2)',
        'glow-sm': '0 0 24px rgba(239, 68, 68, 0.15)'
      },
      backgroundImage: {
        'hero-gradient':
          'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(239,68,68,0.2), transparent), linear-gradient(180deg, rgba(3,7,18,1) 0%, rgba(15,23,42,0.8) 100%)'
      },
      borderRadius: {
        '4xl': '2rem'
      },
      animation: {
        'fade-in': 'fade-up 0.5s ease-out both',
        shimmer: 'shimmer 2s linear infinite'
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' }
        }
      }
    }
  },
  plugins: [require('@tailwindcss/typography')]
};

export default config;
