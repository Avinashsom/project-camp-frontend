/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Cool neutrals used for text, borders and surfaces
        ink: {
          50: "#F4F6F7",
          100: "#E8ECEE",
          200: "#D3DADE",
          300: "#B4BFC5",
          400: "#8896A0",
          500: "#66767F",
          600: "#4C5B64",
          700: "#37444C",
          800: "#232E35",
          900: "#12202B",
          950: "#0B151C",
        },
        // Primary: deep spruce green
        spruce: {
          50: "#EDF7F4",
          100: "#D3EDE5",
          200: "#A8DACB",
          300: "#74C0AC",
          400: "#43A38C",
          500: "#2A8571",
          600: "#1E6B5B",
          700: "#175548",
          800: "#12433A",
          900: "#0E2F2A",
          950: "#081D1A",
        },
        // Accent: lantern yellow, used for "in progress" and warnings
        lantern: {
          50: "#FFF9E6",
          100: "#FFF0BF",
          200: "#FDE595",
          300: "#FBD866",
          400: "#F4C430",
          500: "#E0AB12",
          600: "#B8870B",
          700: "#8A6405",
          800: "#5E4403",
        },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Source Sans 3"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        pop: {
          from: { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "fade-in": "fade-in 150ms ease-out",
        pop: "pop 180ms ease-out",
      },
    },
  },
  plugins: [],
};
