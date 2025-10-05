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
        primary: "var(--color-primary)",
        secondary: "var(--color-secondary)",
        "secondary-light": "var(--color-secondary-light)",
        "secondary-dark": "var(--color-secondary-dark)",
        highlight: "var(--color-highlight)",
        "highlight-dark": "var(--color-highlight-dark)",
        complementary: "var(--color-complementary)",
        focus: "var(--color-focus)",
        "focus-light": "var(--color-focus-light)",
        "correct-quiz-answer": "var(--color-quiz-correct-answer)",
        "correct-quiz-answer-light": "var(--color-quiz-correct-answer-light)",
        "incorrect-quiz-answer": "var(--color-quiz-incorrect-answer)",
        "incorrect-quiz-answer-light":
          "var(--color-quiz-incorrect-answer-light)",
        hover: "var(--color-hover)",
        hyperlink: "var(--color-hyperlink)",

        // leave these alone — system/utility colours
        blue: "#0E6BA8",
        "blue-light": "#F3F9FF",
        black: "#0D1120",
        white: "#FFFFFF",
        transparent: "transparent",
        current: "currentColor",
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
        "active-inset": "inset 8px 0px 0px 0px var(--color-secondary)",
        "active-deep-inset": "inset 16px 0px 0px 0px var(--color-secondary)",
      },
      dropShadow: {
        secondary: "5px 0 0 var(--color-secondary)",
        highlight: "5px 0 0 var(--color-highlight)",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.4s ease-in-out forwards",
      },
    },
  },
  plugins: [],
};
