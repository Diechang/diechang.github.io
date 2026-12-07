# CLAUDE.md

このファイルは、このリポジトリでコードを操作する際に Claude Code (claude.ai/code) へ向けたガイダンスを提供します。

## Project

Astro + TailwindCSS で構築された、フロントエンドエンジニア（横川大輔）のポートフォリオサイト。静的サイトとして GitHub Pages にデプロイされる。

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

- ページは3つ。`src/pages/index.astro` がルートの玄関ページ（フロントエンドエンジニア/AIエンジニアへの導線のみのシンプルな1枚もの）、`src/pages/frontend-engineer/index.astro` がフロントエンドエンジニアとしてのポートフォリオ本編（`src/components/` 内の各セクションコンポーネントを `Layout` の中に順番に並べている：Hero → About → Skills → Works → DevelopmentStyle → Services → Pricing → Contact）、`src/pages/ai-engineer/index.astro` がAIエンジニア向けページ（現状は今後の方針を記した準備中ページ。今後の構成は [docs/ai-engineer-roadmap.md](docs/ai-engineer-roadmap.md) を参照）。フロントエンドエンジニア側に新しいセクションを追加する場合は `frontend-engineer/index.astro` に登録する。
- `src/layouts/Layout.astro` が `<html>` 全体を持つ共通レイアウト。GTM タグ、ダーク/ライトテーマの初期化スクリプト（`localStorage` の `theme` キーと `prefers-color-scheme` を見て `<html>` に `dark` クラスを付与）、グローバル CSS 変数（`--color-bg` 等）の定義がここに集約されている。テーマ切り替えロジックを変更する場合は必ずこのファイルを確認する。`Layout` は `headerNavItems` / `headerLogoHref` / `footerDescription` をpropsとして受け取り、`Header` / `Footer` にページ単位の表示内容（アンカーナビの有無、ロゴのリンク先、フッターの説明文）を渡せる。ルートと `ai-engineer` ではアンカーナビを非表示にしている。
- カラーは Tailwind の `tailwind.config.mjs` で `bg` / `surface` / `text.main` / `text.muted` / `primary` / `accent` のセマンティックトークンとして定義され、実体は `Layout.astro` の CSS 変数（`rgb(var(--color-xxx) / <alpha-value>)`）。ライトテーマは暖色（オレンジ系）、ダークテーマは寒色（インディゴ系）。新しい色を使う際は固定の Tailwind カラー（`text-orange-500` など）ではなくセマンティックトークンを使う。
- 料金表セクション（`Pricing.astro`）は `PricingCard` / `PricingItem` / `PricingOptionItem` / `PricingCommonTerms` の組み合わせで構成されている。`PricingCard` が共通カードラッパー（title/badge/description/note + slot）。
- `Card.astro` は Works などで使う汎用カードコンポーネント。
- `docs/contents/` にサイトの掲載文言の原稿を日本語で管理している。`content.md` が自己紹介・スキルセット等の本文原稿、`pricing.md` が料金表の原稿。コンポーネント内のテキストを変更する際はこれらの原稿との整合性も確認する。
