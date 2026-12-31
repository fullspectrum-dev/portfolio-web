// Draws one system diagram for each card in the Standards section.
// Every box comes from the project facts in content/site.ts. Run: node scripts/make-standards.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/images/standards/", import.meta.url);

// The colours from app/globals.css. Each diagram is drawn once for light and once for dark.
const THEMES = {
  "": { paper: "#e4e1d9", panel: "#efede7", ink: "#0d0d0b", muted: "#6e6c64", soft: "#b4b1a8" },
  "-dark": { paper: "#161613", panel: "#24231f", ink: "#efede7", muted: "#8f8c83", soft: "#3a3934" },
};
let PAPER, PANEL, INK, MUTED, SOFT;
const ORANGE = "#ff4f1f";

const WIDTH = 440;
const HEIGHT = 250;

const text = (x, y, words, { size = 13, fill = INK, weight = 400 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="middle">${words}</text>`;

// A service box: a name, and a smaller second line. kind: plain, dark (the key part) or hot (orange).
const node = (x, y, w, h, name, note = "", kind = "plain") => {
  const fill = { plain: PANEL, dark: INK, hot: ORANGE }[kind];
  // Text on orange is always the dark ink.
  const ink = kind === "dark" ? PANEL : kind === "hot" ? "#0d0d0b" : INK;
  const soft = { plain: MUTED, dark: SOFT, hot: "#0d0d0b" }[kind];
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${kind === "hot" ? ORANGE : INK}" stroke-width="1.25"/>` +
    text(cx, note ? cy - 3 : cy + 5, name, { fill: ink, weight: 600, size: 14 }) +
    (note ? text(cx, cy + 14, note, { fill: soft, size: 11 }) : "")
  );
};

// A line through the points, with an arrow head at the end.
const arrow = (points, { hot = false, dashed = false } = {}) => {
  const color = hot ? ORANGE : INK;
  const [x1, y1] = points.at(-2);
  const [x2, y2] = points.at(-1);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const wing = (turn) => `${(x2 - 7 * Math.cos(angle + turn)).toFixed(1)} ${(y2 - 7 * Math.sin(angle + turn)).toFixed(1)}`;
  return (
    `<path d="M${points.map((p) => p.join(" ")).join("L")}" fill="none" stroke="${color}" stroke-width="1.5"${dashed ? ' stroke-dasharray="4 4"' : ""}/>` +
    `<path d="M${x2} ${y2}L${wing(0.45)}L${wing(-0.45)}Z" fill="${color}"/>`
  );
};

const tag = (x, y, words, fill = MUTED) => text(x, y, words, { size: 11, fill });

const pictures = () => ({
  // PrepCode: one Razorpay message is counted only one time.
  payments: [
    node(20, 36, 110, 52, "Razorpay", "webhook"),
    node(165, 36, 120, 52, "Signature", "verified", "dark"),
    node(320, 36, 100, 52, "New event?", "idempotent"),
    arrow([[130, 62], [163, 62]]),
    arrow([[285, 62], [318, 62]]),
    node(165, 158, 120, 52, "Ignored", "no second count"),
    node(320, 158, 100, 52, "Paid plan", "counted once", "hot"),
    arrow([[370, 88], [370, 156]], { hot: true }),
    arrow([[345, 88], [345, 122], [225, 122], [225, 156]], { dashed: true }),
    tag(392, 126, "yes"),
    tag(286, 115, "repeat"),
  ],
  // PrepCode: unknown code runs inside its own container.
  safety: [
    `<rect x="132" y="24" width="180" height="202" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="6 5"/>`,
    tag(222, 45, "DOCKER CONTAINER", INK),
    node(150, 60, 144, 52, "Code runner", "Python, Java, C", "dark"),
    node(150, 122, 144, 40, "Hidden tests"),
    node(150, 172, 68, 40, "Time", "limit", "hot"),
    node(226, 172, 68, 40, "Memory", "limit", "hot"),
    node(12, 60, 96, 52, "User code", "unknown"),
    node(336, 60, 92, 52, "Result", "pass / fail"),
    arrow([[108, 86], [148, 86]]),
    arrow([[294, 86], [334, 86]]),
  ],
  // Femxo: the admin panel and the API read the same permission matrix.
  access: [
    node(20, 28, 120, 52, "Admin panel", "Next.js"),
    node(300, 28, 120, 52, "API", "Express + JWT"),
    node(130, 118, 180, 56, "Permission matrix", "one shared source", "dark"),
    arrow([[80, 80], [80, 146], [128, 146]]),
    arrow([[360, 80], [360, 146], [312, 146]]),
    node(130, 196, 84, 36, "Territory", "", "hot"),
    node(226, 196, 84, 36, "Audit log"),
    arrow([[172, 174], [172, 194]]),
    arrow([[268, 174], [268, 194]]),
  ],
  // Femxo: outbox, BullMQ workers and a dead-letter queue.
  "failed-jobs": [
    node(20, 36, 108, 52, "Outbox", "new jobs"),
    node(166, 36, 108, 52, "BullMQ", "queue", "dark"),
    node(312, 36, 108, 52, "Worker", "runs the job"),
    arrow([[128, 62], [164, 62]]),
    arrow([[274, 62], [310, 62]]),
    node(276, 160, 144, 52, "Dead-letter queue", "failed jobs", "hot"),
    node(56, 160, 144, 52, "Admin", "can see it"),
    arrow([[366, 88], [366, 158]], { hot: true }),
    arrow([[274, 186], [202, 186]]),
    tag(388, 128, "fails", INK),
  ],
  // DriftGuard: cache first, then the model, and count the cost.
  "ai-cost": [
    node(14, 92, 104, 52, "PR review", "GitHub App"),
    node(158, 92, 104, 52, "Cache", "asked before?", "dark"),
    node(312, 32, 112, 52, "Saved answer", "no new call"),
    node(312, 156, 112, 52, "LLM API", "new call", "hot"),
    arrow([[118, 118], [156, 118]]),
    arrow([[210, 92], [210, 58], [310, 58]]),
    arrow([[210, 144], [210, 182], [310, 182]], { hot: true }),
    tag(240, 50, "hit"),
    tag(240, 198, "miss"),
    node(312, 100, 112, 40, "Cost tracker"),
    arrow([[368, 156], [368, 142]]),
  ],
  // PrepCode: CI, Docker Compose and a backup every night.
  backups: [
    node(16, 34, 108, 52, "GitHub", "Actions CI"),
    `<rect x="160" y="20" width="264" height="96" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="6 5"/>`,
    tag(292, 37, "DOCKER COMPOSE", INK),
    node(176, 48, 104, 52, "App", "PrepCode", "dark"),
    node(304, 48, 104, 52, "Database", "Prisma"),
    arrow([[124, 60], [158, 60]]),
    arrow([[280, 74], [302, 74]]),
    node(296, 166, 120, 52, "Backup", "every night", "hot"),
    arrow([[356, 100], [356, 164]], { hot: true }),
    ...[0, 1, 2].map((i) => `<rect x="${196 - i * 44}" y="174" width="36" height="36" fill="${PANEL}" stroke="${INK}" stroke-width="1.25"/>`),
    arrow([[296, 192], [234, 192]], { dashed: true }),
    tag(170, 232, "older copies"),
  ],
});

// The dot grid behind every diagram.
const grid = () => `<pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="0.8" fill="${INK}" fill-opacity="0.35"/></pattern>`;

mkdirSync(OUT, { recursive: true });
for (const [suffix, theme] of Object.entries(THEMES)) {
  ({ paper: PAPER, panel: PANEL, ink: INK, muted: MUTED, soft: SOFT } = theme);
  for (const [name, parts] of Object.entries(pictures())) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="ui-monospace, Consolas, Menlo, monospace">${grid()}<rect width="${WIDTH}" height="${HEIGHT}" fill="${PAPER}"/><rect width="${WIDTH}" height="${HEIGHT}" fill="url(#grid)"/>${parts.join("")}</svg>\n`;
    writeFileSync(new URL(`${name}${suffix}.svg`, OUT), svg);
    console.log(`${name}${suffix}.svg`);
  }
}
