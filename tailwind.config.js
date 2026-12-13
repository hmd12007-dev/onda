/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      screens: {
        xs: '420px',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        surface: {
          void: '#07070A',
          base: '#0D0D12',
          elevated: '#14141C',
          card: '#1A1A24',
          hover: '#222230',
        },
        brand: {
          emerald: '#FF4D6D',
          mint: '#FF8A65',
          cyan: '#FF9A44',
          violet: '#C084FC',
          indigo: '#818CF8',
        },
        ink: {
          primary: '#FAFAFA',
          secondary: '#A1A1AA',
          muted: '#71717A',
        },
      },
      backgroundImage: {
        'aurora-gradient':
          'linear-gradient(135deg, #FF9A44 0%, #FF4D6D 52%, #C084FC 100%)',
        'aurora-subtle':
          'radial-gradient(ellipse at top left, rgba(255, 77, 109, 0.14), transparent 50%), radial-gradient(ellipse at top right, rgba(192, 132, 252, 0.14), transparent 50%)',
        'glass-gradient':
          'linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.01) 100%)',
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.45)',
        'glow-emerald': '0 0 28px -6px rgba(255, 77, 109, 0.5)',
        'glow-violet': '0 0 32px -6px rgba(192, 132, 252, 0.4)',
        'card-3d': '0 20px 40px -15px rgba(0, 0, 0, 0.72)',
      },
      animation: {
        'pulse-slow': 'pulse 6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
