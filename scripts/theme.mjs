import { readFileSync } from "node:fs";

/** Same colours and fonts as my-portfolio/src/app/globals.css. */
export const c = {
  bg: "#050705",
  card: "#0b0f0b",
  raised: "#131913",
  border: "#1e271e",
  line: "#465246",
  text: "#f1f5f0",
  muted: "#9aa69a",
  neon: "#39ff14",
  soft: "#b8f5a6",
  onNeon: "#041002",
};

const font = (file) =>
  readFileSync(new URL(`./fonts/${file}`, import.meta.url)).toString("base64");

const face = (family, file) =>
  `@font-face{font-family:"${family}";font-weight:100 900;src:url(data:font/woff2;base64,${font(file)}) format("woff2")}`;

const fontCss = {
  sans: face("Geist", "geist-latin.woff2"),
  mono: face("Geist Mono", "geist-mono-latin.woff2"),
};

export const esc = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Width of monospace text: every Geist Mono letter is 0.6 of the font size. */
export const monoWidth = (text, size) => text.length * size * 0.6;

/** GitHub blocks outside files in an SVG, so fonts are embedded in each one. */
export function svg({ width, height, title, body, css = "", fonts = ["sans", "mono"] }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${fonts.map((name) => fontCss[name]).join("")}
text{font-family:"Geist",system-ui,sans-serif;fill:${c.text}}
.m{font-family:"Geist Mono",ui-monospace,monospace;white-space:pre}
.muted{fill:${c.muted}}.neon{fill:${c.neon}}.soft{fill:${c.soft}}
${css}</style>
${body}
</svg>
`;
}

export const panel = (width, height) =>
  `<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="20" fill="${c.bg}" stroke="${c.border}"/>`;
