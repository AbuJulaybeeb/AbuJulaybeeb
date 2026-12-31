// Draws the banner, buttons, project cards and tools in assets/. Run: node scripts/build.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { c, chips, esc, icon, monoWidth, panel, svg, wrap } from "./theme.mjs";

const out = new URL("../assets/", import.meta.url);
mkdirSync(out, { recursive: true });
const save = (name, content) => writeFileSync(new URL(name, out), content);

/* Banner */

const key = "neon";
const type = "soft";
const dim = "muted";

const code = [
  [["#[contractimpl]", dim]],
  [["impl ", key], ["Escrow", type], [" {"]],
  [["  pub fn ", key], ["release(env: "], ["Env", type], [", id: "], ["u32", type], [") {"]],
  [["    let ", key], ["deal = read_deal(&env, id);"]],
  [["    deal.client.require_auth();"]],
  [],
  [["    token::"], ["Client", type], ["::new(&env, &deal.token)"]],
  [["      .transfer("]],
  [["        &env.current_contract_address(),"]],
  [["        &deal.worker,"]],
  [["        &deal.amount,"]],
  [["      );"]],
  [["  }"]],
  [["}"]],
];

// Real merged pull requests, not sample output.
const terminal = [
  [["$ ", key], ["gh search prs --author=@me --merged"]],
  [["✓ ", key], ["Sorokit/core "], ["#437", dim]],
  [["✓ ", key], ["accensa/x402-facilitator-stellar "], ["#249", dim]],
  [["✓ ", key], ["Tollcraft/soroban-cost-linter "], ["#568", dim]],
];

const typingCss = `
.cover{animation:type var(--d) steps(var(--n)) var(--t) both}
.caret{opacity:0;animation:caret var(--d) linear var(--t)}
.dot{opacity:.1;animation:flicker 5s ease-in-out infinite}
@keyframes type{from{transform:translateX(0)}to{transform:translateX(var(--w))}}
@keyframes caret{0%,99%{opacity:1}100%{opacity:0}}
@keyframes flicker{50%{opacity:.6}}
@media (prefers-reduced-motion:reduce){.cover,.caret,.dot{animation:none}}`;

/** Lines that type themselves: a cover the colour of the window slides off each one. */
function typed(lines, { x, y, size, leading, fill, start, numbered, cover }) {
  let time = start;
  const gutter = numbered ? size * 2.4 : 0;
  const body = lines
    .map((line, row) => {
      const text = line.map(([value]) => value).join("");
      const base = y + row * leading;
      const number = numbered
        ? `<text class="m muted" x="${x + size * 1.2}" y="${base}" font-size="${size}" text-anchor="end" opacity=".55">${row + 1}</text>`
        : "";
      if (!text) return number;
      const spans = line
        .map(([value, tone]) => `<tspan${tone ? ` class="${tone}"` : ""}>${esc(value)}</tspan>`)
        .join("");
      const duration = Math.max(0.1, text.length * 0.016);
      const style = `--n:${Math.max(2, text.length)};--w:${cover}px;--d:${duration.toFixed(2)}s;--t:${time.toFixed(2)}s`;
      time += duration;
      const left = x + gutter;
      return `${number}<text class="m" xml:space="preserve" x="${left}" y="${base}" font-size="${size}">${spans}</text>
<g class="cover" style="${style};transform:translateX(${cover}px)"><rect x="${left}" y="${base - size}" width="${cover}" height="${size * 1.4}" fill="${fill}"/><rect class="caret" x="${left}" y="${base - size * 0.95}" width="${size * 0.55}" height="${size * 1.2}" fill="${c.neon}"/></g>`;
    })
    .join("\n");
  return { body, end: time };
}

// The same numbers every run, so rebuilding does not change the file.
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** `text` is the area to keep clear, so no dot sits behind a word. */
function dots(width, height, count, cx, cy, text) {
  const step = 20;
  let result = "";
  for (let i = 0; i < count; i++) {
    const x = Math.round((random() * width) / step) * step + 8;
    const y = Math.round((random() * height) / step) * step + 8;
    if (x > width - 12 || y > height - 12) continue;
    const distance = Math.hypot((x - cx) / width, (y - cy) / height);
    if (distance > 0.62) continue;
    if (x > text.x - 12 && x < text.x + text.w && y > text.y && y < text.y + text.h) continue;
    result += `<rect class="dot" x="${x}" y="${y}" width="3" height="3" fill="${c.neon}" style="animation-delay:-${(random() * 5).toFixed(1)}s"/>`;
  }
  return result;
}

const tab = (x, y, width, label, size) =>
  `<rect x="${x + size}" y="${y + size * 1.05}" width="${size * 0.65}" height="${size * 0.65}" rx="2" fill="${c.neon}"/><text class="m muted" x="${x + size * 2.2}" y="${y + size * 1.75}" font-size="${size}">${label}</text><path d="M${x} ${y + size * 2.7}h${width}" stroke="${c.border}"/>`;

const headline = ["Jibril Raji Qasim", "builds backends,", "web platforms and", "smart contracts."];
const headlineSvg = (x, y, size) =>
  headline
    .map(
      (line, i) =>
        `<text x="${x}" y="${y + i * size * 1.06}" font-size="${size}" font-weight="600" letter-spacing="${-size * 0.045}"${i ? "" : ' class="neon"'}>${line}</text>`,
    )
    .join("");
const bannerTitle =
  "Jibril Raji Qasim builds backends, web platforms and smart contracts. Full-stack developer, Web3 developer and technical lead in Nigeria, working remotely.";
const glow = `<defs><radialGradient id="g"><stop stop-color="${c.neon}" stop-opacity=".2"/><stop offset="1" stop-color="${c.neon}" stop-opacity="0"/></radialGradient>`;

function banner() {
  const width = 1000;
  const height = 520;
  const win = { x: 524, y: 32, w: 444, h: 456 };
  const first = typed(code, {
    x: win.x + 14, y: win.y + 60, size: 13, leading: 20.5, fill: c.card, start: 0.3, numbered: true, cover: 400,
  });
  const second = typed(terminal, {
    x: win.x + 20, y: win.y + 374, size: 13, leading: 21, fill: c.bg, start: first.end + 0.2, cover: 420,
  });
  return svg({
    width, height, title: bannerTitle, css: typingCss,
    body: `${glow}<clipPath id="w"><rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="14"/></clipPath></defs>
${panel(width, height)}
${dots(width, height, 420, 760, 230, { x: 44, y: 112, w: 440, h: 306 })}
<ellipse cx="746" cy="260" rx="250" ry="258" fill="url(#g)"/>
${headlineSvg(44, 168, 51)}
<text class="muted" x="44" y="374" font-size="18.5">Full-stack developer, Web3 developer and</text>
<text class="muted" x="44" y="401" font-size="18.5">technical lead in Nigeria, working remotely.</text>
<g clip-path="url(#w)"><rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" fill="${c.card}"/>
${tab(win.x, win.y, win.w, "escrow.rs", 12)}
${first.body}
<rect x="${win.x}" y="${win.y + 346}" width="${win.w}" height="120" fill="${c.bg}"/><path d="M${win.x} ${win.y + 346}h${win.w}" stroke="${c.border}"/>
${second.body}
</g><rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="14" fill="none" stroke="${c.border}"/>`,
  });
}

function bannerMobile() {
  const width = 600;
  const height = 690;
  const win = { x: 32, y: 440, w: 536, h: 216 };
  const lines = typed(terminal, {
    x: win.x + 22, y: win.y + 86, size: 21, leading: 35, fill: c.card, start: 0.3, cover: 510,
  });
  return svg({
    width, height, title: bannerTitle, css: typingCss,
    body: `${glow}<clipPath id="w"><rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="14"/></clipPath></defs>
${panel(width, height)}
${dots(width, height, 420, 430, 200, { x: 36, y: 30, w: 500, h: 370 })}
<ellipse cx="300" cy="540" rx="290" ry="150" fill="url(#g)"/>
${headlineSvg(36, 92, 63)}
<text class="muted" x="36" y="348" font-size="27">Full-stack developer, Web3 developer</text>
<text class="muted" x="36" y="386" font-size="27">and technical lead in Nigeria.</text>
<g clip-path="url(#w)"><rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" fill="${c.card}"/>
${tab(win.x, win.y, win.w, "terminal", 18)}
${lines.body}
</g><rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="14" fill="none" stroke="${c.border}"/>`,
  });
}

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
