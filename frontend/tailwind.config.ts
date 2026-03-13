import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#7C3AED',
          dark: '#6D28D9',
          light: '#8B5CF6',
        },
        secondary: {
          DEFAULT: '#3B82F6',
        },
        accent: {
          DEFAULT: '#EC4899',
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
        'gradient-secondary': 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
        'gradient-accent': 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)',
      },
    },
  },
  plugins: [],
}
export default config
