# コーディング規約

このリポジトリで書くマークアップとCSSの決めごと。**サンプル制作事例に適用する**。

## 適用範囲

| 対象 | CSS | 理由 |
|---|---|---|
| サンプルサイト（`src/pages/samples/`） | **素のCSS + BEM** | 案件ごとにフレームワークを変えても、マークアップの読み方が同じになる。クラス名だけで構造が追えることを見せる材料にもなる |
| ポートフォリオ本体（`src/pages/index.astro` ほか） | **Tailwind CSS** | 既存のセマンティックトークン（`tailwind.config.mjs` + `Layout.astro` のCSS変数）とダーク/ライト切り替えがすでに動いている。書き換える利得が小さい |

ポートフォリオ本体の技術スタック表記は「Astro / Tailwind CSS」になる。

## BEM の書き方

### 基本形

```
.block
.block__element
.block--modifier
.block__element--modifier
```

- 小文字の英数字とハイフンのみ。単語の区切りはハイフン1つ（`.site-footer`）
- 要素の区切りは `__`、修飾子の区切りは `--`

### 守ること

**1. `__` は重ねない。**

```css
/* NG */ .gallery__row__item
/* OK */ .gallery__row  .gallery__item
```

Block の下に階層があっても、Element はフラットに並べる。DOM上の入れ子と、クラス名の階層は別のもの。

**2. 入れ子になった Block は Mix で表す。**

Block のなかに別の Block を置くときは、クラスを2つ付けて「どの Block か」と「親のどこに置かれているか」を分ける。

```html
<!-- prose という Block を、位置の調整だけ chapter 側から受ける -->
<div class="prose prose--lead">
```

**3. 子孫セレクタで要素を狙わない。**

```css
/* NG */ .prose p { ... }
/* OK */ .prose__text { ... }
```

HTMLの構造を変えてもCSSが壊れない。どのルールがどの要素に当たるかも一意に決まる。

**4. 状態は属性を優先する。**

開閉や選択の状態は、まず HTML の属性（`hidden` / `aria-expanded` / `aria-current` / `disabled`）で表す。属性で表せないものだけ Modifier にする。属性にしておくと、スクリーンリーダーにも同じ状態が伝わる。

```css
.lightbox[hidden] { display: none; }
```

**5. ユーティリティは `u-` を付ける。**

BEMの枠に収まらない汎用クラスは接頭辞で分ける。数は増やさない。

```css
.u-visually-hidden { ... }
```

### React / Vue でも同じ

サンプルによってフレームワークは変わるが、**クラス名の付け方は変えない**。CSS Modules や scoped style に逃げず、BEM のクラス名をそのまま書く。コンポーネントの単位と Block の単位をなるべく一致させる。

```jsx
// React
<section className="pricing">
  <h2 className="pricing__title">{title}</h2>
  <ul className="pricing__list">...</ul>
</section>
```

```vue
<!-- Vue -->
<section class="menu">
  <h2 class="menu__title">{{ title }}</h2>
  <ul class="menu__list">...</ul>
</section>
```

## サンプルごとの技術スタック

**案件ごとに違うスタックを使う。** 実績が出せないぶん、対応できる範囲の広さをサンプルで見せるため。ポートフォリオの制作事例セクションには、各サンプルのスタックを明記する。

| サンプル | フレームワーク | CSS | 見せる技術 | 状態 |
|---|---|---|---|---|
| [のとめぐり](samples/noto-meguri.md) | Astro（素のJavaScript） | CSS (BEM) | ライトボックス（キーボード操作・スワイプ・フォーカストラップ）、画像最適化（AVIF/WebP・srcset）、CLSゼロ | **実装済み** |
| [ととのう整体](samples/totonou.md) | Astro + **React** | CSS (BEM) | フォームのバリデーション、FAQアコーディオン、スマホ追従CTA、CTAの計測、キャッチコピーのレタリング（SVG） | **実装済み** |
| [煎茶と甘味 かなや](samples/kanaya.md) | Astro + **Vue** | CSS (BEM) | お品書きのデータ駆動表示、季節の切り替え、営業時間の判定 | 未着手 |

React / Vue のサンプルに着手する際は、それぞれ `@astrojs/react` / `@astrojs/vue` を `astro.config.mjs` に追加する。`@astrojs/react` は導入済み（あわせて `tsconfig.json` に `jsx: react-jsx` / `jsxImportSource: react` を指定している）。アイランド（必要な箇所だけハイドレートする）として使い、ページ全体をSPAにはしない。

## 共通の決めごと

- **サンプルサイトは共通 `Layout.astro` を使わない。** 案件ごとにテイストを変えるため、`<html>` から独自に書く。本体のセマンティックトークンにも縛られない
- **サンプルには `noindex` を付ける。** 架空のクライアントが検索結果に出ないようにする
- **コード内のコメントは日本語。** 判断の理由を書く。何をしているかはコードを読めば分かる
