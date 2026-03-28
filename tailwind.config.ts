import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: "#fdf018",
          "yellow-light": "#fefdb0",
          "yellow-dark": "#d4c800",
          navy: "#1b2a4a",
          "navy-light": "#2C3E6B",
          "navy-dark": "#111B30",
        },
      },
    },
  },
  plugins: [],
};

export default config;
