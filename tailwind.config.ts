import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#090A0F",
        surface: {
          DEFAULT: "#12141C",
          hover: "#1A1D29",
          border: "#26293B",
        },
        gold: {
          400: "#F5C518",
          500: "#E5B100",
          600: "#C49500",
        },
        cinema: {
          red: "#EF4444",
          orange: "#F97316",
          yellow: "#EAB308",
          blue: "#3B82F6",
          purple: "#A855F7",
          cyan: "#06B6D4",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      animation: {
        "pulse-glow": "pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "radar-scan": "radarScan 4s linear infinite",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "1", filter: "drop-shadow(0 0 8px rgba(245, 197, 24, 0.4))" },
          "50%": { opacity: "0.7", filter: "drop-shadow(0 0 2px rgba(245, 197, 24, 0.1))" },
        },
        radarScan: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
