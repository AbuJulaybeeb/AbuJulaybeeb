// The animated banner. An SVG on GitHub cannot run JavaScript, so everything moves with CSS.
//
// Three scenes of SCENE seconds repeat for ever, one for each phrase in the headline:
// the phrase lights up, a beam leaves it, a window lands, code types itself and then runs.
// Without its animation every element rests in its finished state, with the last scene
// showing. That is what people who turn animations off see.
import { c, esc, icon, monoWidth, panel, svg } from "./theme.mjs";

const SCENE = 6;
const LOOP = SCENE * 3;

const title =
  "Jibril Raji Qasim builds backends, web platforms and smart contracts. Full-stack developer, Web3 developer and technical lead in Nigeria, working remotely.";

const key = "neon";
const type = "soft";
const dim = "muted";

const scenes = [
  {
    file: "server.ts",
    code: [
      [["app.", dim], ["post"], ["(", dim], ['"/orders"', type], [", "], ["async", key], [" (req, res) => {"]],
      [["  const ", key], ["order = "], ["await ", key], ["db.order.create({"]],
      [["    data: req.body,"]],
      [["  });"]],
      [["  await ", key], ["queue.add("], ['"receipt"', type], [", order.id);"]],
      [["  res.status("], ["201", type], [").json(order);"]],
      [["});"]],
    ],
    pane: backendPane,
  },
  {
    file: "page.tsx",
    code: [
      [["export default function ", key], ["Page", type], ["() {"]],
      [["  return ", key], ["("]],
      [["    <"], ["Layout", type], [">"]],
      [["      <"], ["Hero", type], [" />"]],
      [["      <"], ["Stories", type], [" items={latest} />"]],
      [["    </"], ["Layout", type], [">"]],
      [["  );"]],
      [["}"]],
    ],
    pane: webPane,
  },
  {
    file: "escrow.rs",
    code: [
      [["pub fn ", key], ["release(env: "], ["Env", type], [", id: "], ["u32", type], [") {"]],
      [["  let ", key], ["deal = read_deal(&env, id);"]],
      [["  let ", key], ["escrow = env.current_contract_address();"]],
      [["  deal.client.require_auth();"]],
      [["  token::"], ["Client", type], ["::new(&env, &deal.token)"]],
      [["    .transfer(&escrow, &deal.worker,"]],
      [["              &deal.amount);"]],
      [["}"]],
    ],
    pane: contractPane,
  },
];

/* Animation helpers */

let rules = "";
let count = 0;
const reset = () => {
  rules = "";
  count = 0;
};

/** One loop-long animation. Frames are [seconds, css, easing to the next frame]. */
function animate(frames) {
  const name = `k${count++}`;
  const list = frames[0][0] > 0 ? [[0, frames[0][1]], ...frames] : [...frames];
  if (list.at(-1)[0] < LOOP) list.push([LOOP, list.at(-1)[1]]);
  const steps = list.map(
    ([time, css, easing]) =>
      `${+((time / LOOP) * 100).toFixed(3)}%{${css}${easing ? `;animation-timing-function:${easing}` : ""}}`,
  );
  rules += `@keyframes ${name}{${steps.join("")}}.${name}{animation:${name} ${LOOP}s linear infinite}\n`;
  return name;
}

const overshoot = "cubic-bezier(.2,1.5,.4,1)";
const easeOut = "cubic-bezier(.15,.8,.3,1)";
const easeIn = "cubic-bezier(.6,0,.9,.4)";
const glide = "cubic-bezier(.5,0,.3,1)";

/** Appears from `from` at `time`, with a bounce. */
const pop = (time, from, duration = 0.45) =>
  animate([
    [time, `opacity:0;transform:${from}`, overshoot],
    [time + duration, "opacity:1;transform:none"],
  ]);

/** Visible only for a moment, moving from one transform to another. */
const flash = (time, duration, from, to, easing = easeOut, peak = 1) =>
  animate([
    [time, `opacity:0;transform:${from}`],
    [time + 0.01, `opacity:${peak};transform:${from}`, easing],
    [time + duration, `opacity:0;transform:${to}`],
  ]);

// The same numbers every run, so rebuilding does not change the file.
let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* Background */

/** Dots on a turning, tilted globe: each one swings left and right, and dims as it rises behind. */
function globe(cx, cy, radius, density) {
  const turn = 14;
  const half = turn / 2;
  let body = "";
  for (let latitude = -72; latitude <= 72; latitude += 18) {
    const angle = (latitude * Math.PI) / 180;
    const r = radius * Math.cos(angle);
    const y = radius * Math.sin(angle) * 0.95;
    const ring = `r${Math.abs(latitude)}`;
    if (latitude <= 0)
      rules += `@keyframes ${ring}x{from{transform:translateX(${-r.toFixed(1)}px)}to{transform:translateX(${r.toFixed(1)}px)}}@keyframes ${ring}y{from{opacity:.1;transform:translateY(${-(r * 0.3).toFixed(1)}px)}to{opacity:1;transform:translateY(${(r * 0.3).toFixed(1)}px)}}
.${ring}x{animation:${ring}x ${half}s cubic-bezier(.37,0,.63,1) infinite alternate}.${ring}y{animation:${ring}y ${half}s cubic-bezier(.37,0,.63,1) infinite alternate}\n`;
    const dots = Math.max(4, Math.round(density * Math.cos(angle)));
    for (let i = 0; i < dots; i++) {
      const phase = ((i + (latitude % 36 ? 0.5 : 0)) / dots) * turn;
      // Where the dot rests when animations are off.
      const still = (phase / turn) * Math.PI * 2;
      const x = -r * Math.cos(still);
      const drop = r * 0.3 * Math.sin(still);
      body += `<g class="${ring}x" style="animation-delay:-${phase.toFixed(2)}s" transform="translate(${x.toFixed(1)} 0)"><circle class="${ring}y" style="animation-delay:-${(phase + half / 2).toFixed(2)}s" transform="translate(0 ${drop.toFixed(1)})" cy="${y.toFixed(1)}" r="2.7" fill="${c.neon}" opacity="${Math.sin(still) > 0 ? 0.7 : 0.15}"/></g>`;
    }
  }
  const orbit = (rx, ry, tilt, seconds, reverse) =>
    `<g transform="rotate(${tilt})"><ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${c.neon}" stroke-opacity=".16"/><ellipse class="orbit" rx="${rx}" ry="${ry}" fill="none" stroke="${c.neon}" stroke-width="2.5" stroke-linecap="round" pathLength="100" stroke-dasharray="9 91" style="animation-duration:${seconds}s${reverse ? ";animation-direction:reverse" : ""}"/></g>`;
  rules += `@keyframes orbit{to{stroke-dashoffset:-100}}.orbit{animation:orbit 4s linear infinite}\n`;
  return `<g transform="translate(${cx} ${cy})"><circle r="${radius}" fill="url(#g)"/><g transform="rotate(-16)">${body}</g>${orbit(radius * 1.16, radius * 0.34, -24, 5)}${orbit(radius * 1.1, radius * 0.5, 38, 7, true)}</g>`;
}

/** Streaks of light flying outwards. `clear` says which directions to leave empty for the text. */
function streaks(cx, cy, from, to, amount, clear) {
  rules += `@keyframes fly{0%{transform:translateX(${from}px) scaleX(.1);opacity:0}20%{opacity:1}80%{opacity:.9}100%{transform:translateX(${to}px) scaleX(1);opacity:0}}.fly{opacity:0;animation:fly 2s cubic-bezier(.5,0,.9,.6) infinite}\n`;
  let body = "";
  for (let i = 0; i < amount; i++) {
    const angle = (i / amount) * 360 + random() * 6;
    if (clear(angle)) continue;
    body += `<g transform="rotate(${angle.toFixed(1)})"><rect class="fly" width="${(70 + random() * 130).toFixed(0)}" height="${(1.4 + random() * 1.8).toFixed(1)}" fill="url(#s)" style="animation-duration:${(1.3 + random() * 1.8).toFixed(2)}s;animation-delay:-${(random() * 3).toFixed(2)}s"/></g>`;
  }
  return `<g transform="translate(${cx} ${cy})">${body}</g>`;
}

/* Headline */

// Widths in Geist semibold at size 1, with -0.045 letter spacing.
const phrases = [
  { before: "builds ", text: "backends", after: ",", start: 2.84, width: 4.3, end: 7.32 },
  { before: "", text: "web platforms", after: " and", start: 0, width: 6.32, end: 8.17 },
  { before: "", text: "smart contracts", after: ".", start: 0, width: 6.99, end: 7.17 },
];
const nameWidth = 7.02;

function headline(x, y, size) {
  const spacing = `font-size="${size}" font-weight="600" letter-spacing="${-size * 0.045}"`;
  const name = (extra = "", fill = c.neon) =>
    `<text x="${x}" y="${y}" ${spacing} style="fill:${fill}" ${extra}>Jibril Raji Qasim</text>`;
  let body = name();

  // A strip of light crosses the name once in every scene.
  const shine = animate(
    [0, 1, 2].flatMap((i) => [
      [i * SCENE + 2, `transform:translateX(${-size * 2}px)`, glide],
      [i * SCENE + 3.2, `transform:translateX(${nameWidth * size + size * 2.2}px)`],
      ...(i < 2 ? [[i * SCENE + 3.21, `transform:translateX(${-size * 2}px)`]] : []),
    ]),
  );
  body += `<clipPath id="n">${name()}</clipPath><g clip-path="url(#n)"><rect class="${shine}" x="${x - size * 2}" y="${y - size}" width="${size * 1.3}" height="${size * 1.4}" fill="url(#w)"/></g>`;

  // When a new scene starts, bands of the name slip sideways for a third of a second.
  const bands = [
    [-0.8, 0.24, 0.16],
    [-0.5, 0.22, -0.22],
    [-0.24, 0.44, 0.1],
  ];
  bands.forEach(([top, height, shift], n) => {
    const slip = animate(
      [0, 1, 2].flatMap((i) => {
        const at = i * SCENE + 0.02;
        const move = (amount) => `opacity:1;transform:translateX(${(shift * amount * size).toFixed(1)}px)`;
        const off = "opacity:0;transform:none";
        return [
          [at, off, "step-end"],
          [at + 0.03 + n * 0.02, move(1), "step-end"],
          [at + 0.12, move(-0.7), "step-end"],
          [at + 0.2, move(0.5), "step-end"],
          [at + 0.3, off, "step-end"],
        ];
      }),
    );
    body += `<clipPath id="b${n}"><rect x="${x - size}" y="${y + top * size}" width="${(nameWidth + 2) * size}" height="${height * size}"/></clipPath><g clip-path="url(#b${n})"><g class="${slip}" opacity="0"><rect x="${x - 4}" y="${y - size}" width="${nameWidth * size + 8}" height="${size * 1.4}" fill="${c.bg}"/>${name(`transform="translate(${-size * 0.06} 0)"`, "#b8f5a6")}${name()}</g></g>`;
  });

  phrases.forEach(({ before, text, after, start, width }, i) => {
    const base = y + (i + 1) * size * 1.06;
    const s = i * SCENE;
    body += `<text x="${x}" y="${base}" ${spacing}>${before}${text}${after}</text>`;
    const lit = animate([
      [s, "opacity:0"],
      [s + 0.22, "opacity:1"],
      [s + SCENE - 0.35, "opacity:1"],
      [s + SCENE - 0.05, "opacity:0"],
    ]);
    const sweep = flash(s, 0.5, "none", `translateX(${(width * size).toFixed(0)}px)`, glide);
    body += `<text class="${lit}" x="${x + start * size}" y="${base}" ${spacing} style="fill:${c.neon}"${i < 2 ? ' opacity="0"' : ""}>${text}</text><rect class="${sweep}" x="${x + start * size - size * 0.7}" y="${base - size * 0.82}" width="${size * 0.8}" height="${size * 1.02}" fill="url(#s)" opacity="0"/>`;
  });
  return body;
}

/** The beam from a phrase to the window, and the flash where it lands. */
function beam(i, path, [x, y], scale) {
  const s = i * SCENE;
  const run = animate([
    [s + 0.1, "opacity:1;stroke-dashoffset:30"],
    [s + 0.55, "opacity:1;stroke-dashoffset:-100"],
    [s + 0.56, "opacity:0;stroke-dashoffset:-100"],
    [LOOP - 0.02, "opacity:0;stroke-dashoffset:30"],
  ]);
  const trail = animate([
    [s + 0.2, "opacity:0"],
    [s + 0.5, "opacity:.5"],
    [s + SCENE - 0.5, "opacity:.5"],
    [s + SCENE - 0.1, "opacity:0"],
  ]);
  let body = `<path class="${trail}" d="${path}" fill="none" stroke="${c.neon}" stroke-width="1.2" stroke-dasharray="2 6" opacity="${i === 2 ? 0.5 : 0}"/>`;
  for (const [width, opacity] of [[9, 0.25], [3, 1]])
    body += `<g opacity="${opacity}"><path class="${run}" d="${path}" fill="none" stroke="${c.neon}" stroke-width="${width}" stroke-linecap="round" pathLength="100" stroke-dasharray="28 200" stroke-dashoffset="30" opacity="0"/></g>`;
  const ring = flash(s + 0.5, 0.8, "scale(.1)", "scale(1)");
  body += `<g transform="translate(${x} ${y})"><circle class="${ring}" r="${95 * scale}" fill="none" stroke="${c.neon}" stroke-width="3" opacity="0"/>`;
  const sparks = [70, 105, 130].map((distance) =>
    flash(s + 0.5, 0.65, "scaleX(.2)", `translateX(${distance * scale}px) scaleX(1)`),
  );
  for (let n = 0; n < 14; n++)
    body += `<g transform="rotate(${(n * 360) / 14 + 9})"><rect class="${sparks[n % 3]}" width="${16 * scale}" height="2" rx="1" fill="${n % 2 ? c.text : c.neon}" opacity="0"/></g>`;
  return `${body}</g>`;
}

/* The three panes, drawn in a 410 by 132 space. `s` is when the scene starts. */

function backendPane(s) {
  const nodes = [
    { x: 58, y: 66, name: "client", mark: "MailHive" },
    { x: 192, y: 66, name: "API", mark: "Node.js" },
    { x: 340, y: 36, name: "orders", mark: "PostgreSQL" },
    { x: 340, y: 98, name: "queue", mark: "Redis" },
  ];
  const wires = [[0, 1], [1, 2], [1, 3]];
  let body = wires
    .map(([a, b]) => `<path d="M${nodes[a].x} ${nodes[a].y}L${nodes[b].x} ${nodes[b].y}" stroke="${c.line}" stroke-dasharray="3 5"/>`)
    .join("");

  const trips = [1.6, 2.35, 3.1, 3.7, 4.2, 4.6];
  const packet = (a, b, time, duration, fill) => {
    const there = `transform:translate(${nodes[b].x - nodes[a].x}px,${nodes[b].y - nodes[a].y}px)`;
    const move = animate([
      [time, "opacity:0;transform:none", "step-end"],
      [time + 0.01, "opacity:1;transform:none", glide],
      [time + duration, `opacity:1;${there}`],
      [time + duration + 0.01, `opacity:0;${there}`],
    ]);
    return `<g class="${move}" opacity="0"><circle cx="${nodes[a].x}" cy="${nodes[a].y}" r="9" fill="${fill}" fill-opacity=".25"/><circle cx="${nodes[a].x}" cy="${nodes[a].y}" r="4.5" fill="${fill}"/></g>`;
  };
  trips.forEach((time) => {
    body += packet(0, 1, s + time, 0.4, c.neon);
    body += packet(1, 2, s + time + 0.33, 0.4, c.soft) + packet(1, 3, s + time + 0.38, 0.4, c.soft);
  });

  nodes.forEach(({ x, y, name, mark }, n) => {
    const enter = pop(s + 0.8 + n * 0.12, "scale(.2)");
    const delay = [0, 0.36, 0.7, 0.74][n];
    const beat = animate([
      [s, "transform:none"],
      ...trips.flatMap((time) => [
        [s + time + delay, "transform:none", easeOut],
        [s + time + delay + 0.09, "transform:scale(1.14)", easeOut],
        [s + time + delay + 0.22, "transform:none"],
      ]),
    ]);
    body += `<g class="${enter} mid"><g class="${beat} mid"><rect x="${x - 40}" y="${y - 20}" width="80" height="40" rx="10" fill="${c.raised}" stroke="${c.neon}" stroke-opacity=".5"/>${icon(mark, x - 31, y - 8, 16)}<text class="m" x="${x - 10}" y="${y + 4}" font-size="11">${name}</text></g></g>`;
  });
  const done = pop(s + 4.7, "translateY(14px) scale(.6)");
  return `${body}<g class="${done} mid"><rect x="20" y="98" width="98" height="24" rx="7" fill="${c.neon}"/><text class="m" x="69" y="114" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:${c.onNeon}">201 Created</text></g>`;
}

function webPane(s) {
  const block = (x, y, w, h, fill, time, from, extra = "") =>
    `<rect class="${pop(s + time, from, 0.5)} mid" x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" ${extra}/>`;
  let body = `<rect class="${pop(s + 1, "scale(.6)")} mid" x="20" y="10" width="370" height="112" rx="9" fill="${c.bg}" stroke="${c.line}"/>`;
  body += block(32, 20, 40, 9, c.neon, 1.4, "translateX(-90px)");
  [0, 1, 2].forEach((i) => (body += block(292 + i * 30, 21, 22, 6, c.line, 1.5 + i * 0.1, "translateY(-50px)")));
  body += block(32, 42, 150, 13, c.text, 1.9, "translateX(-160px)");
  body += block(32, 60, 112, 8, c.muted, 2.05, "translateX(-160px)");
  body += block(200, 40, 178, 36, "#17460c", 2.2, "translateX(170px) rotate(12deg)", `stroke="${c.neon}" stroke-opacity=".5"`);
  body += `<path class="${pop(s + 2.6, "translateY(20px)")}" d="M206 72l30-20 20 12 34-20 42 22 16-9 24 15z" fill="${c.neon}" fill-opacity=".7"/>`;
  [0, 1, 2].forEach((i) => (body += block(32 + i * 118, 86, 110, 28, c.raised, 2.7 + i * 0.16, `translateY(70px) rotate(${i * 12 - 12}deg)`, `stroke="${c.border}"`)));
  [0, 1, 2].forEach((i) => (body += block(40 + i * 118, 94, 60, 5, c.muted, 3 + i * 0.16, "scaleX(0)") + block(40 + i * 118, 103, 40, 4, c.line, 3.1 + i * 0.16, "scaleX(0)")));
  // The pointer arrives, clicks the picture, and the page answers.
  const press = flash(s + 4.35, 0.7, "scale(.1)", "scale(1)");
  const pointer = animate([
    [s + 3.3, "opacity:0;transform:translate(90px,60px)", glide],
    [s + 3.5, "opacity:1;transform:translate(70px,46px)", glide],
    [s + 4.25, "opacity:1;transform:none", easeOut],
    [s + 4.35, "opacity:1;transform:translate(1px,1px) scale(.8)", easeOut],
    [s + 4.5, "opacity:1;transform:none"],
  ]);
  return `${body}<circle class="${press} mid" cx="288" cy="58" r="58" fill="none" stroke="${c.neon}" stroke-width="3" opacity="0"/><g class="${pointer} mid"><path d="M288 58l5 19 5-7 9-1z" fill="${c.text}" stroke="${c.bg}" stroke-width="1.5"/></g>`;
}

function contractPane(s) {
  const cube = (x, y, a, solid) => {
    const h = a * 0.5;
    const [top, left, right] = solid ? [c.neon, "#22a80a", "#17660a"] : ["#1f4a16", "#122b0d", "#0d1f0a"];
    return `<path d="M${x} ${y - a}l${a} ${h}l${-a} ${h}l${-a} ${-h}z" fill="${top}" stroke="${c.neon}" stroke-opacity=".7"/><path d="M${x - a} ${y - h}l${a} ${h}v${a}l${-a} ${-h}z" fill="${left}" stroke="${c.neon}" stroke-opacity=".7"/><path d="M${x + a} ${y - h}l${-a} ${h}v${a}l${a} ${-h}z" fill="${right}" stroke="${c.neon}" stroke-opacity=".7"/>`;
  };
  const xs = [48, 126, 204, 282, 360];
  let body = "";
  xs.slice(1).forEach((x, i) => {
    const link = animate([
      [s + 1.45 + i * 0.45, "transform:scaleX(0)", easeOut],
      [s + 1.75 + i * 0.45, "transform:none"],
    ]);
    body += `<rect class="${link}" style="transform-box:fill-box;transform-origin:left" x="${xs[i] + 22}" y="76" width="34" height="3" fill="${c.neon}"/>`;
  });
  xs.forEach((x, i) => {
    const drop = pop(s + 1.1 + i * 0.45, "translateY(-90px) rotate(-25deg)", 0.5);
    // Each block jumps as the payment passes over it.
    const hit = s + 3.5 + i * 0.3;
    const hop = animate([
      [hit, "transform:none", easeOut],
      [hit + 0.1, "transform:translateY(5px)", overshoot],
      [hit + 0.35, "transform:none"],
    ]);
    body += `<g class="${drop} mid"><g class="${hop}">${cube(x, 80, 22, i === 4)}</g></g>`;
  });
  const steps = xs.flatMap((x, i) => [
    [s + 3.5 + i * 0.3, `opacity:1;transform:translate(${x - xs[4]}px,0)`, "cubic-bezier(.2,.6,.4,1)"],
    ...(i < 4 ? [[s + 3.65 + i * 0.3, `opacity:1;transform:translate(${x + 39 - xs[4]}px,-24px)`, "cubic-bezier(.6,0,.8,.4)"]] : []),
  ]);
  const coin = animate([[s + 3.3, `opacity:0;transform:translate(${xs[0] - xs[4]}px,-40px)`, easeIn], ...steps]);
  body += `<g class="${coin}"><circle cx="${xs[4]}" cy="46" r="17" fill="${c.neon}" fill-opacity=".2"/><circle cx="${xs[4]}" cy="46" r="11" fill="${c.neon}"/><path d="M${xs[4] - 5} 46l4 4 7-8" fill="none" stroke="${c.onNeon}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const ring = flash(s + 4.75, 0.8, "scale(.1)", "scale(1)");
  const paid = pop(s + 4.8, "translateX(-30px) scale(.6)");
  return `${body}<circle class="${ring} mid" cx="${xs[4]}" cy="46" r="60" fill="none" stroke="${c.neon}" stroke-width="3" opacity="0"/><g class="${paid} mid"><rect x="232" y="14" width="104" height="24" rx="7" fill="${c.neon}"/><text class="m" x="284" y="30" font-size="11.5" font-weight="600" text-anchor="middle" style="fill:${c.onNeon}">worker paid</text></g>`;
}

/* The window */

const W = 410;
const H = 356;

function windowScene({ file, code, pane }, i, { size, numbered }) {
  const s = i * SCENE;
  const leading = 20.5;
  const left = numbered ? 42 : 18;
  let time = s + 0.95;
  const letters = code.flat().reduce((sum, [text]) => sum + text.length, 0);
  const pace = 1.9 / letters;

  const lines = code
    .map((line, row) => {
      const text = line.map(([value]) => value).join("");
      const y = 58 + row * leading;
      const spans = line.map(([value, tone]) => `<tspan${tone ? ` class="${tone}"` : ""}>${esc(value)}</tspan>`).join("");
      const end = Math.ceil(monoWidth(text, size) + 4);
      const finish = time + Math.max(0.06, text.length * pace);
      const slide = animate([
        [time, "transform:none", `steps(${Math.max(2, text.length)})`],
        [finish, `transform:translateX(${end}px)`],
      ]);
      const caret = animate([
        [time, "opacity:0", "step-end"],
        [time + 0.01, "opacity:1", "step-end"],
        [finish, "opacity:0"],
      ]);
      time = finish;
      const number = numbered ? `<text class="m muted" x="28" y="${y}" font-size="${size}" text-anchor="end" opacity=".5">${row + 1}</text>` : "";
      return `${number}<text class="m" xml:space="preserve" x="${left}" y="${y}" font-size="${size}">${spans}</text><g class="${slide}" transform="translate(${W} 0)"><rect x="${left}" y="${y - 15}" width="${W}" height="20.5" fill="${c.card}"/><rect class="${caret}" x="${left}" y="${y - 12}" width="${size * 0.6}" height="16" fill="${c.neon}" opacity="0"/></g>`;
    })
    .join("");

  const land = animate([
    [s + 0.3, "opacity:0;transform:translate(230px,150px) rotate(24deg) scale(.35)", "cubic-bezier(.15,1.25,.35,1)"],
    [s + 1, "opacity:1;transform:none"],
    [s + SCENE - 0.45, "opacity:1;transform:none", easeIn],
    [s + SCENE, "opacity:0;transform:translate(-40px,-330px) rotate(-16deg) scale(.55)"],
  ]);
  const progress = animate([
    [s + 0.9, "transform:scaleX(0)"],
    [s + SCENE - 0.5, "transform:none"],
  ]);
  const scan = flash(s + 2.85, 0.55, "translateY(-190px)", "none", "linear");
  return `<g class="${land} mid"${i < 2 ? ' opacity="0"' : ""}><g clip-path="url(#c)">
<rect width="${W}" height="${H}" fill="${c.card}"/><rect width="${W}" height="32" fill="${c.raised}"/>
<rect class="${progress}" y="30.5" width="${W}" height="2" fill="${c.neon}"/>
${[0, 1, 2].map((n) => `<circle cx="${18 + n * 13}" cy="16" r="3.8" fill="${n ? c.line : c.neon}"/>`).join("")}<text class="m muted" x="${W / 2}" y="20" font-size="12" text-anchor="middle">${file}</text>
${lines}
<rect class="${scan}" y="150" width="${W}" height="70" fill="url(#v)" opacity="0"/>
<g transform="translate(0 222)"><rect width="${W}" height="134" fill="${c.bg}"/><path d="M0 0h${W}" stroke="${c.border}"/>${pane(s)}</g></g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${c.neon}" stroke-opacity=".3"/>
<rect class="orbit" x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${c.neon}" stroke-width="7" stroke-opacity=".25" pathLength="100" stroke-dasharray="14 86" stroke-linecap="round"/>
<rect class="orbit" x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${c.neon}" stroke-width="2.5" pathLength="100" stroke-dasharray="14 86" stroke-linecap="round"/></g>`;
}

const defs = (extra) => `<defs>
<radialGradient id="g"><stop stop-color="${c.neon}" stop-opacity=".22"/><stop offset="1" stop-color="${c.neon}" stop-opacity="0"/></radialGradient>
<linearGradient id="s"><stop stop-color="${c.neon}" stop-opacity="0"/><stop offset="1" stop-color="${c.neon}"/></linearGradient>
<linearGradient id="w"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="v" x2="0" y2="1"><stop stop-color="${c.neon}" stop-opacity="0"/><stop offset=".97" stop-color="${c.neon}" stop-opacity=".3"/><stop offset="1" stop-color="${c.neon}"/></linearGradient>
<clipPath id="c"><rect width="${W}" height="${H}" rx="14"/></clipPath>${extra}</defs>`;

function finish(width, height, body) {
  rules += `@keyframes float{from{transform:translateY(-5px)}to{transform:translateY(5px)}}.float{animation:float 2.6s ease-in-out infinite alternate}
.mid{transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  return svg({ width, height, title, css: rules, body });
}

const frame = (width, height) =>
  `<clipPath id="f"><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="19.5"/></clipPath>`;

export function banner() {
  reset();
  const [width, height] = [1000, 540];
  const [x, y, size] = [44, 178, 51];
  const win = { x: 556, y: 92 };
  const starts = phrases.map(({ end }, i) => [x + end * size + 12, y + (i + 1) * size * 1.06 - size * 0.3]);
  const lands = [[win.x, 215], [win.x, 262], [win.x, 330]];
  const body = `${defs(frame(width, height))}${panel(width, height)}<g clip-path="url(#f)">
${streaks(752, 268, 170, 520, 60, (angle) => angle > 128 && angle < 226)}
${globe(752, 268, 244, 15)}
${headline(x, y, size)}
<text class="muted" x="${x}" y="386" font-size="18.5">Full-stack developer, Web3 developer and</text><text class="muted" x="${x}" y="413" font-size="18.5">technical lead in Nigeria, working remotely.</text>
${starts.map(([sx, sy], i) => beam(i, `M${sx.toFixed(0)} ${sy.toFixed(0)}C${sx + 60} ${sy.toFixed(0)} ${win.x - 60} ${lands[i][1]} ${win.x} ${lands[i][1]}`, lands[i], 1)).join("")}
<g transform="translate(${win.x} ${win.y})"><g class="float">${scenes.map((scene, i) => windowScene(scene, i, { size: 12.5, numbered: true })).join("")}</g></g></g>`;
  return finish(width, height, body);
}

export function bannerMobile() {
  reset();
  const [width, height] = [600, 900];
  const [x, y, size] = [36, 92, 63];
  const scale = 1.29;
  const win = { x: 35.5, y: 418 };
  const starts = phrases.map(({ end }, i) => [x + end * size + 8, y + (i + 1) * size * 1.06 - size * 0.3]);
  const body = `${defs(frame(width, height))}${panel(width, height)}<g clip-path="url(#f)">
${streaks(300, 640, 200, 480, 44, (angle) => angle > 215 && angle < 325)}
${globe(300, 640, 262, 12)}
${headline(x, y, size)}
<text class="muted" x="${x}" y="344" font-size="27">Full-stack developer, Web3 developer</text><text class="muted" x="${x}" y="380" font-size="27">and technical lead in Nigeria.</text>
${starts.map(([sx, sy], i) => beam(i, `M${sx.toFixed(0)} ${sy.toFixed(0)}C${572 + i * 4} ${sy.toFixed(0)} 572 ${sy.toFixed(0)} 556 ${win.y}`, [556, win.y], 1.2)).join("")}
<g transform="translate(${win.x} ${win.y}) scale(${scale})"><g class="float">${scenes.map((scene, i) => windowScene(scene, i, { size: 13.6, numbered: false })).join("")}</g></g></g>`;
  return finish(width, height, body);
}
