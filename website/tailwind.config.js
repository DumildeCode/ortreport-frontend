// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',  // ← Adicionado aqui
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#0052CC",
        "primary-dark": "#003380",
        "blue-900": "#0F172A",
        accent: "#00D4FF",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        hero: "linear-gradient(135deg, #0052CC 0%, #003380 100%)",
      },
    },
  },
  plugins: [],
}