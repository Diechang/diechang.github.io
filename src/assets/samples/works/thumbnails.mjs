// トップの「制作事例」に並べる表示用WebPの書き出し。
// バナーの原本PNGは1点で最大2.6MBあり、public/ の画像は astro:assets で最適化されないため、別に用意する。
// 横640pxは、PCの4列（約290px）とスマホの2列（約170px）の2倍以上にあたる。
// 使い方: node src/assets/samples/works/thumbnails.mjs
// サイトの画面（kanaya / totonou / noto-meguri .webp）は、1440×900で撮ったキャプチャを手で置き換える。
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const banners = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../public/samples/banners");
const files = [
  "totonou/totonou-p01-site-1080x1080",
  "apot/apot-p01-time-1080x1080",
  "minamo/minamo-p01-spring-1080x1080",
  "nanairo/nanairo-p01-feed-1080x1080",
  "saigawa/saigawa-p02-focus-1080x1080",
  "kuraf/kuraf-p02-instagram-1080x1080",
  "otonowa/otonowa-p02-instagram-1080x1080",
  "rokuto/rokuto-p02-feed-1080x1080",
];

await Promise.all(files.map(async (file) => {
  const { size } = await sharp(join(banners, `${file}.png`))
    .resize(640)
    .webp({ quality: 82, smartSubsample: true }) // 赤や橙の文字の縁がにじむのを抑える
    .toFile(join(banners, `${file}-w640.webp`));
  console.log(`${file}-w640.webp ${Math.round(size / 1024)}KB`);
}));
