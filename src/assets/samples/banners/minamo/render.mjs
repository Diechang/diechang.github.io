// セット2（ミナモ）の書き出し。季節ごとに替わる値は seasons だけに置く。
// crop はパターン2の写真の切り抜き。元画像（1024×1536）での [左, 上, 幅] で、高さは枠の比率から決まる。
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
  { slug: "spring", kanji: "春", name: ["桜の", "グラデーション"], tint: "#a63f5c", crop: [60, 0, 820] },
  { slug: "summer", kanji: "夏", name: ["クリアと", "ミラー"], tint: "#2b6271", crop: [125, 60, 760] },
  { slug: "autumn", kanji: "秋", name: ["くすみカラーと", "マグネット"], tint: "#5d5a34", crop: [150, 120, 755] },
  { slug: "winter", kanji: "冬", name: ["ベロアと", "ビジュー"], tint: "#642a4c", crop: [76, 30, 815] },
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

// パターン1：手元の写真を全面に敷き、左と上の余白に文字を置く
function airy({ slug, kanji, name, tint }) {
  return [
    `<image href="hand-${slug}.jpg" width="1080" height="1080"/>`,
    text(60, 92, "ネイルサロン ミナモ", 46, { weight: 500 }),
    text(1020, 92, "金沢市竪町・完全予約制", 44, { weight: 300, anchor: "end" }),
    text(52, 302, kanji, 180, { weight: 300, fill: tint }),
    text(240, 302, "の新デザイン", 76, { weight: 300 }),
    text(60, 394, name.join(""), 46, { weight: 500, fill: tint }),
    text(60, 536, "ワンカラー", 44),
    price(57, 620, "5,500", 80, 46, { weight: 500 }),
    text(60, 720, "デザイン", 44),
    price(57, 804, "7,700", 80, 46, { weight: 500 }),
    text(60, 904, "所要時間", 44),
    duration(60, 988, 80, 46),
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
