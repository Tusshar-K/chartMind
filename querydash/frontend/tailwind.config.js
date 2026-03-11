export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        surface2: 'var(--surface2)',
        surface3: 'var(--surface3)',
        border: 'var(--border)',
        'border-hover': 'var(--border-hover)',
        pearl: 'var(--pearl)',
        'pearl-muted': 'var(--pearl-muted)',
        'pearl-dim': 'var(--pearl-dim)',
        silver: 'var(--silver)',
        'silver-dim': 'var(--silver-dim)',
        accent: 'var(--accent)',
        green: 'var(--green)',
        text: 'var(--pearl)',
        muted: 'var(--pearl-muted)',
      },
      fontFamily: {
        cormorant: ['Cormorant Garamond', 'serif'],
        inter: ['Inter', 'sans-serif'],
      },
      width: {
        sidebar: 'var(--sidebar-w)',
      },
      maxWidth: {
        sidebar: 'var(--sidebar-w)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: 0, transform: 'translateY(6px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      },
    },
  },
}
