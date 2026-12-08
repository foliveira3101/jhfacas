import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0a0b0d", graphite: "#14161a", steel: "#2a2e35",
        silver: "#c9d1db", mist: "#8b95a3",
        spark: "#ff6a1a", // acento laranja-faísca — trocar pela cor da marca
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
