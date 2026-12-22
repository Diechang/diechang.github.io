import { useEffect, useState } from "react";

type Props = {
  /** 追従バーに出す価格の文言 */
  priceLabel: string;
  /** 監視するヒーロー内CTAのID */
  heroCtaId: string;
  /** 監視する予約フォームのID */
  formId: string;
};

/**
 * スマートフォン向けの追従CTA。
 *
 * 出す条件は「ヒーローのCTAが画面外」かつ「予約フォームが画面外」。
 * - ヒーローのCTAが見えている間に追従バーを出すと、同じボタンが二重に並んで邪魔になる
 * - フォームに着いた人にはもう要らない。隠さないとフォームの最下部を覆う
 *
 * スクロールイベントではなく IntersectionObserver を使う。
 * スクロールごとに位置を計算しないので、指で送っている間も重くならない。
 */
export default function StickyCta({ priceLabel, heroCtaId, formId }: Props) {
  const [heroVisible, setHeroVisible] = useState(true);
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(heroCtaId);
    const form = document.getElementById(formId);
    const observers: IntersectionObserver[] = [];

    if (hero) {
      const o = new IntersectionObserver(
        ([entry]) => setHeroVisible(entry.isIntersecting),
        { threshold: 0 },
      );
      o.observe(hero);
      observers.push(o);
    } else {
      // 監視対象が無い場合は「見えていない」扱いにして、バーが出ないままにならないようにする
      setHeroVisible(false);
    }

    if (form) {
      const o = new IntersectionObserver(
        ([entry]) => setFormVisible(entry.isIntersecting),
        { threshold: 0 },
      );
      o.observe(form);
      observers.push(o);
    }

    return () => observers.forEach((o) => o.disconnect());
  }, [heroCtaId, formId]);

  const shown = !heroVisible && !formVisible;

  return (
    <div className="sticky-cta" hidden={!shown}>
      <p className="sticky-cta__price">{priceLabel}</p>
      <a className="button button--cta sticky-cta__button" href={`#${formId}`} data-cta="sticky">
        予約する
      </a>
    </div>
  );
}
