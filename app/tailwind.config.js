/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#5B7FFF",
          secondary: "#8B5CF6",
          accent: "#4CAF50",
        },
        surface: {
          light: "#FFFFFF",
          dark: "#1E293B",
        },
        canvas: {
          light: "#F8FAFC",
          dark: "#0F172A",
        },
      },
    },
  },
  plugins: [],
};