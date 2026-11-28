import type { Config } from "tailwindcss";

// Century palette, taken from the restaurant's own posters (red, charcoal, gold)
// plus cream backgrounds and a banana-leaf green accent. See docs/PLAN.md §5.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}", "./preview/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        century: {
          red: "#B3121E",
          "red-dark": "#8C0D17",
          "red-soft": "#F9E3E1",
          charcoal: "#1A1716",
          ink: "#2B2624",
          gold: "#D9A441",
          "gold-dark": "#9A6B12",
          cream: "#FBF6EE",
          sand: "#F3EADB",
          leaf: "#2F6B3A",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        arabic: ["var(--font-arabic)", "Tahoma", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(26,23,22,.06), 0 8px 24px -12px rgba(26,23,22,.18)",
        lift: "0 2px 4px rgba(26,23,22,.08), 0 18px 40px -16px rgba(26,23,22,.30)",
      },
    },
  },
  plugins: [],
};

export default config;
