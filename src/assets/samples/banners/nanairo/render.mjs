// セット3（ナナイロ）の書き出し。1サイズごとに版面を組み、SVGを書き出してから、ChromeでPNGにする。
// 欧文は同梱の Jost.ttf、和文はインストール済みの Noto Sans JP を使う。
// sharp で描くと両方とも代替書体になり、ブランドガイドに反するので使わない。
// 使い方: node src/assets/samples/banners/nanairo/render.mjs
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const assets = dirname(fileURLToPath(import.meta.url));
const output = resolve(assets, "../../../../../public/samples/banners/nanairo");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ink = "#2E2E30", sand = "#D9C9B6", white = "#FFFFFF";
const logoPaths = (await readFile(join(assets, "logo.svg"), "utf8")).replace(/^[^>]*>|<\/svg>\s*$/g, "");

let minimum; // 横幅300pxに縮めたとき12px相当を下回らない原寸サイズ。版面ごとに決まる

function checked(size, value) {
  if (size < minimum) throw new Error(`${value} が ${size}px。${minimum}px以上にする`);
  return size;
}
// 欧文・数字は Jost、和文は Noto Sans JP が受け持つ
function text(x, y, value, size, { weight = 500, fill = ink, anchor = "start", spacing = 0 } = {}) {
  return `<text x="${x}" y="${y}" font-family="Jost, 'Noto Sans JP'" font-size="${checked(size, value)}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}">${value}</text>`;
}
function span(value, size, dx = 0, extra = "") {
  return `<tspan dx="${dx}" font-size="${checked(size, value)}" ${extra}>${value}</tspan>`;
}
const rect = (x, y, width, height, fill) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;
const logo = (x, y, height) => `<svg x="${x}" y="${y}" width="${(height * 218) / 40}" height="${height}" viewBox="0 0 218 40">${logoPaths}</svg>`;
const line = (d, stroke, width, extra = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;

// 毛束。髪を扱う店だと示す。料金の高さ（waist）で束ねて細くし、文字に重ねない
function hair(x, y, width, height, waist, count = 16) {
  const strands = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const top = 20 + t * 330, middle = 150 + t * 110, bottom = 5 + t * 350;
    return `M${top} -5C${top} ${waist * 0.45} ${middle} ${waist * 0.6} ${middle} ${waist}S${bottom} ${waist + (600 - waist) * 0.55} ${bottom} 605`;
  }).join("");
  return `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="0 0 300 600" preserveAspectRatio="none">${line(strands, sand, 2.5, 'vector-effect="non-scaling-stroke"')}</svg>`;
}
// Instagram用の最下段。グリフは支給データのまま、予約案内・アカウントの順に並べる
function reserve(w, h) {
  return [
    rect(0, h - 112, w, 112, ink),
    `<image x="60" y="${h - 83}" width="54" height="54" href="Instagram_Glyph_White.svg"/>`,
    text(142, h - 38, "ご予約はこちら", 50, { fill: white }),
    text(w - 60, h - 40, "@nanairo_kanazawa_w", 46, { weight: 400, fill: white, anchor: "end" }),
  ];
}
const store = (w, y) => [
  text(60, y, "ナナイロ 金沢駅西店", 46),
  text(w - 60, y, "金沢市広岡", 46, { weight: 400, anchor: "end" }),
];

// パターン1：新しい料金をいちばん大きく置く
function priceWide(w, h) {
  return [
    rect(0, 0, w, h, ink),
    hair(880, 110, 320, 408, 290),
    rect(0, 0, w, 110, sand),
    logo(56, 29, 52),
    text(w - 56, 75, "平日限定クーポン", 54, { weight: 700, anchor: "end" }),
    text(56, 186, "カット＋トリートメント", 52, { fill: white }),
    text(54, 372, `4,950${span("円", 68, 10, 'letter-spacing="0"')}`, 214, { fill: white, spacing: -5 }),
    text(720, 296, "通常", 48, { weight: 400, fill: sand }),
    text(720, 366, `<tspan text-decoration="line-through">6,600円</tspan>`, 60, { weight: 400, fill: sand }),
    text(56, 474, "月〜木 10:00–15:00 ご来店の方", 52, { fill: sand }),
    rect(0, 518, w, 110, sand),
    text(56, 591, "ナナイロ 金沢駅西店", 48),
    text(w - 56, 591, "金沢市広岡", 48, { weight: 400, anchor: "end" }),
  ];
}
function priceTall(w, h) {
  const tall = h > w;
  const y = tall ? { menu: 370, regular: 540, price: 806, rule: 890, day: 976, time: 1052 }
    : { menu: 262, regular: 384, price: 630, rule: 686, day: 762, time: 832 };
  return [
    rect(0, 0, w, h, ink),
    hair(780, 148, 300, h - 148 - 204, 330),
    rect(0, 0, w, 148, sand),
    logo(60, 40, 64),
    text(w - 60, 94, "平日限定クーポン", 56, { weight: 700, anchor: "end" }),
    text(60, y.menu, "カット＋トリートメント", 64, { fill: white }),
    text(60, y.regular, `通常 <tspan text-decoration="line-through">6,600円</tspan>`, 64, { weight: 400, fill: sand }),
    text(52, y.price, `4,950${span("円", 88, 12, 'letter-spacing="0"')}`, 272, { fill: white, spacing: -7 }),
    text(60, y.day, "月〜木", 60, { fill: sand }),
    text(60, y.time, "10:00–15:00 ご来店の方", 60, { fill: sand }),
    rect(0, h - 204, w, 92, sand),
    ...store(w, h - 141),
    ...reserve(w, h),
  ];
}

// パターン2：1枚の券に見せる。半券に割引率、本券に料金と利用条件を載せる
function ticket(x, y, width, height, cut, vertical) {
  const r = 20;
  const seam = vertical ? `M${x + cut} ${y + r + 14}V${y + height - r - 8}` : `M${x + r + 14} ${y + cut}H${x + width - r - 8}`;
  const notches = vertical ? [[x + cut, y], [x + cut, y + height]] : [[x, y + cut], [x + width, y + cut]];
  return [
    rect(x, y, width, height, white),
    vertical ? rect(x, y, cut, height, ink) : rect(x, y, width, cut, ink),
    line(seam, sand, 5, 'stroke-dasharray="5 13" stroke-linecap="square"'),
    ...notches.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${sand}"/>`),
  ];
}
function ticketWide(w, h) {
  return [
    rect(0, 0, w, h, sand),
    logo(56, 29, 52),
    text(w - 56, 75, "平日限定クーポン", 54, { weight: 700, anchor: "end" }),
    ...ticket(56, 110, w - 112, 408, 400, true),
    text(96, 184, "月〜木 限定", 52, { fill: white }),
    text(88, 370, `25${span("%", 88, 8, 'letter-spacing="0"')}`, 212, { fill: sand, spacing: -5 }),
    text(96, 470, "OFF", 80, { fill: white, spacing: 4 }),
    text(500, 184, "カット＋トリートメント", 52),
    text(500, 252, `通常 <tspan text-decoration="line-through">6,600円</tspan>`, 50, { weight: 400 }),
    text(494, 388, `4,950${span("円", 58, 8, 'letter-spacing="0"')}`, 150, { spacing: -4 }),
    text(500, 474, "10:00–15:00 ご来店の方", 50),
    text(56, 591, "ナナイロ 金沢駅西店", 48),
    text(w - 56, 591, "金沢市広岡", 48, { weight: 400, anchor: "end" }),
  ];
}
function ticketTall(w, h) {
  const tall = h > w;
  const top = 148, height = h - 148 - 204, cut = tall ? 424 : 300;
  const y = tall ? { day: 250, off: 500, menu: 680, regular: 776, price: 982, time: 1088 }
    : { day: 230, off: 412, menu: 530, price: 710, time: 828 };
  return [
    rect(0, 0, w, h, sand),
    logo(60, 40, 64),
    text(w - 60, 94, "平日限定クーポン", 56, { weight: 700, anchor: "end" }),
    ...ticket(60, top, w - 120, height, cut, false),
    text(108, y.day, "月〜木 限定", 60, { fill: white }),
    text(98, y.off, `25${span("%", tall ? 150 : 106, 10, 'letter-spacing="0"')}${span("OFF", tall ? 150 : 106, 28, `fill="${white}" letter-spacing="2"`)}`, tall ? 310 : 204, { fill: sand, spacing: -7 }),
    text(108, y.menu, "カット＋トリートメント", 62),
    ...(tall ? [text(108, y.regular, `通常 <tspan text-decoration="line-through">6,600円</tspan>`, 58, { weight: 400 })]
      : [text(752, 638, "通常", 50, { weight: 400 }), text(752, 708, `<tspan text-decoration="line-through">6,600円</tspan>`, 56, { weight: 400 })]),
    text(100, y.price, `4,950${span("円", tall ? 80 : 68, 10, 'letter-spacing="0"')}`, tall ? 240 : 204, { spacing: -5 }),
    text(108, y.time, "10:00–15:00 ご来店の方", tall ? 60 : 56),
    ...store(w, h - 141),
    ...reserve(w, h),
  ];
}

const banners = [
  ["p01", "map", 1200, 628, priceWide],
  ["p01", "feed", 1080, 1080, priceTall],
  ["p01", "portrait", 1080, 1350, priceTall],
  ["p02", "map", 1200, 628, ticketWide],
  ["p02", "feed", 1080, 1080, ticketTall],
  ["p02", "portrait", 1080, 1350, ticketTall],
];

await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "nanairo-"));
try {
  for (const [pattern, media, width, height, draw] of banners) {
    minimum = Math.ceil((12 * width) / 300);
    const base = `nanairo-${pattern}-${media}-${width}x${height}`;
    const svg = join(assets, `${base}.svg`);
    const font = `<style>@font-face{font-family:Jost;src:url("Jost.ttf");font-weight:100 900}text{font-feature-settings:"lnum"}</style>`;
    await writeFile(svg, `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${font}\n${draw(width, height).join("\n")}\n</svg>\n`);
    execFileSync(chrome, ["--headless", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
      `--user-data-dir=${profile}`, `--window-size=${width},${height}`, `--screenshot=${join(output, `${base}.png`)}`, pathToFileURL(svg).href], { stdio: "ignore", timeout: 60000 });
  }
} finally {
  await rm(profile, { recursive: true, force: true });
}
