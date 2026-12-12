import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const assets = dirname(fileURLToPath(import.meta.url));
const output = resolve(assets, "../../../../../public/samples/banners/minamo");
const designs = [
  { season: "spring", jp: "春", name: "桜色のグリッター", color: "#c28499", focus: 0.19 },
  { season: "summer", jp: "夏", name: "瑠璃色のフレンチ", color: "#345686", focus: 0.50 },
  { season: "autumn", jp: "秋", name: "深みのボルドー", color: "#78494f", focus: 0.55 },
  { season: "winter", jp: "冬", name: "淡雪のきらめき", color: "#aa889b", focus: 0.53 },
];

await mkdir(output, { recursive: true });

for (const { season, jp, name, color, focus } of designs) {
  const source = sharp(resolve(assets, season + ".jpg")).rotate();
  const scaled = await source.resize({ width: 1080 }).toBuffer();
  const { height } = await sharp(scaled).metadata();
  const photo = await sharp(scaled).extract({
    left: 0, top: Math.round((height - 540) * focus), width: 1080, height: 540,
  }).png().toBuffer();

  const type = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080">
    <defs>
      <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop offset="0" stop-color="#17221f" stop-opacity="0"/>
        <stop offset="1" stop-color="#17221f" stop-opacity=".74"/>
      </linearGradient>
    </defs>
    <rect y="356" width="1080" height="184" fill="url(#shade)"/>
    <g transform="translate(48 478)" fill="none" stroke="#fff" stroke-width="2.5">
      <ellipse cx="33" cy="8" rx="32" ry="10"/><ellipse cx="33" cy="3" rx="22" ry="6"/><ellipse cx="33" cy="-1" rx="12" ry="3"/>
    </g>
    <text x="133" y="507" fill="#fff" font-family="Baskerville, Georgia, serif" font-size="101" letter-spacing="-4">minamo</text>
    <g fill="#263a37">
      <g font-family="Noto Sans JP, Hiragino Sans, sans-serif">
        <text x="1032" y="502" fill="#fff" text-anchor="end" font-size="40" font-weight="500" letter-spacing="1">ネイルサロン ミナモ</text>
        <circle cx="62" cy="607" r="13" fill="${color}"/>
        <text x="91" y="620" font-size="35" font-weight="500" letter-spacing="3">${jp}の新デザイン</text>
        <text x="1032" y="620" text-anchor="end" font-family="Baskerville, Georgia, serif" font-size="40" font-style="italic">${season[0].toUpperCase() + season.slice(1)}</text>
        <text x="45" y="727" font-family="Hiragino Mincho ProN, serif" font-size="82" letter-spacing="2">${name}</text>
        <path d="M48 774H1032 M48 984H1032" stroke="#82928a"/>
        <path d="M540 808V949" stroke="#c8cbc1"/>
        <g font-size="37" font-weight="500">
          <text x="48" y="843">ワンカラー</text>
          <text x="585" y="843">デザイン</text>
        </g>
        <g font-size="78" font-weight="600" letter-spacing="-2">
          <text x="45" y="942">5,500<tspan font-size="48">円〜</tspan></text>
          <text x="582" y="942">7,700<tspan font-size="48">円〜</tspan></text>
        </g>
        <text x="48" y="1042" font-size="34">金沢市竪町・完全予約制</text>
        <text x="1032" y="1042" text-anchor="end" font-size="34">所要時間　約90分</text>
      </g>
    </g></svg>`);
  await sharp({create: {width: 1080, height: 1080, channels: 3, background: "#f9f7ef"}})
    .composite([{input: photo, left: 0, top: 0}, {input: type}])
    .png().toFile(resolve(output, `minamo-p01-${season}-1080x1080.png`));
  const portrait = await source.clone().resize(690, 800, { fit: "cover", position: "centre" }).png().toBuffer();
  const verticalName = Array.from(name, (letter, i) => {
    const y = 243 + i * 59;
    const rotate = letter === "ー" ? ' transform="rotate(90 213 ' + (y - 24) + ')"' : "";
    const adjust = "ァィゥェォャュョッ".includes(letter) ? 8 : 0;
    return `<text x="${213 + adjust}" y="${y - adjust}" text-anchor="middle"${rotate}>${letter}</text>`;
  }).join("");
  const poster = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080">
    <defs><linearGradient id="veil" x2="0" y2="1"><stop stop-color="#142e2b" stop-opacity="0"/><stop offset="1" stop-color="#142e2b" stop-opacity=".85"/></linearGradient></defs>
    <rect width="390" height="800" fill="#203e39"/>
    <rect x="390" y="610" width="690" height="190" fill="url(#veil)"/>
    <g fill="#fcf6e6">
      <text x="45" y="86" font-size="40" font-family="Hiragino Sans, sans-serif" letter-spacing="3">${jp}の新デザイン</text>
      <path d="M46 122H340" stroke="#87a096"/>
      <g font-size="59" font-family="Hiragino Mincho ProN, serif">${verticalName}</g>
      <text x="45" y="756" font-size="48" font-style="italic" font-family="Baskerville, Georgia, serif">${season[0].toUpperCase() + season.slice(1)}</text>
      <text x="430" y="726" font-size="116" letter-spacing="-5" font-family="Baskerville, Georgia, serif">minamo</text>
      <text x="437" y="776" font-size="33" font-weight="500" font-family="Noto Sans JP, sans-serif">ネイルサロン ミナモ</text>
    </g>
    <g fill="#203e39" font-family="Noto Sans JP, Hiragino Sans, sans-serif">
      <g font-size="33"><text x="48" y="857">ワンカラー</text><text x="578" y="857">デザイン</text></g>
      <g font-size="72" font-weight="600"><text x="46" y="943">5,500<tspan font-size="46">円〜</tspan></text><text x="576" y="943">7,700<tspan font-size="46">円〜</tspan></text></g>
      <path d="M48 980H1032" stroke="#9aa99e"/>
      <g font-size="33"><text x="48" y="1041">金沢市竪町・完全予約制</text><text x="1032" y="1041" text-anchor="end">所要時間　約90分</text></g>
    </g>
  </svg>`);
  await sharp({create: {width: 1080, height: 1080, channels: 3, background: "#f7f4e9"}})
    .composite([{input: portrait, left: 390, top: 0}, {input: poster}])
    .png().toFile(resolve(output, `minamo-p02-${season}-1080x1080.png`));
}
