// The streak card and the achievements card.
import { c, icon, panel, svg } from "./theme.mjs";

/** Streaks and totals from a list of { date, count }, up to and including `today`. */
export function readHistory(list, today) {
  const days = [...new Map(list.map((day) => [day.date, day])).values()]
    .filter((day) => day.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  let run = [];
  let longest = [];
  for (const day of days) {
    run = day.count ? [...run, day] : [];
    if (run.length > longest.length) longest = run;
  }
  // A day that is not over yet does not break the streak.
  if (!run.length)
    for (const day of days.slice(0, -1).reverse()) {
      if (!day.count) break;
      run.unshift(day);
    }
  const range = (streak) => ({ length: streak.length, from: streak[0]?.date, to: streak.at(-1)?.date });
  return {
    current: range(run),
    longest: range(longest),
    last: days.slice(-14),
    active: days.filter((day) => day.count).length,
    total: days.reduce((sum, day) => sum + day.count, 0),
    busiest: Math.max(0, ...days.map((day) => day.count)),
  };
}

const number = (value) => value.toLocaleString("en-US");
const plural = (value, word) => `${number(value)} ${word}${value === 1 ? "" : "s"}`;
const day = (date, options) => new Date(date).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
const short = (date) => day(date, { day: "numeric", month: "short" });

const css = `
.mid{transform-box:fill-box;transform-origin:center}.base{transform-box:fill-box;transform-origin:50% 100%}
.flame{animation:flame .9s ease-in-out infinite alternate}.flame2{animation:flame .6s ease-in-out -.3s infinite alternate-reverse}
.today{animation:pulse 1.6s ease-out infinite}.comet{animation:comet 3.5s linear infinite}
.shimmer{animation:shimmer 3s cubic-bezier(.5,0,.3,1) infinite}.wave{animation:wave 2.8s ease-in-out infinite}
@keyframes flame{0%{transform:scale(.94,.9) skewX(-4deg)}50%{transform:scale(1.03,1.06) skewX(3deg)}100%{transform:scale(.97,1.12) skewX(-2deg)}}
@keyframes pulse{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.5);opacity:0}}
@keyframes comet{to{stroke-dashoffset:-100}}
@keyframes shimmer{0%{transform:translateX(-120px)}60%,100%{transform:translateX(560px)}}
@keyframes wave{0%,60%,100%{transform:none}25%{transform:translateY(-6px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.today,.comet,.shimmer{opacity:0}}`;

const defs = `<defs><radialGradient id="g"><stop stop-color="${c.neon}" stop-opacity=".28"/><stop offset="1" stop-color="${c.neon}" stop-opacity="0"/></radialGradient>
<linearGradient id="s"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="f" x2="0" y2="1"><stop stop-color="${c.soft}"/><stop offset=".6" stop-color="${c.neon}"/><stop offset="1" stop-color="#17660a"/></linearGradient></defs>`;

const flamePath =
  "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z";

export function streakCard({ current, longest, last, active }, mobile) {
  const [width, height] = mobile ? [600, 610] : [1000, 250];
  const [cx, cy, r] = mobile ? [150, 154, 108] : [134, 125, 88];
  const share = longest.length ? Math.min(1, current.length / longest.length) : 0;
  const ring = `<circle cx="${cx}" cy="${cy}" r="${r + 30}" fill="url(#g)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${c.card}" stroke="${c.border}" stroke-width="9"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.neon}" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="${(share * 100).toFixed(1)} 200" transform="rotate(-90 ${cx} ${cy})"/>
<circle class="comet" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.text}" stroke-opacity=".7" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="6 94"/>`;
  const f = r * 0.027;
  const flame = `<g transform="translate(${cx - 12 * f} ${cy - r * 0.84}) scale(${f})"><path class="flame base" d="${flamePath}" fill="url(#f)"/><path class="flame2 base" d="M12 13c1.6 1.4 2.6 2.6 2.6 4a2.6 2.6 0 0 1-5.2 0c0-1.4 1.4-2.2 2.6-4z" fill="${c.bg}" fill-opacity=".55"/></g>`;
  const count = `<text x="${cx}" y="${cy + r * 0.42}" font-size="${r * 0.62}" font-weight="600" letter-spacing="${-r * 0.03}" text-anchor="middle">${current.length}</text><text class="muted" x="${cx}" y="${cy + r * 0.67}" font-size="${r * 0.185}" text-anchor="middle">day streak</text>`;

  const best = longest.length
    ? `${short(longest.from)} to ${short(longest.to)} ${longest.to.slice(0, 4)}`
    : "Not started yet";
  const left = longest.length - current.length;
  const chase = left > 0 ? `${plural(left, "more day")} to match my record` : "This is my record";
  const [x, label, big] = mobile ? [296, 21, 46] : [282, 15, 38];
  const figure = (fx, fy, value, name, note) =>
    `<text x="${fx}" y="${fy}" font-size="${big}" font-weight="600" letter-spacing="${-big * 0.04}">${value}</text><text x="${fx}" y="${fy + label * 1.6}" font-size="${label}">${name}</text>${note ? `<text class="muted" x="${fx}" y="${fy + label * 3}" font-size="${label * 0.92}">${note}</text>` : ""}`;
  const figures = mobile
    ? figure(x, 88, plural(longest.length, "day"), "longest streak", best) + figure(x, 218, number(active), "active days since 2024")
    : figure(x, 62, plural(longest.length, "day"), "longest streak", best) + figure(x + 270, 62, number(active), "active days", "since I joined in 2024");

  // The last 14 days: one row on a computer, two on a phone.
  const [gx, gy, step, size, columns] = mobile ? [30, 356, 78, 62, 7] : [282, 178, 49, 40, 14];
  const title = `<text x="${gx}" y="${gy - label * 1.1}" font-size="${label}" font-weight="500">Last 14 days</text><text class="muted" x="${width - (mobile ? 30 : 34)}" y="${gy - label * 1.1}" font-size="${label * 0.92}" text-anchor="end">${chase}</text>`;
  const cells = last
    .map(({ date, count: made }, i) => {
      const px = gx + (i % columns) * step;
      const py = gy + Math.floor(i / columns) * (size + label * 2.4);
      const now = i === last.length - 1;
      const pulse = now ? `<rect class="today mid" x="${px}" y="${py}" width="${size}" height="${size}" rx="${size * 0.28}" fill="none" stroke="${c.neon}" stroke-width="2"/>` : "";
      const mark = size * 0.52;
      const box = made
        ? `<rect x="${px}" y="${py}" width="${size}" height="${size}" rx="${size * 0.28}" fill="${c.neon}" fill-opacity=".14" stroke="${c.neon}" stroke-opacity=".7"/>${icon("flame", px + (size - mark) / 2, py + (size - mark) / 2, mark)}`
        : `<rect x="${px}" y="${py}" width="${size}" height="${size}" rx="${size * 0.28}" fill="${c.card}" stroke="${c.line}" stroke-dasharray="3 4"/>`;
      return `${pulse}<g class="wave" style="animation-delay:${(i * 0.09).toFixed(2)}s">${box}</g><text class="m muted" x="${px + size / 2}" y="${py + size + label * 1.15}" font-size="${label * 0.82}" text-anchor="middle">${now ? "now" : day(date, { weekday: "short" })}</text>`;
    })
    .join("");

  return svg({
    width, height, css,
    title: `${plural(current.length, "day")} current streak. ${plural(longest.length, "day")} longest streak, ${best}. ${active} active days.`,
    body: `${defs}${panel(width, height)}${ring}${flame}${count}${figures}${title}${cells}`,
  });
}

export function achievementsCard(history, { merged, projects }, mobile) {
  const items = [
    ["merge", merged, "pull requests merged", [10, 50, 100, 250, 500, 750, 1000, 2500]],
    ["activity", history.total, "contributions", [100, 500, 1000, 2500, 5000, 10000, 25000]],
    ["fork", projects, "projects contributed to", [10, 25, 50, 100, 250, 500, 1000]],
    ["flame", history.longest.length, "days, longest streak", [3, 7, 14, 30, 60, 100, 365]],
    ["calendar", history.active, "active days", [50, 100, 250, 500, 1000]],
    ["zap", history.busiest, "in my busiest day", [10, 25, 50, 100, 250, 500, 1000]],
  ];
  const columns = mobile ? 1 : 3;
  const width = mobile ? 600 : 1000;
  const pad = mobile ? 28 : 30;
  const gap = mobile ? 14 : 14;
  const cellWidth = (width - pad * 2 - gap * (columns - 1)) / columns;
  const cellHeight = mobile ? 136 : 128;
  const [big, label, hex] = mobile ? [42, 22, 44] : [32, 14.5, 36];
  const height = pad * 2 + (items.length / columns) * (cellHeight + gap) - gap;

  let clips = "";
  const body = items
    .map(([mark, value, name, goals], i) => {
      const x = pad + (i % columns) * (cellWidth + gap);
      const y = pad + Math.floor(i / columns) * (cellHeight + gap);
      const level = goals.filter((goal) => value >= goal).length;
      const next = goals[level];
      const share = next ? value / next : 1;
      const [hx, hy] = [x + hex + 16, y + cellHeight / 2];
      const points = [0, 1, 2, 3, 4, 5]
        .map((n) => {
          const angle = ((n * 60 - 90) * Math.PI) / 180;
          return `${(hx + hex * Math.cos(angle)).toFixed(1)} ${(hy + hex * Math.sin(angle)).toFixed(1)}`;
        })
        .join("L");
      const tx = hx + hex + 16;
      const barWidth = x + cellWidth - 18 - tx;
      const barY = y + cellHeight - (mobile ? 32 : 36);
      clips += `<clipPath id="p${i}"><rect x="${tx}" y="${barY}" width="${(barWidth * share).toFixed(1)}" height="7" rx="3.5"/></clipPath>`;
      return `<rect x="${x}" y="${y}" width="${cellWidth}" height="${cellHeight}" rx="14" fill="${c.card}" stroke="${c.border}"/>
<circle cx="${hx}" cy="${hy}" r="${hex * 1.3}" fill="url(#g)"/><path d="M${points}z" fill="${c.raised}" stroke="${c.neon}" stroke-opacity=".45" stroke-width="1.5" stroke-linejoin="round"/>
<path class="comet" style="animation-delay:-${(i * 0.6).toFixed(1)}s" d="M${points}z" fill="none" stroke="${c.neon}" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="22 78"/>
<g class="wave" style="animation-delay:${(i * 0.2).toFixed(1)}s">${icon(mark, hx - hex * 0.44, hy - hex * 0.44, hex * 0.88)}</g>
<text x="${tx}" y="${y + (mobile ? 50 : 42)}" font-size="${big}" font-weight="600" letter-spacing="${-big * 0.04}">${number(value)}</text><text class="muted" x="${tx}" y="${y + (mobile ? 82 : 65)}" font-size="${label}">${name}</text>
<rect x="${tx}" y="${barY}" width="${barWidth}" height="7" rx="3.5" fill="${c.border}"/><g clip-path="url(#p${i})"><rect x="${tx}" y="${barY}" width="${barWidth}" height="7" fill="${c.neon}"/><rect class="shimmer" style="animation-delay:${(i * 0.25).toFixed(2)}s" x="${tx}" y="${barY}" width="70" height="7" fill="url(#s)"/></g>
<text class="m muted" x="${x + cellWidth - 18}" y="${mobile ? y + 50 : barY + 22}" font-size="${mobile ? 18 : 12}" text-anchor="end">${next ? `next ${number(next)}` : "top level"}</text>`;
    })
    .join("");

  return svg({
    width, height, css,
    title: items.map(([, value, name]) => `${number(value)} ${name}`).join(", "),
    body: `${defs}<defs>${clips}</defs>${panel(width, height)}${body}`,
  });
}
