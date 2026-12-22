// 制作事例のデータ。文言の正本は docs/contents/content.md の「3. 制作事例」。
// トップの一覧と、バナー詳細ページ（/samples/banners/<slug>/）の両方からここを読む。
import type { ImageMetadata } from "astro";
import kanaya from "../assets/samples/works/kanaya.webp";
import totonou from "../assets/samples/works/totonou.webp";
import notoMeguri from "../assets/samples/works/noto-meguri.webp";

export interface SiteWork {
  slug: string;
  name: string;
  industry: string;
  type: string;
  brief: string;
  points: string;
  keywords: string[];
  stack: string[];
  result: string;
  ai: string;
  image: ImageMetadata;
  /** 写真の入った画面を載せるときに、利用規約で求められる表記 */
  credit?: string;
  link?: { label: string; href: string };
}

export interface BannerWork {
  slug: string;
  industry: string;
  /** 見出し。改行してよい位置で区切る（Safari は文節で改行する指定に対応していないため） */
  title: string[];
  summary: string;
  method: string;
  /** 代表の1点。拡張子と表示用の -w640 を除いたファイル名 */
  cover: string;
}

export const sites: SiteWork[] = [
  {
    slug: "kanaya",
    name: "煎茶と甘味 かなや",
    industry: "カフェ（日本茶・和菓子）",
    type: "1ページのWebサイト（Vue）",
    brief:
      "Instagramから訪れたお客様に営業時間や席の情報を伝え、毎日届く同じ内容の問い合わせを減らしたい。",
    points:
      "営業中かどうかを閲覧時の時刻から判定し、ページを開いてすぐに表示します。お品書きは季節ごとのタブで切り替えられ、キーボードでも操作できます。スクロールに合わせて写真がゆっくり動く演出は、GSAPで実装しました。",
    keywords: ["パララックス", "スクロールアニメーション", "タブ切り替え", "アクセシビリティ"],
    stack: ["Astro", "Vue", "GSAP（ScrollTrigger）", "CSS（BEM）"],
    result: "Lighthouse（モバイル）：Performance 100 / Accessibility 100",
    ai: "写真素材の選定とコーディングにClaude、キャッチコピーの検討にChatGPTを使用しました。背景の和紙の質感はAIで生成し、店内や料理の写真はフリー素材を使っています。",
    image: kanaya,
  },
  {
    slug: "totonou",
    name: "ととのう整体",
    industry: "出張整体",
    type: "広告用のランディングページ（React）",
    brief:
      "広告からの予約を、ポータルサイトを通さず自社で受けたい。自宅に施術者を呼ぶことへの不安も和らげたい。",
    points:
      "予約フォームは、未入力や日時の重複などの入力ミスをその場でお知らせします。広告の効果を測れるよう、予約ボタン4か所すべてに計測用の目印を付け、Googleタグマネージャーなどで集計できるようにしています。原稿は「治る」など効果を言い切る表現を避けました。",
    keywords: ["リアルタイムバリデーション", "コンバージョン計測", "景品表示法への配慮"],
    stack: ["Astro", "React", "CSS（BEM）"],
    result: "Lighthouse（モバイル）：Performance 100 / Accessibility 100",
    ai: "ファーストビューのデザイン案をChatGPTで作成し、コーディングはClaudeで行いました。キャッチコピーと料金の表示はデザイン案の画像を使い、ボタンや本文はHTMLで組んでいます。",
    image: totonou,
    link: { label: "同じ店舗のバナーを見る", href: "/samples/banners/totonou/" },
  },
  {
    slug: "noto-meguri",
    name: "のとめぐり",
    industry: "観光",
    type: "写真ギャラリーサイト（フレームワークなし）",
    brief: "能登を訪れたことのない方に、写真を通して「行ってみたい」と感じてもらいたい。",
    points:
      "写真15点を軽量なAVIF・WebP形式で配信し、表示速度を保っています。拡大表示はキーボード操作とスワイプに対応し、読み込み中に画面がずれないよう写真の枠を先に確保しています。",
    keywords: ["画像の最適化", "ライトボックス", "CLS対策", "スワイプ操作"],
    stack: ["Astro", "JavaScript", "CSS（BEM）"],
    result: "Lighthouse（モバイル）：Performance 100 / Accessibility 100",
    ai: "原稿の作成とコーディングにClaudeを使用しました。AIで生成した画像は使っていません。",
    image: notoMeguri,
    credit: "写真：©石川県観光連盟",
  },
];

// 並びは番号順ではない。対にして見せる totonou と apot を隣に置く
export const banners: BannerWork[] = [
  {
    slug: "totonou",
    industry: "出張整体",
    title: ["1つの", "訴求を", "3つの", "テイストで"],
    summary: "サイトに合わせた案、落ち着いた案、目を引く案の3パターンを制作しました。",
    method: "AIで画像を生成",
    cover: "totonou-p01-site-1080x1080",
  },
  {
    slug: "apot",
    industry: "予約管理サービス",
    title: ["デザインは", "そのまま、", "訴求だけを", "3通りに"],
    summary: "「時間」「価格」「予約の取りこぼし」の3つの訴求で、広告の反応を比べられるようにしました。",
    method: "AIで図形から作成",
    cover: "apot-p01-time-1080x1080",
  },
  {
    slug: "minamo",
    industry: "ネイルサロン",
    title: ["季節ごとに", "展開する", "シリーズ"],
    summary: "写真の色合いが季節で変わっても、ひと目で同じお店の告知だと分かるデザインです。",
    method: "AIで画像を生成",
    cover: "minamo-p01-spring-1080x1080",
  },
  {
    slug: "nanairo",
    industry: "美容室チェーン",
    title: ["本部の", "ブランドルールに", "沿った制作"],
    summary: "使える色は3色のみという条件の中で、割引が目に留まるよう工夫しました。",
    method: "AIで図形から作成",
    cover: "nanairo-p01-feed-1080x1080",
  },
  {
    slug: "saigawa",
    industry: "運送会社の求人",
    title: ["9項目の", "募集条件を", "見やすく整理"],
    summary: "全項目を載せた案と、3項目に絞った案の2パターンです。",
    method: "案により異なる",
    cover: "saigawa-p02-focus-1080x1080",
  },
  {
    slug: "kuraf",
    industry: "雑貨のネットショップ",
    title: ["1つの", "セールを", "4サイズに", "展開"],
    summary: "細長い広告枠でも、割引率がまず目に入るようにしています。",
    method: "案により異なる",
    cover: "kuraf-p02-instagram-1080x1080",
  },
  {
    slug: "otonowa",
    industry: "音楽教室",
    title: ["写真素材が", "なくても", "作れる", "バナー"],
    summary: "イラストを図形だけで描き起こし、2つのサイズで同じ絵を使っています。",
    method: "AIで図形から作成",
    cover: "otonowa-p02-instagram-1080x1080",
  },
  {
    slug: "rokuto",
    industry: "ラーメン店",
    title: ["料理写真を", "主役にした", "バナー"],
    summary: "写真を大きく使いながら、価格や営業時間もはっきり読めるようにしました。",
    method: "案により異なる",
    cover: "rokuto-p02-feed-1080x1080",
  },
];
