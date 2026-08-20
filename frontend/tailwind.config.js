/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          deep: "#06120B",
          primary: "#081A10",
          secondary: "#0D2416",
        },
        card: {
          DEFAULT: "#102D1B",
          hover: "#153A23",
        },
        brand: {
          border: "#1E4D2D",
          emerald: "#16A34A",
          bright: "#22C55E",
          soft: "#4ADE80",
          mint: "#86EFAC",
          light: "#DCFCE7",
        },
        status: {
          warning: "#F59E0B",
          danger: "#EF4444",
          info: "#38BDF8",
        },
        content: {
          primary: "#F0FDF4",
          secondary: "#A7C4B0",
          muted: "#6B8E75",
        }
      },
      boxShadow: {
        'emerald-glow': '0 0 20px rgba(22, 163, 74, 0.25)',
        'emerald-glow-lg': '0 0 35px rgba(34, 197, 94, 0.35)',
        'card-subtle': '0 4px 20px rgba(0, 0, 0, 0.5)',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
