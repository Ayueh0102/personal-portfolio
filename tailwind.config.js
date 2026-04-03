/** @type {import('tailwindcss').Config} */
export default {
  content: ['./*.html', './src/**/*.{js,ts}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        "primary": "#2c3e54",
        "primary-deep": "#1e2d40",
        "surface": "#f5f2ee",
        "on-tertiary": "#ffffff",
        "error-container": "#ffdad6",
        "tertiary-fixed": "#e9c176",
        "on-error-container": "#93000a",
        "tertiary-fixed-dim": "#d4af37",
        "surface-container-highest": "#e8e4df",
        "on-tertiary-container": "#9a7d3f",
        "on-primary-fixed-variant": "#4a5a6e",
        "outline-variant": "#d1cdc8",
        "surface-bright": "#f8f5f1",
        "primary-container": "#354d66",
        "secondary-container": "#ddd8d2",
        "on-secondary-container": "#5c6a7a",
        "secondary-fixed-dim": "#c2bdb7",
        "on-error": "#ffffff",
        "inverse-surface": "#3a3a3a",
        "background": "#f5f2ee",
        "surface-container-high": "#ece8e3",
        "on-secondary": "#ffffff",
        "on-secondary-fixed": "#1a2533",
        "error": "#ba1a1a",
        "surface-tint": "#6b7a8e",
        "on-surface": "#2c2c2c",
        "on-surface-variant": "#5a5a5a",
        "on-background": "#2c2c2c",
        "outline": "#8a8a8a",
        "surface-dim": "#e0dcd7",
        "primary-fixed": "#d7e2ff",
        "surface-container-low": "#f0ede9",
        "inverse-on-surface": "#f0f1f2",
        "on-secondary-fixed-variant": "#4a5668",
        "primary-fixed-dim": "#bbc6e2",
        "surface-variant": "#ebe7e2",
        "inverse-primary": "#bbc6e2",
        "surface-container": "#eae6e1",
        "surface-container-lowest": "#faf8f5",
        "on-tertiary-fixed": "#3d2f12",
        "on-primary-fixed": "#1a2535",
        "on-tertiary-fixed-variant": "#7a6530",
        "tertiary-container": "#4a3a1e",
        "tertiary": "#2a1f0a"
      },
      fontFamily: {
        "headline": ["Manrope", "Noto Sans TC", "sans-serif"],
        "body": ["Noto Sans TC", "Manrope", "sans-serif"],
        "label": ["Noto Sans TC", "Manrope", "sans-serif"]
      },
      borderRadius: {
        "DEFAULT": "1rem",
        "lg": "2rem",
        "xl": "3rem",
        "full": "9999px"
      },
      transitionTimingFunction: {
        "out-quint": "cubic-bezier(0.23, 1, 0.32, 1)"
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
}
