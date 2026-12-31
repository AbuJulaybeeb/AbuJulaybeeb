// Draws the banner, buttons, project cards and tools in assets/. Run: node scripts/build.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { banner, bannerMobile } from "./banner.mjs";
import { c, chips, esc, icon, monoWidth, panel, svg, wrap } from "./theme.mjs";

const out = new URL("../assets/", import.meta.url);
mkdirSync(out, { recursive: true });
const save = (name, content) => writeFileSync(new URL(name, out), content);

save("banner.svg", banner());
save("banner-mobile.svg", bannerMobile());

/* Buttons */

for (const [file, label, mark, solid] of [
  ["portfolio", "See my portfolio", "arrow", true],
  ["email", "Email me", "MailHive"],
  ["linkedin", "LinkedIn", "LinkedIn"],
  ["x", "X", "X"],
  ["sicolines", "Sico Lines", "arrow"],
  ["360radiotv", "360 Radio & TV", "arrow"],
  ["fixeroni", "Fixeroni", "arrow"],
  ["zyradex", "ZyraDex", "GitHub"],
  ["mediflow", "MediFlow", "GitHub"],
  ["veraos-code", "VeraOS code", "GitHub"],
  ["stormsale-code", "StormSale code", "GitHub"],
  ["pull-requests", "See every merged pull request", "GitHub"],
]) {
  const width = Math.round(monoWidth(label, 15) + 62);
  const ink = solid ? c.onNeon : c.text;
  save(
    `button-${file}.svg`,
    svg({
      width, height: 44, title: label, fonts: ["mono"],
      body: `<rect x="1" y="1" width="${width - 2}" height="42" rx="12" fill="${solid ? c.neon : c.card}" stroke="${solid ? c.neon : c.line}"/>${icon(mark, 18, 13.5, 17, solid ? c.onNeon : c.neon)}<text class="m" x="44" y="27.5" font-size="15" font-weight="600" style="fill:${ink}">${esc(label)}</text>`,
    }),
  );
}

/* Project cards */

const projects = [
  {
    file: "thezango", name: "The Zango", role: "Design and full-stack build", site: "thezango.com",
    summary: "News from Northern Nigeria and the Sahel. Writers draft offline, editors publish from their own dashboard.",
    tech: ["Next.js", "TypeScript", "Firestore"],
  },
  {
    file: "veraos", name: "VeraOS", role: "Co-owner and developer", site: "vera-os-nine.vercel.app",
    summary: "Checks whether an AI agent really finished its task, and records the evidence on-chain.",
    tech: ["Next.js", "TypeScript", "Soroban"],
  },
  {
    file: "stormsale", name: "StormSale", role: "Founder and lead developer", site: "stormsale-one.vercel.app",
    summary: "Affiliate commissions, prize splits and team payouts, held and released by smart contracts.",
    tech: ["Soroban", "TypeScript", "React"],
  },
  {
    file: "northdemy", name: "Northdemy", role: "Lead platform developer", site: "northdemy.com",
    summary: "Website and student platform for a technology and creative centre in Dutse, Jigawa.",
    tech: ["Node.js", "PHP", "MySQL"],
  },
];

/** A browser window with the screenshot in it, cut off at the bottom of `height`. */
function browser({ file, site }, x, y, width, height, bar) {
  const shot = readFileSync(new URL(`./screenshots/${file}.jpg`, import.meta.url)).toString("base64");
  const lights = [0, 1, 2]
    .map((i) => `<circle cx="${x + bar * (0.6 + i * 0.42)}" cy="${y + bar / 2}" r="${bar * 0.12}" fill="${i ? c.line : c.neon}"/>`)
    .join("");
  return `<clipPath id="b"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="12"/></clipPath>
<g clip-path="url(#b)"><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${c.raised}"/>${lights}<text class="m muted" x="${x + width / 2}" y="${y + bar * 0.64}" font-size="${bar * 0.42}" text-anchor="middle">${site}</text>
<image x="${x}" y="${y + bar}" width="${width}" height="${width * 0.625}" href="data:image/jpeg;base64,${shot}"/></g>
<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="12" fill="none" stroke="${c.neon}" stroke-opacity=".35"/>`;
}

const cardGlow = (cx, cy, rx, ry) =>
  `<defs><radialGradient id="g"><stop stop-color="${c.neon}" stop-opacity=".16"/><stop offset="1" stop-color="${c.neon}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#g)"/>`;

for (const project of projects) {
  const { file, name, role, summary, tech } = project;
  const title = `${name}, ${role}. ${summary}`;

  const lines = wrap(summary, 50);
  save(
    `project-${file}.svg`,
    svg({
      width: 1000, height: 280, title,
      body: `${panel(1000, 280)}${cardGlow(760, 150, 260, 140)}
<text class="neon" x="34" y="64" font-size="32" font-weight="600" letter-spacing="-1.2">${name}</text>
<text class="m muted" x="34" y="92" font-size="14">${role}</text>
${lines.map((line, i) => `<text x="34" y="${132 + i * 25}" font-size="17.5">${esc(line)}</text>`).join("")}
${chips(tech, { left: 34, right: 520, y: 214, size: 14, height: 34, gap: 9 }).body}
${browser(project, 540, 28, 432, 224, 30)}`,
    }),
  );

  const narrow = wrap(summary, 41);
  const top = 512 + narrow.length * 36;
  const row = chips(tech, { left: 32, right: 572, y: top, size: 21, height: 50, gap: 12 });
  const height = row.bottom + 32;
  save(
    `project-${file}-mobile.svg`,
    svg({
      width: 600, height, title,
      body: `${panel(600, height)}${cardGlow(300, 200, 300, 200)}
${browser(project, 32, 32, 536, 340, 44)}
<text class="neon" x="32" y="436" font-size="46" font-weight="600" letter-spacing="-1.8">${name}</text>
<text class="m muted" x="32" y="474" font-size="22">${role}</text>
${narrow.map((line, i) => `<text x="32" y="${524 + i * 36}" font-size="26">${esc(line)}</text>`).join("")}
${row.body}`,
    }),
  );
}

/* Tools */

const tools = [
  ["Backend", ["Node.js", "Express", "REST APIs", "Docker", "PHP", "Laravel", "Python"]],
  ["Smart contracts", ["Soroban", "Rust", "Solidity", "Clarity", "Ethers.js", "Viem"]],
  ["Frontend", ["TypeScript", "React", "Next.js", "Tailwind CSS", "Vite"]],
  ["Databases", ["PostgreSQL", "Prisma", "Redis", "AWS RDS", "Neon", "Supabase", "Firebase"]],
  ["Hosting", ["Hostinger", "VPS", "Linux", "Nginx", "Vercel", "Fly.io", "GitHub Actions"]],
  ["File storage", ["AWS S3", "Cloudflare R2", "Backblaze B2"]],
  ["Sign-in, payments", ["Clerk", "Better Auth", "Stripe", "Dodo Payments"]],
  ["Everything else", ["PostHog", "MailHive", "Figma"]],
];

function toolsPanel({ width, size, pad, labelWidth, height: chip, gap }) {
  let y = pad;
  let body = "";
  tools.forEach(([area, items], index) => {
    if (index) {
      body += `<path d="M${pad} ${y}h${width - pad * 2}" stroke="${c.border}"/>`;
      y += gap * 1.6;
    }
    body += `<text x="${pad}" y="${y + chip * 0.66}" font-size="${size * 1.1}" font-weight="500">${area}</text>`;
    if (!labelWidth) y += chip * 1.1;
    const row = chips(items, { left: pad + labelWidth, right: width - pad + 4, y, size, height: chip, gap });
    body += row.body;
    y = row.bottom + gap * 1.6;
  });
  const height = Math.round(y - gap * 1.6 + pad);
  return svg({
    width, height, body: panel(width, height) + body,
    title: tools.map(([area, items]) => `${area}: ${items.join(", ")}`).join(". "),
  });
}

save("tools.svg", toolsPanel({ width: 1000, size: 14, pad: 30, labelWidth: 156, height: 36, gap: 8 }));
save("tools-mobile.svg", toolsPanel({ width: 600, size: 22, pad: 32, labelWidth: 0, height: 52, gap: 12 }));
