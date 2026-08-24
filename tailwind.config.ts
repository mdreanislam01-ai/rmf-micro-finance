import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#e9f8f1",
          100: "#dff5e9",
          200: "#bce8d2",
          300: "#8cd3b2",
          400: "#4eb789",
          500: "#0b9b68",
          600: "#087f5b",
          700: "#076d4e",
          800: "#065940",
          900: "#103c32",
          950: "#07241e",
        },
        rmf: {
          green: "#087f5b",
          green2: "#0b9b68",
          light: "#e9f8f1",
          dark: "#103c32",
          text: "#173b34",
          muted: "#70827d",
          line: "#dceae5",
          bg: "#f4faf7",
          blue: "#2d7ff9",
          purple: "#7b4ce2",
          orange: "#f39a2f",
          red: "#e65a5a",
        },
      },
      borderRadius: {
        "2xl": "18px",
        "3xl": "24px",
        "4xl": "28px",
      },
      boxShadow: {
        rmf: "0 8px 24px rgba(15,74,59,.09)",
        card: "0 4px 20px rgba(10,70,54,.06)",
      },
    },
  },
  plugins: [],
};
export default config;
