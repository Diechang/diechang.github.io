// セット8（六灯）の書き出し。SVGを書き出してから、ChromeでPNGにする。
// p01 は文字も含めて生成した1枚絵（層1）を寸法に合わせるだけ。p02 は生成した写真に文字を組む（層2）。
// 書体は macOS 標準のヒラギノ角ゴ StdN W8。
// 使い方: node src/assets/samples/banners/rokuto/render.mjs [p01|p02]
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const assets = dirname(fileURLToPath(import.meta.url));
const output = resolve(assets, "../../../../../public/samples/banners/rokuto");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const font = "'Hiragino Kaku Gothic StdN'";
const cream = "#FFF1D6", gold = "#FFC64A", red = "#C8201A", ink = "#1C0D06", night = "#0C0503";
const minimum = 44; // 横幅1080pxを300pxに縮めたとき12px相当

function text(x, y, value, size, { fill = cream, anchor = "start", spacing = 0, extra = "" } = {}) {
  if (size < minimum) throw new Error(`${value} が ${size}px。${minimum}px以上にする`);
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="800" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}" ${extra}>${value}</text>`;
}
const vertical = 'style="writing-mode:vertical-rl"';
const price = (x, y, size, anchor) =>
  text(x, y, `1,100<tspan font-size="${Math.round(size * 0.52)}" dx="${Math.round(size * 0.05)}">円</tspan>`, size, { fill: gold, anchor, spacing: -size * 0.03 });

// 店名。灯のともった6つの提灯に1文字ずつ入れる
function lantern(cx, top, w, char, lit) {
  const h = w * 1.12, cap = w * 0.09, left = cx - w / 2;
  const ribs = [0.2, 0.4, 0.6, 0.8].map((t) => `<path d="M${left + w * 0.02} ${top + cap + h * t}Q${cx} ${top + cap + h * t + w * 0.05} ${left + w * 0.98} ${top + cap + h * t}" fill="none" stroke="${ink}" stroke-opacity=".16" stroke-width="${w * 0.018}"/>`);
  return [
    `<ellipse cx="${cx}" cy="${top + cap + h / 2}" rx="${w * 0.95}" ry="${h * 0.9}" fill="url(#glow)"/>`,
    `<rect x="${left}" y="${top + cap}" width="${w}" height="${h}" rx="${w * 0.36}" ry="${h * 0.3}" fill="url(#${lit})"/>`,
    ...ribs,
    `<rect x="${cx - w * 0.29}" y="${top}" width="${w * 0.58}" height="${cap * 1.25}" rx="3" fill="${ink}" stroke="#5A3416" stroke-width="2"/>`,
    `<rect x="${cx - w * 0.29}" y="${top + cap * 0.8 + h}" width="${w * 0.58}" height="${cap * 1.25}" rx="3" fill="${ink}" stroke="#5A3416" stroke-width="2"/>`,
    text(cx, top + cap + h / 2 + w * 0.225, char, Math.round(w * 0.62), { fill: lit === "akari" ? ink : cream, anchor: "middle" }),
  ].join("");
}
const lanterns = (x, top, w, gap, space) =>
  [..."中華そば六灯"].map((char, i) => lantern(x + w / 2 + i * (w + gap) + (i > 3 ? space : 0), top, w, char, i > 3 ? "aka" : "akari"));

// パターン1。文字も絵の一部なので、ここでは寸法と位置だけを合わせる（文言は直せない）
function wholeFeed() {
  return [`<image href="whole-feed.jpg" width="1080" height="1080"/>`];
}
// 「冬限定」がアプリの表示に重なる位置にあるので、全体を56px下げる。空いた分は、文字のない鎖の部分を縦に伸ばして埋める
function wholeStory() {
  const down = 56, chain = 104; // chain は原本941×1672での高さ
  const top = (chain * 1920) / 1672;
  const slice = (y, height, from, size) => `<svg y="${y}" width="1080" height="${height}" viewBox="0 ${from} 941 ${size}" preserveAspectRatio="none"><image href="whole-story.jpg" width="941" height="1672" preserveAspectRatio="none"/></svg>`;
  return [slice(top + down, 1920 - top, chain, 1672 - chain), slice(0, top + down + 0.6, 0, chain)];
}

const defs = `<defs>
<radialGradient id="glow"><stop offset=".35" stop-color="#FF9A2E" stop-opacity=".42"/><stop offset="1" stop-color="#FF9A2E" stop-opacity="0"/></radialGradient>
<radialGradient id="akari" cy=".52" r=".62"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".6" stop-color="#FFDC92"/><stop offset="1" stop-color="#F2A23A"/></radialGradient>
<radialGradient id="aka" cy=".52" r=".62"><stop offset="0" stop-color="#CF2A1A"/><stop offset=".65" stop-color="${red}"/><stop offset="1" stop-color="#8E120E"/></radialGradient>
<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night}" stop-opacity="0"/><stop offset="1" stop-color="${night}"/></linearGradient>
<linearGradient id="head" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${night}" stop-opacity="0"/><stop offset="1" stop-color="${night}"/></linearGradient>
<filter id="appetite" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="1.12"/><feComponentTransfer><feFuncR type="gamma" amplitude="1.1" exponent=".9"/><feFuncG type="gamma" amplitude="1.04" exponent=".93"/><feFuncB type="gamma" amplitude=".94" exponent="1"/></feComponentTransfer></filter>
</defs>`;

function bowlFeed() {
  return [
    defs,
    `<rect width="1080" height="1080" fill="${night}"/>`,
    `<image href="bowl-feed.jpg" x="0" y="-92" width="1080" height="1080" filter="url(#appetite)"/>`,
    `<rect y="820" width="1080" height="170" fill="url(#foot)"/>`,
    `<rect y="989" width="1080" height="91" fill="${night}"/>`,
    `<rect x="796" y="0" width="78" height="214" fill="${red}"/>`,
    text(835, 24, "冬限定", 58, { extra: vertical }),
    text(962, 28, "煮干しそば", 158, { extra: vertical, spacing: -3 }),
    ...lanterns(40, 830, 80, 8, 14),
    price(1040, 924, 112, "end"),
    text(40, 992, "金沢市片町", 46), text(1040, 992, "11:00–14:30", 46, { anchor: "end" }),
    text(40, 1046, "火曜定休", 46), text(1040, 1046, "18:00–21:00", 46, { anchor: "end" }),
  ];
}

// アプリの表示が重なる上250pxと下340pxには文字を置かない
function bowlStory() {
  return [
    defs,
    `<rect width="1080" height="1920" fill="${night}"/>`,
    `<image href="bowl-story.jpg" x="0" y="46" width="1080" height="1919" filter="url(#appetite)"/>`,
    `<rect y="45" width="1080" height="260" fill="url(#head)"/>`,
    ...Array.from({ length: 6 }, (_, i) => `<path d="M${128 + i * 160 + (i > 3 ? 24 : 0)} 0V264" stroke="#5A3416" stroke-width="3"/>`),
    ...lanterns(56, 262, 144, 16, 24),
    text(540, 676, "煮干しそば", 194, { anchor: "middle", spacing: -2 }),
    `<rect x="56" y="726" width="296" height="112" fill="${red}"/>`,
    text(204, 813, "冬限定", 88, { anchor: "middle" }),
    price(1024, 838, 150, "end"),
    text(56, 922, "金沢市片町", 50), text(1024, 922, "11:00–14:30", 50, { anchor: "end" }),
    text(56, 988, "火曜定休", 50), text(1024, 988, "18:00–21:00", 50, { anchor: "end" }),
  ];
}

const banners = [
  ["rokuto-p01-feed-1080x1080", 1080, wholeFeed],
  ["rokuto-p01-story-1080x1920", 1920, wholeStory],
  ["rokuto-p02-feed-1080x1080", 1080, bowlFeed],
  ["rokuto-p02-story-1080x1920", 1920, bowlStory],
].filter(([name]) => !process.argv[2] || name.includes(process.argv[2]));

await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "rokuto-"));
try {
  for (const [name, height, draw] of banners) {
    const svg = join(assets, `${name}.svg`);
    await writeFile(svg, `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${height}" viewBox="0 0 1080 ${height}">\n${draw().join("\n")}\n</svg>\n`);
    execFileSync(chrome, ["--headless", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
      `--user-data-dir=${profile}`, `--window-size=1080,${height}`, `--screenshot=${join(output, `${name}.png`)}`, pathToFileURL(svg).href], { stdio: "ignore", timeout: 60000 });
  }
} finally {
  await rm(profile, { recursive: true, force: true });
}
