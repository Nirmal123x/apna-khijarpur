/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        village: {
          50: "#f7f8f2",
          100: "#e9ecd9",
          500: "#657c3e",
          700: "#40532b",
          900: "#23301c",
        },
        luxury: {
          bg: "#11100d",
          surface: "#1a1712",
          border: "#2f2920",
          gold: "#d4af6a",
          goldSoft: "#a88952",
          ivory: "#f4efe6",
          muted: "#9b907f",
        },
        saffron: "#e68a2e",
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 12px 40px rgba(35, 48, 28, 0.10)",
        luxury: "0 18px 45px rgba(0, 0, 0, 0.45)",
      },
    },
  },
  plugins: [],
};
