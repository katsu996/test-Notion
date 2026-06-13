import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        notion: {
          bg: "var(--notion-bg)",
          sidebar: "var(--notion-sidebar)",
          hover: "var(--notion-hover)",
          border: "var(--notion-border)",
          text: "var(--notion-text)",
          muted: "var(--notion-muted)",
          accent: "var(--notion-accent)",
          "code-bg": "var(--notion-code-bg)",
          "quote-border": "var(--notion-quote-border)",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Helvetica",
          "Apple Color Emoji",
          "Arial",
          "sans-serif",
        ],
        mono: ["SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
