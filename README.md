# diechang.github.io

Astro + TailwindCSS で作っている、デザイナ/フロントエンドエンジニア（横川大輔）のポートフォリオサイト。GitHub Pages に静的サイトとしてデプロイする。

いまは ver02 のリニューアル作業中。作業方針とサイト構成は [docs/ver02-renewal-plan.md](docs/ver02-renewal-plan.md) にある。

## コマンド

| コマンド | 何をするか |
|---|---|
| `npm run dev` | 開発サーバー（http://localhost:4321） |
| `npm run dev:lan` | 同じものを LAN にも公開する。**実機確認用** |
| `npm run build` | 型チェック（`astro check`）してから `dist/` に出力 |
| `npm run preview` | ビルド済みの `dist/` を配信（http://localhost:4322） |
| `npm run preview:lan` | 同じものを LAN にも公開する。**実機確認はこちらを使う** |

## 実機（スマホ）で見る

**`npm run preview:lan` を使う。** `dev:lan` でも見られるが、遅くて見え方の判断を誤る。

```bash
npm run build && npm run preview:lan
```

起動すると `Network: http://192.168.x.x:4322/` のように URL が出るので、**PC と同じ Wi-Fi につないだスマホ**でそれを開く。IP は環境で変わるので、毎回その表示を見る。

`--host` を付けないと `localhost`（`[::1]`）にしか待ち受けないため、スマホからは最初から届かない。`dev` と `preview` に `--host` 版を分けてあるのはこのため。

### なぜ dev ではなくビルド済みを見るのか

**dev サーバーは画像をリクエストのたびに生成する。** 3840px の原本から AVIF を作るのに1枚あたり1〜3秒かかる。ビルド済みは事前に生成されているので即返る。

| | 同じ13本を取得 |
|---|---|
| `dev:lan` | 22.2秒 |
| `preview:lan` | 0.03秒 |

転送されるバイト数はどちらも同じなので、**遅さは実機の体感とは無関係**。この差を見てスマホで重いと判断すると間違える。速さも見え方も、ビルド済みのほうで確かめる。

### 繋がらないとき

- **PC のファイアウォール**が node への着信を止めていないか（macOS: システム設定 → ネットワーク → ファイアウォール）
- スマホが**別のネットワーク**（モバイル回線、ゲスト用 SSID）になっていないか
- ポートが空いているか。`lsof -nP -iTCP -sTCP:LISTEN | grep 432` で確認し、`[::1]:4322` ではなく `*:4322` になっていれば LAN に出ている

## ドキュメント

- [CLAUDE.md](CLAUDE.md) — このリポジトリで作業するときの前提
- [docs/ver02-renewal-plan.md](docs/ver02-renewal-plan.md) — ver02 の計画書
- [docs/coding-conventions.md](docs/coding-conventions.md) — マークアップ/CSS の規約と、サンプルごとの技術スタック
- [docs/samples/](docs/samples/) — サンプル制作事例のブリーフと原稿
- [docs/contents/](docs/contents/) — サイト掲載文言の原稿
