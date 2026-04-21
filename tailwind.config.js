/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      colors: {
        canvas: '#0f1117',
        surface: '#161b27',
        panel: '#1c2333',
        border: '#2a3347',
        accent: '#3b82f6',
        'accent-dim': '#1d4ed8',
        muted: '#4b5563',
        subtle: '#6b7280',
      },
      boxShadow: {
        node: '0 0 0 1px rgba(59,130,246,0.4), 0 4px 24px rgba(0,0,0,0.5)',
        panel: '2px 0 24px rgba(0,0,0,0.4)',
        'panel-right': '-2px 0 24px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
}
