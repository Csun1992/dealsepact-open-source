import { type Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";

export default {
  content: ["./src/**/*.tsx"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", ...fontFamily.sans],
      },
      colors: {
        background: "var(--background)",
        border: "var(--border)",
        clickable: "var(--clickable)",
        clickablehover: "var(--clickablehover)",
        error: "var(--error)",
        primary: "var(--primary)",
      },
    },
  },
  plugins: [],
} satisfies Config;
