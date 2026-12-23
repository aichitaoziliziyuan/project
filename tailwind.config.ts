import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#fbf5ec",
        "cream-deep": "#f4eadb",
        card: "#ffffff",
        primary: "#e98a6b",
        "primary-dark": "#d97455",
        "primary-soft": "#fce3d6",
        butter: "#ffefc7",
        sage: "#a8c3a0",
        sky: "#a9c7d9",
        lilac: "#c9b8dc",
        ink: "#4b3a31",
        muted: "#9b877b",
        line: "#f0e4d6",
      },
      fontFamily: {
        sans: [
          "PingFang SC",
          "Hiragino Sans GB",
          "Microsoft YaHei",
          "Noto Sans SC",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
