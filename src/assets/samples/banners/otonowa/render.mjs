// セット7（おとのわ音楽教室）の書き出し。SVGを書き出してから、ChromeでPNGにする。
// 挿絵は図形だけで描く（層3）。pianoGarden と pianoChild が絵の原本で、
// 正方形と縦長は同じ絵を「位置」と「倍率」だけ変えて置く。枠ごとに描き直さない。
// 書体は macOS 標準のヒラギノ丸ゴ ProN W4。1ウェイトしかないので、同色の線で太らせる。
// 使い方: node src/assets/samples/banners/otonowa/render.mjs [p01|p02]
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const assets = dirname(fileURLToPath(import.meta.url));
const output = resolve(assets, "../../../../../public/samples/banners/otonowa");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const round = "'Hiragino Maru Gothic ProN'";
const minimum = 44; // 横幅1080pxを300pxに縮めたとき12px相当

function checked(size, value) {
  if (size < minimum) throw new Error(`${value} が ${size}px。${minimum}px以上にする`);
  return size;
}
function text(x, y, value, size, { fill = ink, anchor = "start", spacing = 0, bold = 0.05 } = {}) {
  return `<text x="${x}" y="${y}" font-family="${round}" font-size="${checked(size, value)}" fill="${fill}" stroke="${fill}" stroke-width="${+(size * bold).toFixed(1)}" stroke-linejoin="round" text-anchor="${anchor}" letter-spacing="${spacing}">${value}</text>`;
}
const span = (value, size, dx = 0) => `<tspan font-size="${checked(size, value)}" dx="${dx}">${value}</tspan>`;
const rect = (x, y, width, height, fill, rx = 0) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"${rx ? ` rx="${rx}"` : ""}/>`;
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d, stroke, width) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ellipse = (cx, cy, rx, ry, fill) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const place = (art, x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">\n${art.join("\n")}\n</g>`;

const ink = "#1B2350", white = "#FFFFFF";
const red = "#F0433A", yellow = "#FFC92E", pink = "#FF9DB8", green = "#1B8A5A", leaf = "#23A56B";

// ---- パターン1：ドとレとミの鍵盤から、チューリップが音の高さの順に伸びる ----

const sky = "#86D0F2";

const tulip = (x, base, top, color, dark) => [
  line(`M${x} ${base}V${top + 130}`, green, 15),
  path(`M${x} ${base}C${x - 8} ${base - 70} ${x - 66} ${base - 120} ${x - 52} ${base - 226}C${x - 14} ${base - 170} ${x + 10} ${base - 90} ${x} ${base}Z`, leaf),
  path(`M${x} ${base}C${x + 4} ${base - 50} ${x + 56} ${base - 90} ${x + 48} ${base - 168}C${x + 12} ${base - 130} ${x - 8} ${base - 70} ${x} ${base}Z`, green),
  path(`M${x} ${top + 158}C${x - 84} ${top + 158} ${x - 78} ${top + 60} ${x - 62} ${top + 6}C${x - 30} ${top + 26} ${x} ${top + 60} ${x} ${top + 158}Z`, dark),
  path(`M${x} ${top + 158}C${x + 84} ${top + 158} ${x + 78} ${top + 60} ${x + 62} ${top + 6}C${x + 30} ${top + 26} ${x} ${top + 60} ${x} ${top + 158}Z`, dark),
  path(`M${x} ${top + 158}C${x - 58} ${top + 130} ${x - 50} ${top + 44} ${x} ${top - 6}C${x + 50} ${top + 44} ${x + 58} ${top + 130} ${x} ${top + 158}Z`, color),
].join("");
const sprout = (x, base) => [
  line(`M${x} ${base}V${base - 34}`, green, 9),
  path(`M${x} ${base - 30}C${x - 6} ${base - 62} ${x - 34} ${base - 66} ${x - 42} ${base - 62}C${x - 40} ${base - 38} ${x - 20} ${base - 28} ${x} ${base - 30}Z`, leaf),
  path(`M${x} ${base - 30}C${x + 6} ${base - 62} ${x + 34} ${base - 66} ${x + 42} ${base - 62}C${x + 40} ${base - 38} ${x + 20} ${base - 28} ${x} ${base - 30}Z`, green),
].join("");

// 原点は鍵盤の奥、ドの左端。左右と下は長めに描いてあり、枠に合わせて切れる
const key = 135;
const keys = [-1, 0, 1, 2, 3, 4, 5, 6, 7];
const pianoGarden = [
  rect(-key, -14, key * 9, 16, red), // 鍵盤の奥に張る赤いフェルト
  rect(-key, 0, key * 9, 600, "#B9C6D6"),
  ...keys.map((i) => rect(i * key + 3, 0, key - 6, 594, white, 12)),
  ...[1, 2, 4, 5, 6].map((i) => rect(i * key - 40, 0, 80, 168, ink, 10) + rect(i * key - 28, 0, 56, 146, "#35407A", 8)),
  ...[3.5, 4.5, 5.5, 6.5].map((i) => sprout(key * i, 222)),
  tulip(key * 2.5, 212, -346, pink, "#F46F95"),
  tulip(key * 1.5, 212, -250, yellow, "#F7A81B"),
  tulip(key * 0.5, 212, -154, red, "#C92A2A"),
  ...["ド", "レ", "ミ"].map((note, i) => text(key * (i + 0.5), 276, note, 50, { anchor: "middle" })),
];

function gardenSquare(w, h) {
  return [
    rect(0, 0, w, h, sky),
    place(pianoGarden, 26, 770, 1),
    text(40, 78, "おとのわ音楽教室", 48),
    text(34, 210, "この春ドレミから", 126),
    text(34, 348, "はじめるピアノ", 126),
    text(494, 456, "春の体験レッスン受付中", 49),
    text(490, 582, `無料${span("45", 112, 22)}${span("分", 72, 4)}`, 112, { bold: 0.036 }),
    text(494, 660, "年中〜小学6年生", 60),
    text(494, 728, "金沢市泉 土日も実施", 50),
  ];
}
function gardenStory(w, h) {
  return [
    rect(0, 0, w, h, sky),
    place(pianoGarden, 34, 1350, 1.06),
    text(44, 318, "おとのわ音楽教室", 54),
    text(36, 520, "この春", 178),
    text(36, 712, "ドレミから", 178),
    text(36, 872, "はじめるピアノ", 144),
    text(506, 992, "春の体験レッスン受付中", 49),
    text(502, 1128, `無料${span("45", 118, 22)}${span("分", 76, 4)}`, 118, { bold: 0.036 }),
    text(506, 1214, "年中〜小学6年生", 64),
    text(506, 1290, "金沢市泉 土日も実施", 52),
  ];
}

// ---- パターン2：椅子に座ると足が床に届かない子の、後ろ姿 ----

const skin = "#F9C9A3", hair = "#3A2233", panel = "#FFA9BF", knee = "#F5819F", lid = "#C93F68", floor = "#FFF0C9";

const shirt = "M-104 214C-118 120 -112 20 -84 -20C-50 -52 50 -52 84 -20C112 20 118 120 104 214Z";

// 原点は鍵盤の奥、子どもの体の中心。ピアノは左右に長く描いてあり、枠に合わせて切れる
const wide = 1400;
const pianoChild = [
  // ピアノ。上の天板は縦長の枠でだけ全体が見える
  rect(-wide, -1300, wide * 2, 400, floor),
  rect(-wide, -900, wide * 2, 28, lid),
  rect(-wide, -26, wide * 2, 28, lid),
  rect(-wide, 0, wide * 2, 84, "#B9C6D6"),
  ...Array.from({ length: 46 }, (_, i) => rect(-wide + i * 61 + 2, 0, 57, 80, white, 6)),
  ...Array.from({ length: 46 }, (_, i) => ([0, 1, 3, 4, 5].includes(i % 7) ? rect(-wide + (i + 1) * 61 - 19, 0, 38, 48, ink, 5) : "")),
  rect(-wide, 84, wide * 2, 44, lid),
  rect(-wide, 128, wide * 2, 232, knee),
  rect(-wide, 352, wide * 2, 200, floor),
  rect(-wide, 344, wide * 2, 14, lid),
  // 椅子の影と、浮いている足
  ellipse(0, 474, 190, 17, "#EBCF94"),
  line("M-46 250L-52 356", skin, 46), line("M46 250L64 350", skin, 46),
  line("M-51 334L-53 372", white, 50), line("M60 328L66 366", white, 50),
  line("M-54 384L-66 392", red, 54), line("M68 378L84 382", red, 54),
  // 椅子
  line("M-132 250L-150 470M132 250L150 470", ink, 24),
  rect(-168, 206, 336, 56, ink, 22),
  // 体
  `<clipPath id="shirt"><path d="${shirt}"/></clipPath>`,
  path(shirt, yellow),
  `<g clip-path="url(#shirt)">${[18, 72, 126, 180].map((y) => line(`M-130 ${y}Q0 ${y + 14} 130 ${y}`, white, 17)).join("")}</g>`,
  ...[-1, 1].map((side) => `<g transform="scale(${side} 1)">${[
    line("M180 46L181 64M194 44L196 69M208 42L211 66M219 38L223 56", skin, 12), // 鍵盤に置いた指
    ellipse(198, 37, 25, 17, skin), line("M166 58L190 42", skin, 24),
    line("M78 8Q120 50 128 84L160 62", yellow, 42),
  ].join("")}</g>`),
  rect(-25, -84, 50, 58, "#EDB48A", 18),
  line("M-36 -34Q0 -14 36 -34", "#F7A81B", 12),
  // 頭。少し傾けて、手もとを見ている後ろ姿にする
  `<g transform="rotate(-5 0 -80)">${[
    ellipse(-95, -142, 18, 24, skin), ellipse(95, -142, 18, 24, skin),
    path("M-96 -168C-96 -242 -52 -282 0 -282C52 -282 96 -242 96 -168C96 -124 84 -96 64 -80C40 -66 -40 -66 -64 -80C-84 -96 -96 -124 -96 -168Z", hair),
    line("M6 -280Q14 -306 34 -304M-2 -280Q-8 -302 -24 -304", hair, 9),
    line("M-4 -232Q-60 -222 -68 -160M8 -232Q62 -220 70 -164M2 -226Q-18 -180 -14 -132", "#5C3A50", 6),
  ].join("")}</g>`,
];

function childSquare(w, h) {
  return [
    rect(0, 0, w, h, panel),
    place(pianoChild, 800, 676, 0.76),
    text(34, 174, "足が届かなくても", 126),
    text(34, 316, "始められるピアノ", 126),
    text(40, 416, "春の体験レッスン受付中", 49),
    text(36, 540, `無料${span("45", 112, 22)}${span("分", 72, 4)}`, 112, { bold: 0.036 }),
    text(40, 620, "年中〜小学6年生", 60),
    text(40, 874, "金沢市泉 土日も実施", 52),
    text(40, 1032, "おとのわ音楽教室", 60),
  ];
}
function childStory(w, h) {
  return [
    rect(0, 0, w, h, panel),
    place(pianoChild, 740, 1240, 1.28),
    text(44, 318, "おとのわ音楽教室", 54),
    text(34, 486, "足が届かなくても", 126),
    text(34, 636, "始められるピアノ", 126),
    text(40, 780, "春の体験レッスン受付中", 52),
    text(34, 948, "無料", 150, { bold: 0.036 }),
    text(34, 1094, `45${span("分", 92, 4)}`, 150, { bold: 0.036 }),
    text(40, 1182, "年中〜小学6年生", 54),
    text(40, 1492, "金沢市泉", 60),
    text(40, 1568, "土日も実施", 60),
  ];
}

const banners = [
  ["p01", "instagram", 1080, 1080, gardenSquare],
  ["p01", "story", 1080, 1920, gardenStory],
  ["p02", "instagram", 1080, 1080, childSquare],
  ["p02", "story", 1080, 1920, childStory],
].filter(([pattern]) => !process.argv[2] || pattern === process.argv[2]);

// 挿絵だけのSVG。看板やチラシなど、別の枠で使い回すとき用
for (const [name, art, x, y, width, height] of [["art-p01-garden", pianoGarden, -key, -360, key * 9, 950], ["art-p02-child", pianoChild, -700, -930, 1400, 1480]]) {
  await writeFile(join(assets, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${width} ${height}">\n${art.filter(Boolean).join("\n")}\n</svg>\n`);
}

await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "otonowa-"));
try {
  for (const [pattern, use, width, height, draw] of banners) {
    const base = `otonowa-${pattern}-${use}-${width}x${height}`;
    const svg = join(assets, `${base}.svg`);
    await writeFile(svg, `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${draw(width, height).join("\n")}\n</svg>\n`);
    execFileSync(chrome, ["--headless", "--hide-scrollbars", "--force-device-scale-factor=1",
      `--user-data-dir=${profile}`, `--window-size=${width},${height}`, `--screenshot=${join(output, `${base}.png`)}`, pathToFileURL(svg).href], { stdio: "ignore", timeout: 60000 });
  }
} finally {
  await rm(profile, { recursive: true, force: true });
}
