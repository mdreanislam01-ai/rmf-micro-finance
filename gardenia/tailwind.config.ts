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
        // Primary — soft blush pink
        blush: {
          50: "#fdf2f6",
          100: "#fce7ef",
          200: "#fbcfe0",
          300: "#f9a8c6",
          400: "#f472a3",
          500: "#ec4a85",
          600: "#db2768",
          700: "#be1854",
          800: "#9d1748",
          900: "#83183f",
        },
        // Accent — warm peach
        peach: {
          50: "#fff5ee",
          100: "#ffe6d5",
          200: "#ffc9aa",
          300: "#ffa476",
          400: "#fb7a3d",
          500: "#f25c1a",
          600: "#e34310",
        },
        // Secondary — soft lavender
        lavender: {
          50: "#f6f3ff",
          100: "#ede8ff",
          200: "#ddd3ff",
          300: "#c4b0fd",
          400: "#a682f8",
          500: "#8b5cf0",
          600: "#7839e0",
        },
        ink: {
          50: "#faf7f8",
          100: "#f4eef1",
          200: "#e7dbe1",
          700: "#5b4651",
          800: "#3f303a",
          900: "#2a1f27",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(219, 39, 104, 0.18)",
        card: "0 8px 30px -10px rgba(91, 70, 81, 0.15)",
        glow: "0 0 0 4px rgba(249, 168, 198, 0.25)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "slide-in": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out both",
        float: "float 6s ease-in-out infinite",
        "slide-in": "slide-in 0.3s ease-out both",
        marquee: "marquee 28s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
