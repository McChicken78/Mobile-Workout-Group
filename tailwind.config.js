/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  // "class" avoids a NativeWind web crash ("Cannot manually set color scheme") that happens with the default "media"
  darkMode: "class",
  theme: {
    extend: {},
  },
  plugins: [],
};
