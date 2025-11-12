/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}", // keep if you add non-src components
  ],
  theme: {
    extend: {},
  },
  plugins: [require("tailwindcss-animate")], // ok to remove if you didn't install it
}
