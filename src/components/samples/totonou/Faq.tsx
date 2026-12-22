import { useEffect, useState } from "react";

export type FaqItem = {
  /** URLハッシュに使うID。`#faq-bed` のように指定して特定の項目を開ける */
  id: string;
  question: string;
  /** 段落の配列。改行ではなく段落で渡し、マークアップ側で <p> に分ける */
  answer: string[];
};

type Props = {
  items: FaqItem[];
};

/**
 * よくある質問のアコーディオン。
 *
 * <details>/<summary> で足りる要件を超えているため React で持っている。
 * - 1つ開いたら他を閉じる（<details> 単体では name 属性が必要で、対応ブラウザが限られる）
 * - URLハッシュで特定の項目を開く（広告やメールから「キャンセルについて」へ直接飛ばせる）
 *
 * 開閉状態は aria-expanded と hidden 属性で表す。Modifier クラスを使わないのは、
 * 属性にしておけばスクリーンリーダーにも同じ状態が伝わるため。
 */
export default function Faq({ items }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);

  // URLハッシュに対応する項目を開く。読み込み時と、戻る/進むの両方で効かせる
  useEffect(() => {
    const syncWithHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (items.some((item) => item.id === hash)) {
        setOpenId(hash);
      }
    };
    syncWithHash();
    window.addEventListener("hashchange", syncWithHash);
    return () => window.removeEventListener("hashchange", syncWithHash);
  }, [items]);

  const toggle = (id: string) => {
    const next = openId === id ? null : id;
    setOpenId(next);
    // 開いた項目をURLに残す。履歴は増やさない（戻るボタンがFAQの開閉で埋まらないように）
    if (next) {
      history.replaceState(null, "", `#${next}`);
    } else {
      history.replaceState(null, "", window.location.pathname);
    }
  };

  return (
    <ul className="faq__list">
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <li className="faq__item" key={item.id} id={item.id}>
            <h3 className="faq__heading">
              <button
                className="faq__question"
                type="button"
                aria-expanded={open}
                aria-controls={`${item.id}-answer`}
                onClick={() => toggle(item.id)}
              >
                <span className="faq__question-text">{item.question}</span>
                <span className="faq__mark" aria-hidden="true" />
              </button>
            </h3>
            <div className="faq__answer" id={`${item.id}-answer`} hidden={!open}>
              {item.answer.map((paragraph) => (
                <p className="faq__text" key={paragraph}>
                  {paragraph}
                </p>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
