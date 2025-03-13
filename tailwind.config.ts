/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    screens: {
      xs: "400px",
      sm: "600px",
      md: "905px",
      lg: "1240px",
      xl: "1440px",
    },

    fontFamily: {
      title: ["polymath"],
      body: ["polymath"],
    },
    fontWeight: {
      light: "400",
      normal: "500",
      bold: "700",
      extrabold: "900",
    },
    fontSize: {
      sm: "0.88rem",
      base: "1.125rem",
      h1: "3.125rem",
      h2: "2.1875rem",
      h3: "1.5rem",
      h4: "1.125rem",
      lg: "1.125rem",
      xl: "1.25rem",
      "2xl": "1.563rem",
      "3xl": "1.953rem",
      "4xl": "2.441rem",
      "5xl": "3.052rem",
      "6xl": "3.815rem",
    },
    lineHeight: {
      h1: "3.75rem",
      h2: "3.28rem",
      h3: "2.25rem",
      h4: "1.6875rem",
      p: "1.6875rem",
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
        "light-blue": "#F3F9FF",
        focus: "#0091BF",
      },
      maxWidth: {
        wide: "782px",
        standard: "685px",
        narrow: "452px",
      },
      boxShadow: {
        "primary-shadow":
          "0px 222px 62px 0px rgba(32, 6, 59, 0.00), 0px 142px 57px 0px rgba(32, 6, 59, 0.01), 0px 80px 48px 0px rgba(32, 6, 59, 0.05), 0px 35px 35px 0px rgba(32, 6, 59, 0.09), 0px 9px 19px 0px rgba(32, 6, 59, 0.10), 0px 0px 0px 0px #20063B",
        focus: "0px 0px 6px 3px rgba(0, 145, 191, 0.73)",
        "active-inset": "inset 8px 0px 0px 0px #693F8A",
        "active-deep-inset": "inset 16px 0px 0px 0px #693F8A",
      },
      dropShadow: {
        purple: "5px 0 0 #693F8A",
        red: "5px 0 0 #BB4A4C",
      },
    },
  },
  plugins: [],
};
