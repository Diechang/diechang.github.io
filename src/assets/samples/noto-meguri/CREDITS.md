# 写真クレジット — のとめぐり（サンプル制作事例）

## 出典

石川県観光連盟「ほっと石川旅ねっと」写真ダウンロードライブラリー
https://www.hot-ishikawa.jp/photo/index.html

## 表記義務

サイト上のすべてのギャラリーに以下を明記すること。

```
©石川県観光連盟
```

「©」は「写真提供：」「Copyright:」等に置き換え可。

## 利用条件（規約より）

| 項目 | 内容 |
|---|---|
| 使用目的 | 石川の紹介のPRを目的とした使用に限る |
| 著作権 | 石川県観光連盟または写真素材提供者に帰属 |
| 費用 | 発生しない |
| 加工 | 可（トリミング・圧縮・フォーマット変換を行っている） |
| 直接リンク | **禁止**（必ずダウンロードして自サーバーに配置する） |
| 譲渡・転売 | 禁止 |
| 申込上限 | 一度に20点まで |

> 印刷物に使用する場合は完成物1部の送付義務があるが、本件はWeb使用のみのため対象外。

## 使用写真一覧（15点）

取得済み。横10点・縦5点で、不規則グリッドに必要な縦横の混在が確保できている。

| # | 写真名 | ID | ファイル名 | 実寸 | 向き | 使用セクション | 詳細ページ |
|---|---|---|---|---|---|---|---|
| 1 | 曽々木海岸 | 1111114316 | `hero-sosogi-coast.jpg` | 2000×1334 | 横 | ヒーロー | [detail](https://www.hot-ishikawa.jp/photo/detail_1111114316.html) |
| 2 | 窓岩 | 1111112010 | `sea-madoiwa.jpg` | 2000×1333 | 横 | 海と岩 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111112010.html) |
| 3 | 曽々木海岸・窓岩 | 1111111319 | `sea-sosogi-madoiwa.jpg` | 2000×1615 | 横 | 海と岩 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111111319.html) |
| 4 | 恋路海岸 | 1111111410 | `sea-koiji-coast.jpg` | 1116×1680 | 縦 | 海と岩 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111111410.html) |
| 5 | 見附島 えんむすびーち | 1111114900 | `sea-mitsukejima.jpg` | 2000×3000 | 縦 | 海と岩 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111114900.html) |
| 6 | 白米千枚田 | 1111114221 | `terrace-shiroyone-senmaida.jpg` | 2000×1333 | 横 | 棚田と里山 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111114221.html) |
| 7 | 千枚田 | 1111112007 | `terrace-senmaida.jpg` | 2000×1333 | 横 | 棚田と里山 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111112007.html) |
| 8 | あぜのきらめき | 1111112452 | `terrace-azenokirameki.jpg` | 2000×1335 | 横 | 棚田と里山 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111112452.html) |
| 9 | 千枚田 | 1111111291 | `terrace-senmaida-02.jpg` | 1116×1680 | 縦 | 棚田と里山 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111111291.html) |
| 10 | 能登のキリコ祭り | 1111111338 | `festival-kiriko.jpg` | 1587×2000 | 縦 | 祭りの火 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111111338.html) |
| 11 | 御陣乗太鼓 | 1111113378 | `festival-gojinjo-daiko.jpg` | 2000×1333 | 横 | 祭りの火 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111113378.html) |
| 12 | 石崎奉燈祭 | 1111111275 | `festival-ishizaki-hoto.jpg` | 1993×2000 | 縦 | 祭りの火 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111111275.html) |
| 13 | 輪島塗 | 1111111409 | `craft-wajima-nuri.jpg` | 2000×1450 | 横 | 手の仕事 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111111409.html) |
| 14 | 珠洲焼 | 1111115094 | `craft-suzu-yaki.jpg` | 2000×1333 | 横 | 手の仕事 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111115094.html) |
| 15 | 千里浜なぎさドライブウェイ | 1111111315 | `route-chirihama.jpg` | 2000×1597 | 横 | めぐり方 | [detail](https://www.hot-ishikawa.jp/photo/detail_1111111315.html) |

## ファイルの置き場所

| | |
|---|---|
| 原本（2000px級 JPEG） | `src/assets/samples/noto-meguri/` ← **ここ**。Astroは `src/` 配下をインポートしない限り `dist/` に出力しないため、原本は公開されない |
| Web用の最適化画像 | `public/samples/noto-meguri/` に生成する（実装時にWebP/AVIFへ変換してサイズ別に書き出す） |

原本をそのまま `public/` に置くと、参照していない13MBの画像がGitHub Pagesにデプロイされてしまうため分離している。

取得日：2026-12-08
