# 写真クレジット — ととのう整体（サンプル制作事例）

> **架空クライアント向けのサンプル制作物です。** 実在するサロン・施術者ではありません。

## 出典

[Pexels](https://www.pexels.com/)（Pexels ライセンス）

## 利用条件（Pexels ライセンスより）

| 項目 | 内容 |
|---|---|
| 費用 | 無料 |
| 商用利用 | 可 |
| クレジット表記 | **不要**（推奨されているだけ） |
| 加工 | 可（トリミング・圧縮・フォーマット変換を行う） |
| ダウンロード | 必要（ホットリンクはせず、自サーバーに配置する） |
| 禁止 | 無加工のまま再配布・販売すること／他のストックサイトへの再掲／写っている人物が商品やサービスを推奨しているように見せること／写っている人物を不名誉に見せること |

表記義務はないが、**出典をこのファイルに記録して追跡できる状態にしておく**。サイト側には表記しない。

### この案件で特に効いてくる条項

Pexels ライセンスは「**写っている人物が商品・サービスを推奨しているように見せること**」を禁じている。架空の店舗のLPに人物写真を使うと、この条項に触れやすい。

本案件はブリーフの段階で **顔が写らない構図のみを使う** と決めているため、この問題が構造的に起きない。実在の人物を架空の施術者・架空の利用者として紹介することにならず、モデルリリースの範囲も問題にならない。下記5点はすべて、顔が判別できないことを実画像で確認済み。

## 使用写真一覧（5点・確定）

全点を実画像で確認済み。顔が判別できるものは1点もない。

| # | 用途 | ファイル名 | Pexels ID | 撮影者 | 配置時の実寸 | 原寸 | 詳細ページ |
|---|---|---|---|---|---|---|---|
| 1 | ヒーロー | `hero-treatment.jpg` | 5473215 | Ryutaro Tsukata | 2400×1600 | 5472×3648 | [detail](https://www.pexels.com/photo/crop-masseur-preparing-client-for-spine-treatment-5473215/) |
| 2 | 施術の手元（流れ3） | `step-treatment-hands.jpg` | 5473176 | Ryutaro Tsukata | 2400×1600 | 5472×3648 | [detail](https://www.pexels.com/photo/person-in-white-t-shirt-5473176/) |
| 3 | 施術者紹介 | `profile-hands.jpg` | 5473186 | Ryutaro Tsukata | 1600×2400（縦） | 3648×5472 | [detail](https://www.pexels.com/photo/man-doing-massage-for-client-in-salon-5473186/) |
| 4 | セルフケア（流れ4） | `step-selfcare.jpg` | 8406469 | Los Muertos Crew | 2400×1610 | 5964×4000 | [detail](https://www.pexels.com/photo/a-back-view-of-a-woman-in-gray-sweater-stretching-her-arms-in-the-morning-8406469/) |
| 5 | 室内の雰囲気 | `room-interior.jpg` | 6890395 | Max Vakhtbovych | 2400×1602 | 7360×4912 | [detail](https://www.pexels.com/photo/modern-studio-apartment-with-white-furniture-and-mirror-in-sunlight-6890395/) |

原寸（5000〜7000px）は制作に不要なので、長辺 2400px に縮小した版をダウンロードして原本としている。Web用の最適化は実装時に `astro:assets` で行う。

### 各点の内容と採用理由

1. **`hero-treatment.jpg`** — グレーのニットの施術者が、白いTシャツを着た人の肩〜肩甲骨に手を当てている。顔なし。服を着たままの施術で、オイルマッサージにもスパにも見えない。ブリーフの「医療っぽくしすぎず、スピリチュアルにもしない」に合う
2. **`step-treatment-hands.jpg`** — うつ伏せの人の後頭部〜首に手を添えている。顔なし。訴求の中心である「肩と首の重さ」に直接対応する
3. **`profile-hands.jpg`** — 施術者の手元のクローズアップ。縦位置。**原本の上端に施術者の顎が入っているので、実装時に上部をトリミングして外すこと**
4. **`step-selfcare.jpg`** — 後ろ姿で首のストレッチ。顔なし。スポーツウェアではなくスウェットなので、ジム的にならず「自宅でできるセルフケア」として読める。背景が無地の壁で、テキストを乗せる余白がある
5. **`room-interior.jpg`** — 無人の明るい部屋。床が空いていて、「2畳ほどのスペースがあれば施術できます」という原稿を視覚で裏づける

### 1〜3 を同一撮影者で揃えた理由

施術シーン3点は Ryutaro Tsukata 氏（東京在住）の同一シリーズから選んでいる。光・内装・服装・施術者が全点で一致するため、別々のストック写真を並べたときの継ぎ接ぎ感が出ない。日本の施術院で撮られているので、金沢の出張整体という設定とも齟齬がない。

4・5 は撮影者が異なるが、いずれも**自然光・白〜ベージュの明度が高い画面**という選定基準で揃えているため、1〜3 と並べても浮かない。

### 選定で外したもの

| 外した対象 | 理由 |
|---|---|
| Unsplash / Pexels の「massage」検索上位の大半 | オイルマッサージ・裸の背中・薄暗いスパ風。ブリーフの「明るく清潔感のあるものに統一」「リラクゼーション寄りにしない」に反する |
| `physiotherapy` 系の検索結果 | キネシオテープ・リハビリ機器・白衣が写り、医療機関に見える。医療広告ガイドラインへの配慮という方針と逆行する |
| Ryutaro Tsukata 氏の鍼の写真（5473178・5473180 ほか） | 鍼は整体とは別の施術。原稿にない施術内容を写真で示すことになる |
| Ryutaro Tsukata 氏の引きの1枚（5473177） | 折りたたみベッドが写っていて出張整体の説明に最適だが、**施術を受けている人の顔が小さく写っている**ため、顔なしの方針に合わせて見送った |
| Yan Krukau 氏のシリーズ（5793807 ほか） | 明るく顔も写らないが、1〜3 を同一撮影者で揃える方針を優先した |

### 差し替え候補

採用分に不足が出た場合の控え。いずれも顔なしを確認済み。

| 用途 | Pexels ID | 撮影者 | 詳細ページ |
|---|---|---|---|
| 施術シーン（手首・前腕） | 5473223 | Ryutaro Tsukata | [detail](https://www.pexels.com/photo/crop-chiropractor-massaging-hand-of-patient-5473223/) |
| 施術シーン（腕） | 5473179 | Ryutaro Tsukata | [detail](https://www.pexels.com/photo/man-doing-massage-to-patient-lying-on-couch-5473179/) |
| 施術の手元（白シャツの背中） | 5793807 | Yan Krukau | [detail](https://www.pexels.com/photo/close-up-of-a-person-getting-a-massage-5793807/) |
| セルフケア（後ろ姿・伸び） | 7594200 | — | [detail](https://www.pexels.com/photo/a-man-doing-stretching-7594200/) |
| 室内（和室寄り・床が広い） | 10421514 | — | [detail](https://www.pexels.com/photo/a-room-with-minimalist-interior-10421514/) |
