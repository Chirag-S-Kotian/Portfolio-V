import type { Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";

// Colours are CSS variables, set for day and night in src/app/globals.css.
const color = (name: string) => `hsl(var(--${name}))`;
const pair = (name: string) => ({ DEFAULT: color(name), foreground: color(`${name}-foreground`) });

const config = {
  // Hover effects only where there is a pointer that can hover, so they do not stick after a tap.
  future: { hoverOnlyWhenSupported: true },
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-sans)", ...fontFamily.sans] },
      colors: {
        border: color("border"),
        input: color("input"),
        ring: color("ring"),
        background: color("background"),
        foreground: color("foreground"),
        link: color("link"),
        card: pair("card"),
        muted: pair("muted"),
        primary: pair("primary"),
        accent: pair("accent"),
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
} satisfies Config;

export default config;
