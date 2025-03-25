/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    screens: {
      xs: "400px",
      sm: "600px",
      md: "905px",
      lg: "1240px",
      xl: "1540px",
    },

    fontFamily: {
      title: ["polymath"],
      body: ["polymath"],
    },
    fontWeight: {
      light: "400",
      normal: "500",
      bold: "700",
      black: "800",
    },
    fontSize: {
      sm: "0.88rem",
      base: "1.125rem",
      h1: "3.125rem",
      h2: "2rem",
      h3: "1.5rem",
      h4: "1.125rem",
      lg: "1.125rem",
      xl: "1.35rem",
      "2xl": "1.563rem",
      "3xl": "1.953rem",
      "4xl": "2.441rem",
      "5xl": "3.052rem",
      "6xl": "3.815rem",
    },
    lineHeight: {
      h1: "1.3",
      h2: "1.3",
      h3: "1.3",
      h4: "1.3",
      p: "1.5",
    },
    extend: {
      colors: {
        primary: "#94E0F8", // Blue
        secondary: "#693F8A", // Purple
        "secondary-dark": "#4a2d61",
        red: "#BB4A4C",
        "red-dark": "#833435",
        black: "#0D1120",
        white: "#FFFFFF",
        transparent: "transparent",
        current: "currentColor",
        "light-blue": "#dcf6fd",
        focus: "#0091BF",
        "light-purple" : "#e9e3ee",
      },
      maxWidth: {
        wide: "782px",
        standard: "685px",
        narrow: "452px",
      },
      boxShadow: {
        "primary-shadow":
          "0px 22px 20px 0px rgba(32, 6, 59, 0.01), 0px 12px 8px 0px rgba(32, 6, 59, 0.05), 0px 12px 8px 0px rgba(32, 6, 59, 0.09), 0px 4px 12px 0px rgba(32, 6, 49, 0.10), 0px 0px 0px 0px #20063B",
        focus: "0px 0px 6px 3px rgba(0, 145, 191, 0.73)",
        "active-inset": "inset 8px 0px 0px 0px #693F8A",
        "active-deep-inset": "inset 16px 0px 0px 0px #693F8A",
      },
      dropShadow: {
        purple: "5px 0 0 #693F8A",
        red: "5px 0 0 #BB4A4C",
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.4s ease-in-out forwards',
      },
    },
  },
  plugins: [],
};
