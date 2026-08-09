/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0B1220",
        surface: "#F3F5F9",
        card: "#FFFFFF",
        line: "#E2E6EF",
        primary: {
          DEFAULT: "#233CB0",
          dark: "#182A82",
          light: "#4C63D6",
        },
        accent: {
          DEFAULT: "#00C2B2",
          dim: "#CFF6F1",
        },
        success: {
          DEFAULT: "#1FAE6B",
          dim: "#DEF7EA",
        },
        warning: {
          DEFAULT: "#E08A00",
          dim: "#FBEBCF",
        },
        danger: {
          DEFAULT: "#DB4245",
          dim: "#FBE2E2",
        },
        muted: "#6B7280",
      },
      fontFamily: {
        display: ["var(--font-sora)", "sans-serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,18,32,0.04), 0 8px 24px -12px rgba(11,18,32,0.12)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(0%)" },
          "100%": { transform: "translateY(100%)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.8" },
          "100%": { transform: "scale(1.4)", opacity: "0" },
        },
      },
      animation: {
        scan: "scan 2.2s ease-in-out infinite alternate",
        pulseRing: "pulseRing 1.6s cubic-bezier(0,0,0.2,1) infinite",
      },
    },
  },
  plugins: [],
};
