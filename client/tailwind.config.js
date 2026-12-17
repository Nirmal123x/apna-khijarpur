/** @type {import('tailwindcss').Config} */
export default {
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
        saffron: "#e68a2e",
      },
      boxShadow: {
        soft: "0 12px 40px rgba(35, 48, 28, 0.10)",
      },
    },
  },
  plugins: [],
};
