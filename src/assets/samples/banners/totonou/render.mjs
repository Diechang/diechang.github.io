// SVGの原本を public/samples/banners/totonou/ へPNGで書き出す。
// 使い方: node src/assets/samples/banners/totonou/render.mjs
// 文言を直すときはSVGの <text> を書き換えて、これを実行し直す。
// ヒラギノを使うため macOS 専用。Noto Sans JP と Google Chrome が要る。
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const source = dirname(fileURLToPath(import.meta.url));
const output = resolve(source, "../../../../../public/samples/banners/totonou");
const profile = mkdtempSync(join(tmpdir(), "totonou-"));
// 幅300pxに縮めたとき12px相当を下回らない大きさ（12 × 1080 ÷ 300 の切り上げ）
const minimum = 44;

mkdirSync(output, { recursive: true });
try {
  for (const file of readdirSync(source).filter((name) => name.endsWith(".svg"))) {
    const svg = readFileSync(join(source, file), "utf8");
    const smallest = Math.min(...[...svg.matchAll(/font-size="([\d.]+)"/g)].map((m) => Number(m[1])));
    if (smallest < minimum) throw new Error(`${file}: 最小の文字が ${smallest}px（${minimum}px以上にする）`);

    const shot = join(profile, "shot.png");
    execFileSync(chrome, [
      "--headless=new", `--user-data-dir=${profile}`, "--hide-scrollbars", "--force-device-scale-factor=1",
      "--window-size=1080,1080", `--screenshot=${shot}`, pathToFileURL(join(source, file)).href,
    ], { stdio: "ignore" });
    const png = join(output, file.replace(/\.svg$/, ".png"));
    await sharp(shot).removeAlpha().png({ compressionLevel: 9 }).toFile(png);
    console.log(`${file}: 最小 ${smallest}px → ${png}`);
  }
} finally {
  rmSync(profile, { recursive: true, force: true });
}
