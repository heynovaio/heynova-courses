import { PrismicPreview } from "@prismicio/next";
import { repositoryName, createClient } from "@/prismicio";
import "./globals.css";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import { GoogleAnalytics } from "@/components";
import { SubpathTracker } from "@/components/SubpathTracker";
import { colord } from "colord";

const DEFAULT_THEME = {
  "--color-primary": "#94E0F8",
  "--color-highlight": "#BB4A4C",
  "--color-secondary": "#693F8A",
  "--color-highlight-dark": "#833435",
  "--color-complementary": "#DCF6FD",
  "--color-secondary-light": "#E9E3EE",
  "--color-focus": "#0091BF",
  "--color-quiz-incorrect-answer": "#BB4A4C",
  "--color-quiz-correct-answer": "#219653",
  "--color-hyperlink": "#219653",
  "--color-hover": "#219653",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const client = createClient();
  const settings = await client.getSingle("globals", { lang: "en-ca" });

  const cssVars = {
    "--color-primary":
      settings.data.primary_color || DEFAULT_THEME["--color-primary"],
    "--color-highlight":
      settings.data.highlight_color || DEFAULT_THEME["--color-highlight"],
    "--color-highlight-dark": colord(
      settings.data.highlight_color || DEFAULT_THEME["--color-highlight"]
    )
      .darken(0.3)
      .toHex(),
    "--color-secondary":
      settings.data.secondary_color || DEFAULT_THEME["--color-secondary"],
    "--color-secondary-light": colord(
      settings.data.secondary_color || DEFAULT_THEME["--color-secondary"]
    )
      .lighten(0.3)
      .toHex(),
    "--color-secondary-dark": colord(
      settings.data.secondary_color || DEFAULT_THEME["--color-secondary"]
    )
      .darken(0.3)
      .toHex(),
    "--color-complementary":
      settings.data.complementary_color ||
      DEFAULT_THEME["--color-complementary"],
    "--color-focus":
      settings.data.focus_color || DEFAULT_THEME["--color-focus"],
    "--color-focus-light": colord(
      settings.data.focus_color || DEFAULT_THEME["--color-focus"]
    )
      .lighten(0.4)
      .toHex(),
    "--color-quiz-correct-answer":
      settings.data.correct_quiz_answer_color ||
      DEFAULT_THEME["--color-quiz-correct-answer"],
    "--color-quiz-correct-answer-light": colord(
      settings.data.correct_quiz_answer_color ||
        DEFAULT_THEME["--color-quiz-correct-answer"]
    )
      .lighten(0.6)
      .toHex(),
    "--color-quiz-incorrect-answer":
      settings.data.incorrect_quiz_answer_color ||
      DEFAULT_THEME["--color-quiz-incorrect-answer"],
    "--color-quiz-incorrect-answer-light": colord(
      settings.data.incorrect_quiz_answer_color ||
        DEFAULT_THEME["--color-quiz-correct-answer"]
    )
      .lighten(0.4)
      .toHex(),
    "--color-hyperlink": colord(
      settings.data.correct_quiz_answer_color ||
        DEFAULT_THEME["--color-hyperlink"]
    )
      .lighten(0.6)
      .toHex(),
    "--color-hover": colord(
      settings.data.correct_quiz_answer_color || DEFAULT_THEME["--color-hover"]
    )
      .lighten(0.6)
      .toHex(),
  };

  const styleTag = `
    :root {
      ${Object.entries(cssVars)
        .filter(([, value]) => !!value)
        .map(([key, value]) => `${key}: ${value};`)
        .join("\n")}
    }
  `;

  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/pqe2wgj.css" />
        <style>{styleTag}</style>
        <GoogleAnalytics />
      </head>
      <body>
        <SubpathTracker />
        <ReactQueryProvider>{children}</ReactQueryProvider>
        <PrismicPreview repositoryName={repositoryName} />
      </body>
    </html>
  );
}
