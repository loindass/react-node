/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // Scan all React source files
    "./public/index.html"
  ],
  darkMode: "class", // Enable dark mode using class strategy
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "sans-serif"], // Use Poppins as default sans font
      },
      colors: {
        primary: {
          DEFAULT: "#4f46e5", // Indigo-600
          dark: "#4338ca",   // Indigo-700
          light: "#6366f1",  // Indigo-500
        },
      },
      boxShadow: {
        soft: "0 4px 14px rgba(0,0,0,0.1)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
    },
  },
  plugins: [],
};
