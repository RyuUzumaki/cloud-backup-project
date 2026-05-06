/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      boxShadow: {
        soft: "0 4px 20px -2px rgba(0, 0, 0, 0.25)",
        glow: "0 0 15px rgba(234, 179, 8, 0.15)", // Our subtle gold glow
      },
    },
  },
  plugins: [],
};
