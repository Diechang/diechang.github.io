// ポートフォリオ本体で共通のライトボックス。本体で画像を拡大表示するときは、すべてこれを使う（ページごとに作り直さない）。
// サンプルサイト（src/pages/samples/<slug>/）は、それぞれの中で完結させるので使わない。
// ここで持つのは動きだけで、見た目は使う側のコンポーネントに書く。
//
// 横スクロールの吸着（scroll-snap）で並べるので、スワイプはブラウザの動きをそのまま使う。
// フォーカスの閉じ込め・Esc・閉じた後にフォーカスを戻す動きは <dialog> の標準に任せる。外部ライブラリは使わない。
//
// 必要なマークアップ：
//   [data-lightbox="ID"]        押すと開く要素（a か button）。a なら、JavaScript が動かないときはリンク先が開く
//   dialog[data-lightbox-dialog]
//     [data-lightbox-track]     横スクロールの枠。overflow-x: auto / scroll-snap-type: x mandatory を付ける
//       [data-lightbox-slide="ID"]  1枚ぶん。幅は枠の100%。data-caption があれば説明として出す
//     [data-lightbox-move="-1 | 1"] / [data-lightbox-close]
//     [data-lightbox-count] / [data-lightbox-text]  何枚目か・説明（なくてもよい）

export function setupLightbox() {
  const dialog = document.querySelector<HTMLDialogElement>("dialog[data-lightbox-dialog]");
  const track = dialog?.querySelector<HTMLElement>("[data-lightbox-track]");
  if (!dialog || !track) return;

  const slides = [...track.querySelectorAll<HTMLElement>("[data-lightbox-slide]")];
  const count = dialog.querySelector<HTMLElement>("[data-lightbox-count]");
  const text = dialog.querySelector<HTMLElement>("[data-lightbox-text]");
  const moves = [...dialog.querySelectorAll<HTMLButtonElement>("[data-lightbox-move]")];
  let current = 0;

  const show = (index: number) => {
    current = Math.min(Math.max(index, 0), slides.length - 1);
    if (count) count.textContent = String(current + 1);
    if (text) text.textContent = slides[current].dataset.caption ?? "";
    // disabled にするとフォーカスが外れて矢印キーが効かなくなるので、aria-disabled にする
    moves.forEach((button) => {
      const next = current + Number(button.dataset.lightboxMove);
      button.setAttribute("aria-disabled", String(next < 0 || next >= slides.length));
    });
  };

  const scroll = (behavior: ScrollBehavior) =>
    track.scrollTo({ left: current * track.clientWidth, behavior });

  const move = (step: number) => {
    const next = current + step;
    if (next < 0 || next >= slides.length) return;
    show(next);
    scroll(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
  };

  document.addEventListener("click", (event) => {
    const trigger = (event.target as Element).closest<HTMLElement>("[data-lightbox]");
    // 新しいタブで開く操作は、リンクの動きに任せる
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const index = slides.findIndex((slide) => slide.dataset.lightboxSlide === trigger.dataset.lightbox);
    if (index < 0) return;
    event.preventDefault();
    show(index);
    dialog.showModal();
    // 開いている間は、後ろのページを動かさない
    document.documentElement.style.overflow = "hidden";
    scroll("instant");
  });
  dialog.addEventListener("close", () => {
    document.documentElement.style.overflow = "";
  });

  // スワイプで動かしたときは、止まった位置から何枚目かを求める
  let timer = 0;
  track.addEventListener("scroll", () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (dialog.open) show(Math.round(track.scrollLeft / track.clientWidth));
    }, 120);
  });
  // 画面の向きを変えたときも、同じ1枚を表示し続ける
  window.addEventListener("resize", () => dialog.open && scroll("instant"));

  moves.forEach((button) =>
    button.addEventListener("click", () => move(Number(button.dataset.lightboxMove))),
  );
  dialog.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    move(step);
  });
  dialog.querySelector("[data-lightbox-close]")?.addEventListener("click", () => dialog.close());
  // 画像の外側を押しても閉じる
  slides.forEach((slide) =>
    slide.addEventListener("click", (event) => event.target === slide && dialog.close()),
  );
}
