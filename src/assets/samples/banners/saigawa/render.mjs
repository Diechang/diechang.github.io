// セット6（犀川運輸）の書き出し。SVGを書き出してから、ChromeでPNGにする。
// p01 は図形だけ（層3）、p02 は生成した写真に文字を組む（層2）。
// 書体は macOS 標準のヒラギノ角ゴ（見出しは StdN W8）。
// 使い方: node src/assets/samples/banners/saigawa/render.mjs [p01|p02]
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const assets = dirname(fileURLToPath(import.meta.url));
const output = resolve(assets, "../../../../../public/samples/banners/saigawa");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const heavy = "'Hiragino Kaku Gothic StdN'";
const sans = "'Hiragino Sans'";
const tel = "'Helvetica Neue', 'Hiragino Sans'"; // ヒラギノの数字は幅が広く、電話番号が1行に収まらない

let minimum; // 横幅300pxに縮めたとき12px相当を下回らない原寸サイズ。版面ごとに決まる

function checked(size, value) {
  if (size < minimum) throw new Error(`${value} が ${size}px。${minimum}px以上にする`);
  return size;
}
function text(x, y, value, size, { font = heavy, weight = 800, fill = ink, anchor = "start", spacing = 0, extra = "" } = {}) {
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${checked(size, value)}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}" ${extra}>${value}</text>`;
}
const span = (value, size, dx = 0) => `<tspan font-size="${checked(size, value)}" dx="${dx}">${value}</tspan>`;
// 給与は必ず幅で書く。片方だけを大きくしない
const salary = (x, y, number, unit, options) =>
  text(x, y, `${span("月給", unit)}${span("26", number, unit * 0.25)}${span("万円", unit, 4)}${span("〜", unit)}${span("32", number)}${span("万円", unit, 4)}`, number, options);
const rect = (x, y, width, height, fill, extra = "") => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" ${extra}/>`;
const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const circle = (cx, cy, r, fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;

const ink = "#17201D", white = "#FFFFFF";
const yellow = "#FFBE0B", green = "#0B5F46", leaf = "#084735", steel = "#C9CFCC", glass = "#CFE3E4", red = "#D7301F", amber = "#F08A00";

// ---- パターン1：4tトラックの荷台を、そのまま募集の看板にする ----

const wheel = (x, y, r) => [circle(x, y, r, ink), circle(x, y, r * 0.56, steel), circle(x, y, r * 0.2, ink),
  ...Array.from({ length: 6 }, (_, i) => circle(x + Math.cos((i * Math.PI) / 3) * r * 0.38, y + Math.sin((i * Math.PI) / 3) * r * 0.38, r * 0.06, ink))].join("");

// 荷台。右端で運転席につながり、左端は画面の外へ続く
function cargo(right, top, bottom, stripe) {
  return [
    rect(-20, top, right + 20, bottom - top, white),
    rect(-20, stripe, right + 20, bottom - stripe, green),
    rect(-20, top, right + 20, 12, steel),
    rect(right - 12, top, 12, bottom - top, steel),
    ...[0.12, 0.5, 0.88].map((t) => rect(right * t - 17, top - 8, 34, 10, amber, 'rx="3"')),
  ];
}
// 運転席（右向き）。x は荷台側の端、scale 1 で幅300・高さ400
function cab(x, ground, scale) {
  return `<g transform="translate(${x} ${ground}) scale(${scale})">${[
    path("M0 -400H196Q226 -400 236 -372L276 -214Q282 -196 282 -176V-62H0Z", green),
    path("M56 -372H186Q204 -372 210 -354L246 -216H56Z", glass),
    path("M120 -372H150L92 -216H62Z", white, 'opacity=".55"'),
    path("M32 -386V-70M222 -216H32M250 -216V-70", "none", `stroke="${leaf}" stroke-width="5"`),
    rect(150, -213, 34, 9, steel, 'rx="4"'),
    path("M232 -340H270V-250H256V-328H232Z", ink),
    rect(246, -160, 40, 34, "#FFF3C4", 'rx="6"'),
    rect(0, -84, 292, 34, ink, 'rx="5"'),
  ].join("")}</g>`;
}
function road(w, h, y) {
  return rect(0, y, w, h - y, ink);
}

// A案：9項目を全部載せる。読む順に上から、働き方 → 給与 → 入りやすさ → 連絡先
function truckAll(w, h) {
  const plain = { font: sans, weight: 700 };
  return [
    rect(0, 0, w, h, yellow),
    road(w, h, 598),
    rect(0, 530, w, 34, ink),
    cab(968, 598, 1.06),
    ...cargo(960, 10, 540, 432),
    wheel(170, 568, 42), wheel(1102, 568, 42),
    text(36, 82, "金沢市内・近郊の4tドライバー募集", 52),
    text(32, 205, "長距離なし", 112, { spacing: -4 }),
    rect(588, 110, 3, 98, steel),
    text(616, 151, "残業", 48, plain),
    text(616, 205, "月20時間以内", 48, { ...plain, spacing: -1 }),
    salary(36, 310, 90, 52, { fill: green }),
    text(734, 310, "年齢不問", 49, plain),
    text(36, 392, `未経験OK${span("中型免許の取得費用は会社負担", 48, 14)}`, 48, { ...plain, spacing: -0.8 }),
    text(36, 496, "見学だけでも歓迎", 48, { ...plain, fill: white }),
    text(926, 496, "TEL 076-000-0000", 52, { ...plain, font: tel, fill: white, anchor: "end" }),
    text(1102, 438, "犀川", 50, { fill: white, anchor: "middle" }),
    text(1102, 492, "運輸", 50, { fill: white, anchor: "middle" }),
  ];
}
// B案：長距離なし・月給・未経験OK の3つに絞る
function truckThree(w, h) {
  return [
    rect(0, 0, w, h, yellow),
    road(w, h, 592),
    rect(0, 510, 900, 34, ink),
    cab(886, 592, 1.02),
    ...cargo(878, 34, 518, 420),
    wheel(170, 558, 48), wheel(1010, 558, 48),
    text(32, 190, `長距離${span("を走らない", 78, 4)}`, 146, { spacing: -3 }),
    text(36, 290, "4tドライバー募集", 80),
    salary(36, 392, 86, 56, { fill: green }),
    text(36, 483, "未経験OK 免許の取得費用は会社負担", 48, { fill: white, spacing: -0.8 }),
    text(1030, 450, "犀川運輸", 48, { fill: white, anchor: "middle" }),
  ];
}
// B案の正方形：同じトラックを真後ろから見る。信号待ちで前にいるトラックの見え方
function truckRear(w, h) {
  const hatch = (x) => `<svg x="${x}" y="948" width="190" height="46" viewBox="0 0 190 46">${rect(0, 0, 190, 46, yellow)}${[-30, 30, 90, 150].map((s) => path(`M${s} 46L${s + 46} 0H${s + 76}L${s + 30} 46Z`, red)).join("")}</svg>`;
  return [
    rect(0, 0, w, h, yellow),
    road(w, h, 1024),
    rect(120, 970, 150, 90, "#050807", 'rx="12"'), rect(810, 970, 150, 90, "#050807", 'rx="12"'),
    rect(30, 24, 1020, 894, steel, 'rx="8"'),
    rect(48, 42, 984, 88, green),
    rect(48, 142, 984, 648, white),
    rect(48, 802, 984, 98, green),
    ...[180, 540, 900].map((x) => rect(x - 24, 14, 48, 12, amber, 'rx="4"')),
    rect(30, 930, 1020, 82, ink, 'rx="8"'),
    ...[[52, red], [112, amber], [976, red], [916, amber]].map(([x, fill]) => rect(x, 944, 52, 54, fill, 'rx="6"')),
    hatch(190), hatch(700),
    text(540, 106, "犀川運輸", 60, { fill: white, anchor: "middle", spacing: 14 }),
    text(70, 354, `長距離${span("を", 176, 8)}`, 222, { spacing: -4 }),
    text(72, 550, "走らない", 196, { spacing: -2 }),
    text(76, 656, "4tドライバー募集", 88),
    salary(76, 764, 100, 66, { fill: green }),
    text(540, 870, "未経験OK 免許の取得費用は会社負担", 54, { fill: white, anchor: "middle" }),
  ];
}

// ---- パターン2：出発前の現場の写真を見せる。色は写真の作業着（紺）と車幅灯（橙）から取る ----

const navy = "#1B2547", lamp = "#FFB72B", paper = "#F3F4F4";
const strong = { font: sans, weight: 800, fill: navy };
const semi = { font: sans, weight: 700, fill: navy };

// A案：点検中の写真の隣に、9項目を求人票のように並べる
function yardAll(w, h) {
  return [
    rect(0, 0, w, h, paper),
    `<svg x="920" y="0" width="280" height="628" viewBox="76 0 685 1536"><image href="photo-all.jpg" width="1024" height="1536"/></svg>`,
    rect(0, 0, 920, 100, navy),
    text(36, 74, "4tドライバー募集", 68, { ...strong, fill: white }),
    text(886, 70, "犀川運輸", 54, { ...strong, fill: white, anchor: "end" }),
    text(32, 212, "長距離なし", 104, { ...strong, spacing: -2 }),
    text(636, 160, "金沢市内と", 48, semi),
    text(636, 216, "近郊の配送", 48, semi),
    rect(36, 238, 850, 3, navy),
    salary(36, 326, 82, 50, strong),
    text(886, 328, "年齢不問", 48, { ...semi, anchor: "end" }),
    rect(36, 350, 850, 3, navy),
    text(36, 416, "未経験OK", 48, semi),
    text(886, 416, "残業 月20時間以内", 48, { ...semi, anchor: "end" }),
    text(36, 486, "中型免許の取得費用は会社負担", 52, semi),
    rect(0, 518, 920, 110, lamp),
    text(36, 591, "見学だけでも歓迎", 48, strong),
    text(886, 591, "TEL 076-000-0000", 49, { ...strong, font: tel, anchor: "end" }),
  ];
}
// B案：長距離がないことを見出しにして、月給・未経験OK と合わせて3つに絞る
function yardThree(w, h) {
  return [
    rect(0, 0, w, h, "#333D5E"),
    `<svg x="712" y="0" width="488" height="540" viewBox="500 452 950 1051"><image href="photo-focus.jpg" width="1536" height="1536"/></svg>`,
    rect(0, 540, w, 88, navy),
    text(32, 160, `長距離${span("のない", 88, 4)}`, 124, { ...strong, fill: white, spacing: -2 }),
    text(36, 266, "トラックの仕事", 92, { ...strong, fill: white }),
    text(36, 372, "4tドライバー募集", 74, { ...strong, fill: lamp }),
    salary(36, 472, 82, 50, { ...strong, fill: white }),
    text(36, 602, "未経験OK 免許の取得費用は会社負担", 48, { ...semi, fill: white }),
    text(1164, 602, "犀川運輸", 54, { ...strong, fill: white, anchor: "end" }),
  ];
}
function yardSquare(w, h) {
  return [
    `<image href="photo-focus.jpg" y="-64" width="1080" height="1080"/>`,
    rect(0, 984, w, 96, navy),
    text(50, 186, `長距離${span("のない", 122, 6)}`, 168, { ...strong, spacing: -3 }),
    text(54, 298, "トラックの仕事", 102, strong),
    text(54, 380, "4tドライバー募集", 68, strong),
    salary(56, 461, 76, 52, strong),
    text(40, 1048, "未経験OK 免許の取得費用は会社負担", 44, { ...semi, fill: white, spacing: -0.5 }),
    text(1040, 1050, "犀川運輸", 50, { ...strong, fill: white, anchor: "end" }),
  ];
}

const banners = [
  ["p01", "all", 1200, 628, truckAll],
  ["p01", "focus", 1200, 628, truckThree],
  ["p01", "focus", 1080, 1080, truckRear],
  ["p02", "all", 1200, 628, yardAll],
  ["p02", "focus", 1200, 628, yardThree],
  ["p02", "focus", 1080, 1080, yardSquare],
].filter(([pattern]) => !process.argv[2] || pattern === process.argv[2]);

await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "saigawa-"));
try {
  for (const [pattern, plan, width, height, draw] of banners) {
    minimum = Math.ceil((12 * width) / 300);
    const base = `saigawa-${pattern}-${plan}-${width}x${height}`;
    const svg = join(assets, `${base}.svg`);
    await writeFile(svg, `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${draw(width, height).join("\n")}\n</svg>\n`);
    execFileSync(chrome, ["--headless", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
      `--user-data-dir=${profile}`, `--window-size=${width},${height}`, `--screenshot=${join(output, `${base}.png`)}`, pathToFileURL(svg).href], { stdio: "ignore", timeout: 60000 });
  }
} finally {
  await rm(profile, { recursive: true, force: true });
}
