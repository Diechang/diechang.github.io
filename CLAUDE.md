# CLAUDE.md

このファイルは、このリポジトリでコードを操作する際に Claude Code (claude.ai/code) へ向けたガイダンスを提供します。

## Project

Astro + TailwindCSS で構築された、デザイナ/フロントエンドエンジニア（横川大輔）のポートフォリオサイト。静的サイトとして GitHub Pages にデプロイされる。

現在は **ver02 を公開済み（2026-12-22）**（トップ全10セクション、サンプルサイト3件、バナー詳細8ページ）。肩書きは「AI駆動フロントエンドエンジニア」。残りの作業は計画書の「進行ステップ」を参照。作業方針・サイト構成・サンプル制作事例の企画は [docs/ver02-renewal-plan.md](docs/ver02-renewal-plan.md) を必ず参照すること。

- `ver02` ブランチが作業ブランチ。基点は `main`（= ver01 公開版、`v1.0` タグ付き）
- `ai_engineer` ブランチには ver01 公開版に含まれない作業（3ページ構成への分割、AI業務改善提案ツール）が退避されている。引き継ぎ候補は計画書の「`ai_engineer` ブランチからの引き継ぎ候補」を参照

## Commands

- `npm run dev` — 開発サーバー起動（http://localhost:4321）
- `npm run build` — `astro check`（型チェック）→ `astro build`。`dist/` に静的ファイルを出力
- `npm run preview` — ビルド済みサイトのプレビュー

テスト・lint コマンドは設定されていない。型チェックは `astro check` が build に含まれる。

## Language policy

**このプロジェクトでは、チャット応答・計画書・ドキュメント・コード内コメントなど、出力するテキストはすべて日本語で記述すること。** 英語での出力は行わない。

- チャット応答・計画書・ドキュメント作成：日本語
- コード内コメント：日本語
- `docs/` フォルダ：内部資料および AI への指示書置き場として使用する

## Architecture

- トップは `src/pages/index.astro`。`src/components/` 内の各セクションコンポーネントを `Layout` の中に順番に並べている：Hero → Services（対応業務）→ Samples（制作事例）→ AiUsage（AIの活用）→ Works（実務実績）→ Skills → Flow（ご依頼の流れ）→ Pricing → AiConsult（AIによる業務改善のご相談）→ Contact。文言の正本は `docs/contents/content.md`。制作事例のデータは `src/data/works.ts`。本文は `text-justify`（両端揃え）にし、`text-pretty` は使わない（Safari が全行を短く折り、スマホで右側が大きく空く）。**セクションの説明文は `max-w-*` で幅を狭めず、`Sentences.astro` に渡す**（1行に収まらないときに「。」の後で改行する。文の途中で折れると不自然に見えるため）。
- バナー8セットの詳細ページは `src/pages/samples/banners/[slug].astro` の1枚で作る。作品ではなく解説なので、**共通 `Layout` と Tailwind を使う**（`noindex` を付ける）。データは `src/data/banner-details.ts`、文言の正本は `docs/contents/banner-details.md`。バナーのPNGを差し替えたら `node src/assets/samples/works/thumbnails.mjs` で表示用のWebPを書き出し直す。
- ver02 で新設するサンプル制作事例のページは `src/pages/samples/<slug>/index.astro` に **共通 `Layout` を使わない独立レイアウト** で配置する。案件ごとに全く違うテイストを出すため、本体のセマンティックトークンやダーク/ライト前提に縛らない。
- **CSSの書き方は対象によって変える。** サンプルサイト（`src/pages/samples/`。バナーの詳細ページを除く）は**素のCSS + BEM**、ポートフォリオ本体は **Tailwind** のまま。規約は [docs/coding-conventions.md](docs/coding-conventions.md) にあるので、サンプルを触る前に必ず読む。
- **サンプルは案件ごとにフレームワークを変える。** `noto-meguri` は Astro（素のJS）、`totonou` は Astro + React、`kanaya` は Astro + Vue（スクロール連動は GSAP + ScrollTrigger）。対応できる範囲の広さを見せるのが目的なので、勝手に揃えない。React / Vue に着手する際は `@astrojs/react` / `@astrojs/vue` を `astro.config.mjs` に追加し、**アイランドとして使う**（ページ全体をSPAにしない）。
- **ポートフォリオ本体では、同じ役割の部品・ライブラリを2つ持たない。** 画像の拡大表示は `src/scripts/lightbox.ts`（自作）。新しく作る・入れる前に既存のものを確かめる。**サンプルサイトは対象外で、1件ごとにその中で完結させる**（本体やほかのサンプルと部品を共有しない）。
- `src/layouts/Layout.astro` が `<html>` 全体を持つ共通レイアウト。GTM タグ、ダーク/ライトテーマの初期化スクリプト（`localStorage` の `theme` キーと `prefers-color-scheme` を見て `<html>` に `dark` クラスを付与）、グローバル CSS 変数（`--color-bg` 等）の定義がここに集約されている。テーマ切り替えロジックを変更する場合は必ずこのファイルを確認する。
- カラーは Tailwind の `tailwind.config.mjs` で `bg` / `surface` / `text.main` / `text.muted` / `primary` / `accent` のセマンティックトークンとして定義され、実体は `Layout.astro` の CSS 変数（`rgb(var(--color-xxx) / <alpha-value>)`）。**`primary` は押せるもの、`accent` はAIを使ったところにだけ使い、文字・ボタンの地・枠・罫には `primary-ink` / `accent-ink` を使う**（計画書6章「アクセントの使い方」）。ライトテーマは青（ボタン・リンク）＋紫（AI）、ダークテーマは藍＋空色で、どちらも寒色。ライトの色は見た目で選んで決めたものなので、コントラストを理由に勝手に濃くしない。新しい色を使う際は固定の Tailwind カラー（`text-orange-500` など）ではなくセマンティックトークンを使う。
- 料金表セクション（`Pricing.astro`）は `PricingCard` / `PricingItem` / `PricingOptionItem` / `PricingCommonTerms` の組み合わせで構成されている。`PricingCard` が共通カードラッパー（title/badge/description/note + slot）。並びは業務の優先度順。内訳の行がない業務（AIアプリ開発・バナーデザイン）は `PricingCard` の `price` / `unit` で金額だけを出す。
- **バナーの制作は [docs/samples/banners.md](docs/samples/banners.md) に従う。着手前に「制作状況」を必ず読む。** デザインを作らせる側（生成AI）に渡すのは**発注シートだけ**で、配色のカラーコード・書体名・レイアウトは渡さない（渡した結果、指定以上のものが何も出てこない案が返ってきた記録がある）。制作方式は3層（版面ごと生成／素材だけ生成／生成しない）で、セットごとにどれを選ぶかは決めてある。
- **Claude Code には画像生成がないので、生成が要るセットは単独で完成できない。** セット1（ととのう）・2（ミナモ）・8（六灯）が該当する。**生成の工程だけ Codex CLI（`codex`。導入済み）か ChatGPT 側に出し、SVGの組版・検収・記録はこちらでやる。** 出すときも渡すのは発注シートだけ。セット3の修正・4・5・7は生成が不要で、こちらだけで完結する。
- サイトマップは `public/sitemap.xml` に手書きで置く。載せるのは検索結果に出すページだけで、`noindex` のページ（サンプルサイト・バナーの詳細）は載せない。検索結果に出すページを増やしたらURLを足す。
- `public/robots.txt` で `/samples/` を `Disallow` にしない（クローラーが `noindex` を読めなくなるため）。`public/llms.txt` はAI向けのサイト案内で、文言は `docs/contents/content.md` に合わせる。対応業務・セクション・問い合わせ先を変えたらこちらも直す。サンプルの架空の店名は載せない。
- `docs/contents/` にサイトの掲載文言の原稿を日本語で管理している。`content.md` がトップページの原稿、`pricing.md` が料金表の原稿、`banner-details.md` がバナー詳細ページの原稿。**いずれも ver02 の掲載内容と一致している。** 文言を変えるときは原稿を先に直し、コンポーネントに反映する。

## Docs

- [docs/ver02-renewal-plan.md](docs/ver02-renewal-plan.md) — ver02 リニューアルの計画書。**作業前に必ず読む**
- [docs/coding-conventions.md](docs/coding-conventions.md) — マークアップ/CSSの規約（BEM）と、サンプルごとの技術スタック一覧
- [docs/samples/](docs/samples/) — サンプル制作事例のブリーフと原稿。索引は [docs/samples/README.md](docs/samples/README.md)
- [docs/samples/banners.md](docs/samples/banners.md) — バナー8セットの発注シート、制作方式の3層、制作状況。**バナーを触る前に必ず読む**
- [docs/ai-engineer-roadmap.md](docs/ai-engineer-roadmap.md) — `/ai-engineer/` ページ（AIによる業務改善・自動化）の構成計画
- `docs/contents/` — サイト掲載文言の原稿
