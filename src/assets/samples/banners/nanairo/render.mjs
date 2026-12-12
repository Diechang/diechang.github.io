import { mkdir, readFile, writeFile, mkdtemp, rm } from "node:fs/promises";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const assets = dirname(fileURLToPath(import.meta.url));
const output = resolve(assets, "../../../../../public/samples/banners/nanairo");
const ink = "#2E2E30", sand = "#D9C9B6", white = "#FFFFFF";
const jp = "Noto Sans JP", en = "Jost";
const logo = Buffer.from(await readFile(join(assets, "logo.svg"))).toString("base64");
const instagramGlyph = (await readFile(join(assets, "Instagram_Glyph_White.svg"))).toString("base64");
const sizes = [
  { width: 1200, height: 628, media: "map" },
  { width: 1080, height: 1080, media: "feed" },
  { width: 1080, height: 1350, media: "portrait" },
];

function text(x, y, value, size, options = {}) {
  const { font = jp, weight = 400, fill = ink, anchor = "start", spacing = 0 } = options;
  return `<text x="${x}" y="${y}" fill="${fill}" font-family="${font}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${spacing}">${value}</text>`;
}
function rect(x, y, width, height, fill) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;
}
function wordmark(x, y, height) {
  return `<image x="${x}" y="${y}" width="${height * 218 / 40}" height="${height}" xlink:href="data:image/svg+xml;base64,${logo}"/>`;
}
function storeLine(w, h) {
  const instagram = w <= h;
  const storeY = instagram ? h - 113 : h - 50;
  const store = text(52, storeY, "ナナイロ 金沢駅西店", instagram ? 46 : 49, { weight: instagram ? 400 : 500 })
    + text(w - 52, storeY, "金沢市広岡", 44, { anchor: "end" });
  if (!instagram) return store;
  return store + rect(0, h - 96, w, 96, ink)
    + `<image x="52" y="${h - 72}" width="48" height="48" xlink:href="data:image/svg+xml;base64,${instagramGlyph}"/>`
    + text(126, h - 30, "ご予約はこちら", 54, { weight: 500, fill: white })
    + text(w - 52, h - 30, "@nanairo_kanazawa_w", 47, { font: en, weight: 500, fill: white, anchor: "end" });
}
function ribbons(x, y, width, height) {
  const paths = Array.from({length: 12}, (_, i) => {
    const edge = 16 * i;
    return `<path d="M${88 + edge} -45 C${-180 + edge} 232 ${235 + edge} 291 ${24 + edge} 665"/>`;
  }).join("");
  return `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="0 0 300 620" preserveAspectRatio="none"><g fill="none" stroke="${sand}" stroke-width="2.5">${paths}</g></svg>`;
}
function regularPrice(x, baseline, size, fill) {
  return text(x, baseline, '通常 <tspan text-decoration="line-through">6,600円</tspan>', size,
    { fill, font: en + ", " + jp, weight: 500 });
}
function pricePoster(w, h) {
  const wide = w > h;
  const head = wide ? 125 : 154;
  const foot = wide ? 141 : 171;
  const depth = h - head - foot;
  const at = ratio => head + depth * ratio;
  const priceY = at(wide ? .78 : .76);
  return rect(0, 0, w, h, sand)
    + wordmark(56, wide ? 32 : 44, wide ? 61 : 66)
    + text(w - 56, wide ? 82 : 102, "平日限定クーポン", wide ? 53 : 58, { anchor: "end", weight: 500, spacing: 2 })
    + rect(0, head, w, depth, ink)
    + ribbons(w * .80, head, w * .20, depth)
    + text(55, at(wide ? .18 : .20), "カット＋トリートメント", wide ? 59 : 66, { fill: white, weight: 500 })
    + regularPrice(58, priceY - (wide ? 135 : 163), wide ? 44 : 73, sand)
    + text(44, priceY, `4,950<tspan dx="9" font-family="${jp}" font-size="${wide ? 55 : 66}">円</tspan>`, wide ? 132 : 196, { fill: white, font: en, weight: 500, spacing: -7 })
    + text(60, at(.95), "月〜木 10:00–15:00 ご来店の方", wide ? 48 : 53, { fill: sand, font: en + ", " + jp })
    + storeLine(w, h);
}
function coupon(w, h) {
  const wide = w > h;
  const head = wide ? 125 : 152;
  const bottom = h - (wide ? 141 : 171);
  const mid = wide ? 458 : head + (bottom - head) * .53;
  const blockW = wide ? mid : w;
  const blockH = wide ? bottom - head : mid - head;
  const x = wide ? mid + 48 : 59;
  const y = wide ? head : mid;
  const bodyH = bottom - y;
  const priceY = y + bodyH * .66;
  const seam = wide ? `M${mid} ${head}V${bottom}` : `M0 ${mid}H${w}`;
  const circles = wide ? [[mid,head],[mid,bottom]] : [[0,mid],[w,mid]];
  return rect(0, 0, w, h, white)
    + wordmark(56, wide ? 32 : 43, wide ? 61 : 66)
    + text(w - 58, wide ? 82 : 102, "平日限定クーポン", wide ? 53 : 58, { weight: 500, anchor: "end", spacing: 2 })
    + rect(0, head, w, bottom - head, sand)
    + rect(0, head, blockW, blockH, ink)
    + text(wide ? 48 : 58, head + blockH * .26, "月〜木 限定", wide ? 55 : 63, { fill: white, weight: 500 })
    + text(wide ? 50 : 62, head + blockH * .78, "25", wide ? 166 : 235, { font: en, fill: sand, spacing: -7 })
    + (wide ? "" : ["月","火","水","木"].map((day, i) => {
      const cx = w - 342 + i * 77;
      const cy = head + blockH * .65;
      return `<circle cx="${cx}" cy="${cy}" r="29" fill="none" stroke="${sand}" stroke-width="2"/>`
        + text(cx, cy + 15, day, 43, {anchor: "middle", fill: white});
    }).join(""))
    + text(wide ? 238 : 310, head + blockH * .77, "% OFF", wide ? 54 : 76, { font: en, fill: white })
    + `<path d="${seam}" fill="none" stroke="${white}" stroke-width="4" stroke-dasharray="8 10"/>`
    + circles.map(([cx,cy]) => `<circle cx="${cx}" cy="${cy}" r="15" fill="${white}"/>`).join("")
    + text(x, y + bodyH * (wide ? .19 : .22), "カット＋トリートメント", wide ? 50 : 62, { weight: 500 })
    + text(x, priceY, `通常6,600円<tspan dx="12">→</tspan><tspan dx="12" font-size="${wide ? 86 : 126}" font-weight="500">4,950</tspan><tspan dx="3" font-size="${wide ? 42 : 56}">円</tspan>`, wide ? 46 : 64, { font: en + ", " + jp })
    + text(x, y + bodyH * .92, "10:00–15:00 ご来店の方", wide ? 49 : 54, { font: en + ", " + jp })
    + storeLine(w,h);
}

const temp = await mkdtemp(join(tmpdir(), "nanairo-fonts-"));
try {
  const fontConfig = join(temp, "fonts.conf");
  await writeFile(fontConfig, `<fontconfig><dir>${assets}</dir><dir prefix="xdg">fonts</dir><dir>~/Library/Fonts</dir><cachedir>${temp}</cachedir></fontconfig>`);
  process.env.FONTCONFIG_FILE = fontConfig;
  const {default: sharp} = await import("sharp");
  await mkdir(output, {recursive: true});
  for (const {width, height, media} of sizes) {
    for (const [pattern, draw] of [["p01", pricePoster], ["p02", coupon]]) {
      const artwork = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}">${draw(width,height)}</svg>`;
      await sharp(Buffer.from(artwork)).png().toFile(resolve(output, `nanairo-${pattern}-${media}-${width}x${height}.png`));
    }
  }
} finally {
  await rm(temp, {recursive: true, force: true});
}
