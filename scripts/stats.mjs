// Draws the GitHub stats, streak, achievements and open source cards in dist/ from live data. The workflow runs this twice a day.
// By hand: GITHUB_TOKEN=$(gh auth token) node scripts/stats.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { achievementsCard, readHistory, streakCard } from "./achievements.mjs";
import { c, esc, icon, monoWidth, panel, svg, wrap } from "./theme.mjs";

const user = process.env.GITHUB_REPOSITORY_OWNER || "AbuJulaybeeb";
const openSource = [
  ["accensa/x402-facilitator-stellar", "Durable settlement store, multi-signer pool, graceful shutdown"],
  ["Sorokit/core", "Batch account fetching, memo validation, fee caching by network load"],
  ["Tollcraft/soroban-cost-linter", "Test contracts for new lints, a benchmark gate in CI"],
  ["Savitura/crowdpay", "Escrow security, fee rules, recurring payouts"],
  ["sublime247/mobile-money", "Reconciliation CLI, TypeScript and Python SDKs, dispute workflow"],
];
const mergedIn = (repo) =>
  `search(type:ISSUE,query:"repo:${repo} author:${user} type:pr is:merged"){issueCount}`;
const query = `query($user:String!,$merged:String!){
  user(login:$user){
    repositories(ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,first:100){
      nodes{languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
    }
    repositoriesContributedTo(contributionTypes:[COMMIT,PULL_REQUEST],includeUserRepositories:false,privacy:PUBLIC){totalCount}
    contributionsCollection{contributionYears contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
  }
  search(type:ISSUE,query:$merged){issueCount}
  ${openSource.map(([repo], i) => `repo${i}:${mergedIn(repo)}`).join("\n  ")}
}`;

async function ask(query, variables) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors, message } = await response.json();
  // Stop here on any error, so the last good pictures stay published.
  if (!response.ok || errors) throw new Error(JSON.stringify(errors ?? message));
  return data;
}

const data = await ask(query, { user, merged: `author:${user} type:pr is:merged is:public` });

const calendar = data.user.contributionsCollection.contributionCalendar;
const weeks = calendar.weeks.map(({ contributionDays }) => ({
  date: contributionDays[0].date,
  count: contributionDays.reduce((sum, day) => sum + day.contributionCount, 0),
}));
const days = calendar.weeks.flatMap((week) => week.contributionDays);

const number = (value) => value.toLocaleString("en-US");
const figures = [
  [number(data.search.issueCount), "pull requests merged"],
  [number(calendar.totalContributions), "contributions in a year"],
  [number(days.filter((day) => day.contributionCount).length), "active days in a year"],
  [number(Math.max(...weeks.map((week) => week.count))), "in the busiest week"],
];

const sizes = {};
for (const repo of data.user.repositories.nodes)
  for (const { size, node } of repo.languages.edges) sizes[node.name] = (sizes[node.name] ?? 0) + size;
const bytes = Object.values(sizes).reduce((sum, size) => sum + size, 0);
const languages = Object.entries(sizes)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 4)
  .map(([name, size]) => [name, size / bytes]);
const rest = 1 - languages.reduce((sum, [, share]) => sum + share, 0);
if (rest >= 0.005) languages.push(["Other", rest]);
const shades = [c.neon, "#22a80a", "#b8f5a6", "#17660a", c.line];

const month = (date) => new Date(date).toLocaleString("en-US", { month: "short", timeZone: "UTC" });

function draw({ width, pad, columns, figure, label, chart, monthEvery }) {
  const inner = width - pad * 2;
  let y = pad;
  let body = "";

  figures.forEach(([value, name], i) => {
    const x = pad + (i % columns) * (inner / columns);
    const top = y + Math.floor(i / columns) * (figure + label * 2.9);
    body += `<text x="${x}" y="${top + figure * 0.8}" font-size="${figure}" font-weight="600" letter-spacing="${-figure * 0.04}"${i ? "" : ' class="neon"'}>${value}</text><text class="muted" x="${x}" y="${top + figure * 0.8 + label * 1.7}" font-size="${label}">${name}</text>`;
  });
  y += Math.ceil(figures.length / columns) * (figure + label * 2.9);

  body += `<text x="${pad}" y="${y + label}" font-size="${label}" font-weight="500">Contributions each week</text>`;
  y += label * 1.8;
  const slot = inner / weeks.length;
  const most = Math.max(...weeks.map((week) => week.count), 1);
  let shown = 0;
  weeks.forEach(({ date, count }, i) => {
    const h = Math.max(3, (count / most) * chart);
    body += `<rect x="${(pad + i * slot).toFixed(1)}" y="${(y + chart - h).toFixed(1)}" width="${(slot * 0.7).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${count ? c.neon : c.border}"/>`;
    const changed = i > 0 && month(date) !== month(weeks[i - 1].date);
    if (changed && shown++ % monthEvery === 0 && i < weeks.length - 2)
      body += `<text class="m muted" x="${(pad + i * slot).toFixed(1)}" y="${y + chart + label * 1.6}" font-size="${label * 0.85}">${month(date)}</text>`;
  });
  y += chart + label * 3.6;

  body += `<text x="${pad}" y="${y + label * 0.6}" font-size="${label}" font-weight="500">Languages in my own public repositories</text>`;
  y += label * 1.5;
  let x = pad;
  languages.forEach(([, share], i) => {
    const w = share * inner;
    body += `<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(2, w - 3).toFixed(1)}" height="${label * 0.7}" rx="3" fill="${shades[i]}"/>`;
    x += w;
  });
  y += label * 2.3;
  x = pad;
  languages.forEach(([name, share], i) => {
    const text = `${name} ${Math.round(share * 100)}%`;
    const w = text.length * label * 0.9 * 0.6 + label * 2.6;
    if (x + w - label > width - pad) {
      x = pad;
      y += label * 1.8;
    }
    body += `<rect x="${x}" y="${y - label * 0.68}" width="${label * 0.7}" height="${label * 0.7}" rx="3" fill="${shades[i]}"/><text class="m muted" x="${x + label * 1.1}" y="${y}" font-size="${label * 0.9}">${text}</text>`;
    x += w;
  });

  const height = Math.round(y + pad);
  return svg({
    width, height, body: panel(width, height) + body,
    title: figures.map(([value, name]) => `${value} ${name}`).join(", "),
  });
}

mkdirSync("dist", { recursive: true });
writeFileSync("dist/stats.svg", draw({ width: 1000, pad: 36, columns: 4, figure: 44, label: 16, chart: 120, monthEvery: 1 }));
writeFileSync("dist/stats-mobile.svg", draw({ width: 600, pad: 36, columns: 2, figure: 58, label: 22, chart: 150, monthEvery: 2 }));

/* Streak and achievements, from every year on GitHub */

const years = data.user.contributionsCollection.contributionYears;
const past = await ask(
  `query($user:String!){user(login:$user){${years
    .map((year) => `y${year}:contributionsCollection(from:"${year}-01-01T00:00:00Z",to:"${year}-12-31T23:59:59Z"){contributionCalendar{weeks{contributionDays{date contributionCount}}}}`)
    .join("\n")}}}`,
  { user },
);
const history = readHistory(
  Object.values(past.user).flatMap((year) =>
    year.contributionCalendar.weeks.flatMap((week) =>
      week.contributionDays.map((day) => ({ date: day.date, count: day.contributionCount })),
    ),
  ),
  new Date().toISOString().slice(0, 10),
);
const totals = {
  merged: data.search.issueCount,
  projects: data.user.repositoriesContributedTo.totalCount,
};
for (const mobile of [false, true]) {
  const end = mobile ? "-mobile.svg" : ".svg";
  writeFileSync(`dist/streak${end}`, streakCard(history, mobile));
  writeFileSync(`dist/achievements${end}`, achievementsCard(history, totals, mobile));
}

/* Open source cards */

openSource.forEach(([repo, work], i) => {
  const count = `${data[`repo${i}`].issueCount} merged`;
  const file = `dist/repo-${repo.split("/")[1]}`;
  const title = `${repo}: ${work}. ${count}`;
  const badge = (x, y, size) => {
    const width = monoWidth(count, size) + size * 1.6;
    return `<rect x="${x - width}" y="${y}" width="${width}" height="${size * 2.1}" rx="${size * 0.65}" fill="${c.neon}" fill-opacity=".12" stroke="${c.neon}" stroke-opacity=".35"/><text class="m neon" x="${x - width / 2}" y="${y + size * 1.4}" font-size="${size}" text-anchor="middle">${count}</text>`;
  };
  const [owner, name] = repo.split("/");
  const heading = `<tspan class="muted">${owner}/</tspan><tspan font-weight="600">${name}</tspan>`;

  writeFileSync(`${file}.svg`, svg({
    width: 1000, height: 92, title,
    body: `${panel(1000, 92)}<circle cx="54" cy="46" r="22" fill="${c.raised}" stroke="${c.border}"/>${icon("merge", 43.5, 35.5, 21)}
<text class="m" x="94" y="41" font-size="17">${heading}</text><text class="muted" x="94" y="66" font-size="15.5">${esc(work)}</text>
${badge(924, 31, 14)}${icon("arrow", 942, 35, 22, c.muted)}`,
  }));

  const lines = wrap(work, 44);
  const height = 128 + lines.length * 33;
  writeFileSync(`${file}-mobile.svg`, svg({
    width: 600, height, title,
    body: `${panel(600, height)}<text class="m" x="30" y="50" font-size="24">${heading}</text>
${lines.map((line, n) => `<text class="muted" x="30" y="${88 + n * 33}" font-size="24">${esc(line)}</text>`).join("")}
${icon("merge", 30, height - 56, 26)}<text class="m neon" x="68" y="${height - 35}" font-size="22">${count}</text>${icon("arrow", 540, height - 58, 30, c.muted)}`,
  }));
});
console.log(figures.map((figure) => figure.join(" ")).join("\n"));
console.log(`streak ${history.current.length}, longest ${history.longest.length} (${history.longest.from} to ${history.longest.to})`);
