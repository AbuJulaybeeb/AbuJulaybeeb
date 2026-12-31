import { readFileSync } from "node:fs";
import { logos, symbols } from "./icons.mjs";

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

/** Brand colours, lightened a little for the black background. Near-black ones become the text colour. */
const visible = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  if (0.299 * r + 0.587 * g + 0.114 * b < 80) return c.text;
  return `#${[r, g, b].map((v) => Math.round(v + (255 - v) * 0.22).toString(16).padStart(2, "0")).join("")}`;
};

/** A logo or symbol with its top left corner at x, y. */
export function icon(name, x, y, size, colour) {
  const place = `transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(size / 24).toFixed(4)})"`;
  if (logos[name]) {
    const [path, hex, inner] = logos[name];
    return `<g ${place}><path${inner ? ` transform="${inner}"` : ""} fill="${colour ?? visible(hex)}" d="${path}"/></g>`;
  }
  if (!symbols[name]) throw new Error(`No icon for ${name}`);
  return `<g ${place} fill="none" stroke="${colour ?? c.neon}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</g>`;
}

/** Rows of tool chips that wrap inside `right`. Returns the drawing and where the last row ends. */
export function chips(names, { left, right, y, size, height, gap }) {
  let x = left;
  let body = "";
  for (const name of names) {
    const inset = size * 0.75;
    const mark = size * 1.35;
    const width = monoWidth(name, size) + inset * 2 + mark + size * 0.5;
    if (x > left && x + width > right) {
      x = left;
      y += height + gap;
    }
    body += `<rect x="${x.toFixed(1)}" y="${y}" width="${width.toFixed(1)}" height="${height}" rx="${height * 0.3}" fill="${c.raised}" stroke="${c.border}"/>${icon(name, x + inset, y + (height - mark) / 2, mark)}<text class="m" x="${(x + inset + mark + size * 0.5).toFixed(1)}" y="${y + height / 2 + size * 0.34}" font-size="${size}">${esc(name)}</text>`;
    x += width + gap;
  }
  return { body, bottom: y + height };
}

/** Splits text into lines of at most `limit` letters. */
export function wrap(text, limit) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const last = lines.at(-1);
    if (last && last.length + word.length + 1 > limit) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}
