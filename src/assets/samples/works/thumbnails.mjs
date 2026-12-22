// バナーの表示用WebPの書き出し。トップの「制作事例」と、バナー詳細ページで使う。
// 原本PNGは1点で最大2.6MBあり、public/ の画像は astro:assets で最適化されないため、別に用意する。
// 使い方: node src/assets/samples/works/thumbnails.mjs
//   <名前>-w640.webp  横640px。一覧と、詳細ページの小さい表示（横640px以下の原本には作らない）
//   <名前>.webp       原寸。詳細ページの大きい表示と、押して開く画像
// サイトの画面（kanaya / totonou / noto-meguri .webp）は、1440×900で撮ったキャプチャを手で置き換える。
import { readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../public/samples/banners");
const files = (await readdir(root, { recursive: true })).filter((file) => file.endsWith(".png"));

const write = async (image, path, quality) => {
  // smartSubsample は、赤や橙の文字の縁がにじむのを抑える
  const { size } = await image.webp({ quality, smartSubsample: true }).toFile(path);
  return Math.round(size / 1024);
};

for (const file of files.sort()) {
  const source = join(root, file);
  const base = source.replace(/\.png$/, "");
  const { width } = await sharp(source).metadata();
  const full = await write(sharp(source), `${base}.webp`, 86);
  const small = width > 640 ? await write(sharp(source).resize(640), `${base}-w640.webp`, 82) : null;
  console.log(`${file} 原寸 ${full}KB${small === null ? "" : ` / 640px ${small}KB`}`);
}
