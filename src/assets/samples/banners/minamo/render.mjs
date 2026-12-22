// セット2（ミナモ）の書き出し。季節ごとに替わる値は seasons だけに置く。
// frame と crop は、パターン1（元画像 1254×1254）とパターン2（同 1024×1536）の写真の切り抜き。
// どちらも [左, 上, 幅] で、高さは枠の比率から決まる。
// SVGを書き出してから、ChromeでPNGにする（縦組みと約物の詰めを使うため sharp では描かない）。
// 使い方: node src/assets/samples/banners/minamo/render.mjs
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const assets = dirname(fileURLToPath(import.meta.url));
const output = resolve(assets, "../../../../../public/samples/banners/minamo");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const minimum = 44; // 横幅300pxに縮めたとき12px相当を下回らない原寸サイズ

const seasons = [
  { slug: "spring", kanji: "春", name: ["桜の", "グラデーション"], tint: "#a63f5c", frame: [40, 94, 1160], crop: [20, 0, 835] },
  { slug: "summer", kanji: "夏", name: ["クリアと", "ミラー"], tint: "#465a92", frame: [0, 0, 1254], crop: [14, 0, 839] },
  { slug: "autumn", kanji: "秋", name: ["くすみカラーと", "マグネット"], tint: "#5d5a34", frame: [0, 0, 1254], crop: [20, 0, 839] },
  { slug: "winter", kanji: "冬", name: ["ベロアと", "ビジュー"], tint: "#741a2f", frame: [0, 0, 1254], crop: [40, 0, 830] },
];

const ink = "#3a302c";
const sans = "'Hiragino Sans', sans-serif";
const serif = "'Hiragino Mincho ProN', serif";

function text(x, y, value, size, { font = sans, weight = 400, fill = ink, anchor = "start", extra = "" } = {}) {
  if (size < minimum) throw new Error(`${value} が ${size}px。${minimum}px以上にする`);
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${extra}>${value}</text>`;
}
function price(x, y, yen, size, unit, options) {
  if (unit < minimum) throw new Error(`円〜 が ${unit}px。${minimum}px以上にする`);
  return text(x, y, `${yen}<tspan font-size="${unit}" dx="4">円〜</tspan>`, size, options);
}

function duration(x, y, size, unit) {
  if (unit < minimum) throw new Error(`約・分 が ${unit}px。${minimum}px以上にする`);
  return text(x, y, `約<tspan font-size="${size}" font-weight="500" dx="4">90</tspan><tspan dx="4">分</tspan>`, unit);
}

// パターン1：膝の上の両手を全面に敷き、上半分に文字を置く。
// 右端には服が入るので、料金の段は左から約8割までに収める
function airy({ slug, kanji, name, tint, frame }) {
  return [
    `<svg width="1080" height="1080" viewBox="${frame.join(" ")} ${frame[2]}"><image href="hand-${slug}.jpg" width="1254" height="1254"/></svg>`,
    text(60, 88, "ネイルサロン ミナモ", 46, { weight: 500 }),
    text(1020, 88, "金沢市竪町・完全予約制", 44, { weight: 300, anchor: "end" }),
    text(52, 286, kanji, 172, { weight: 300, fill: tint }),
    text(232, 286, "の新デザイン", 76, { weight: 300 }),
    text(60, 368, name.join(""), 46, { weight: 500, fill: tint }),
    text(60, 456, "ワンカラー", 44),
    price(58, 524, "5,500", 58, 44, { weight: 500 }),
    text(356, 456, "デザイン", 44),
    price(354, 524, "7,700", 58, 44, { weight: 500 }),
    text(652, 456, "所要時間", 44),
    duration(652, 524, 58, 44),
  ];
}

// パターン2：爪に寄った写真と無地の面を並べる。店名は写真の下側に空いた台の上に置く
function closeup({ slug, kanji, name, crop }) {
  const mincho = { font: serif, weight: 600 };
  return [
    `<rect width="1080" height="1080" fill="#d9ccc2"/>`,
    `<svg width="590" height="1080" viewBox="${crop.join(" ")} ${(crop[2] * 1080) / 590}"><image href="macro-${slug}.jpg" width="1024" height="1536"/></svg>`,
    text(48, 1000, "ネイルサロン ミナモ", 46, { weight: 600 }),
    text(48, 1052, "金沢市竪町・完全予約制", 44),
    text(622, 312, kanji, 280, { font: serif, weight: 300 }),
    text(986, 64, "の新デザイン", 46, { ...mincho, extra: 'style="writing-mode:vertical-rl"' }),
    text(634, 424, name[0], 56, mincho),
    text(634, 496, name[1], 56, mincho),
    `<path d="M638 546H1032" stroke="${ink}" stroke-width="2"/>`,
    text(634, 622, "ワンカラー", 44),
    price(631, 704, "5,500", 78, 46, { weight: 500 }),
    text(634, 796, "デザイン", 44),
    price(631, 878, "7,700", 78, 46, { weight: 500 }),
    text(634, 970, "所要時間", 44),
    duration(634, 1052, 78, 46),
  ];
}

await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "minamo-"));
try {
  for (const season of seasons) {
    for (const [pattern, draw] of [["p01", airy], ["p02", closeup]]) {
      const base = `minamo-${pattern}-${season.slug}-1080x1080`;
      const svg = join(assets, `${base}.svg`);
      await writeFile(svg, `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">\n${draw(season).join("\n")}\n</svg>\n`);
      execFileSync(chrome, ["--headless", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
        `--user-data-dir=${profile}`, "--window-size=1080,1080", `--screenshot=${join(output, `${base}.png`)}`, pathToFileURL(svg).href], { stdio: "ignore", timeout: 60000 });
    }
  }
} finally {
  await rm(profile, { recursive: true, force: true });
}
