import { useEffect, useRef, useState } from "react";

/** 出張エリアの選択肢。料金表の出張費と対応させている */
const AREAS = ["金沢市内", "野々市市", "白山市", "その他"] as const;

/** 気になっている部位（複数選択） */
const PARTS = ["肩", "首", "腰", "背中", "脚", "その他"] as const;

/** 希望日時は第1〜第3まで受け取る */
const WISH_KEYS = ["wish1", "wish2", "wish3"] as const;
type WishKey = (typeof WISH_KEYS)[number];

const WISH_LABELS: Record<WishKey, string> = {
  wish1: "第1希望",
  wish2: "第2希望",
  wish3: "第3希望",
};

type FieldKey = "name" | "contact" | "area" | WishKey;

type Values = {
  name: string;
  contact: string;
  area: string;
  wish1: string;
  wish2: string;
  wish3: string;
  parts: string[];
  message: string;
};

type Errors = Partial<Record<FieldKey, string>>;

const INITIAL: Values = {
  name: "",
  contact: "",
  area: "",
  wish1: "",
  wish2: "",
  wish3: "",
  parts: [],
  message: "",
};

/** 入力順。エラー時に最初の項目へ移動するのに使う */
const FIELD_ORDER: FieldKey[] = ["name", "contact", "area", "wish1", "wish2", "wish3"];

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

/** 日本の電話番号。ハイフン・丸括弧・空白は入力されうるので取り除いてから見る */
const isPhone = (value: string) => /^0\d{9,10}$/.test(value.replace(/[-()\s]/g, ""));

/**
 * 1項目ぶんの検証。空欄・形式・日時の整合をここに集約する。
 * フォーム全体の検証も、送信時にこの関数を項目数ぶん回して組み立てる。
 */
function validateField(key: FieldKey, values: Values, now: Date): string | undefined {
  if (key === "name") {
    if (!values.name.trim()) return "お名前をご記入ください。";
    return undefined;
  }

  if (key === "contact") {
    const value = values.contact.trim();
    if (!value) return "メールアドレスまたは電話番号をご記入ください。";
    if (!isEmail(value) && !isPhone(value)) {
      return "メールアドレスまたは電話番号の形式でご記入ください。例：name@example.com / 090-1234-5678";
    }
    return undefined;
  }

  if (key === "area") {
    if (!values.area) return "ご希望のエリアをお選びください。";
    return undefined;
  }

  // ここから希望日時。必須・過去日時・重複の3つを見る
  const value = values[key];
  if (!value) return `${WISH_LABELS[key]}の日時をお選びください。`;

  const picked = new Date(value);
  if (Number.isNaN(picked.getTime())) {
    return `${WISH_LABELS[key]}の日時が正しく読み取れません。`;
  }
  if (picked.getTime() <= now.getTime()) {
    return `${WISH_LABELS[key]}に過去の日時が入っています。`;
  }

  const duplicated = WISH_KEYS.filter((k) => k !== key && values[k] === value);
  if (duplicated.length > 0) {
    const others = duplicated.map((k) => WISH_LABELS[k]).join("・");
    return `${others}と同じ日時です。別の日時をお選びください。`;
  }

  return undefined;
}

/**
 * 予約フォーム。
 *
 * ライブラリを使わずに書いている。項目が8つで、依存を足すほどの規模ではないため。
 * エラーは項目の直下に日本語で出し、aria-invalid / aria-describedby で支援技術にも同じ内容を渡す。
 *
 * 検証のタイミングは「一度でも触れた項目は入力中も、それ以外は送信時に」。
 * 入力し始めた直後に赤を出すと、まだ書き終えていない人を急かすことになる。
 */
export default function ReservationForm() {
  const [values, setValues] = useState<Values>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  /** datetime-local の下限。サーバー側の描画時刻とずれないよう、マウント後に入れる */
  const [minDateTime, setMinDateTime] = useState("");

  const fieldRefs = useRef<Partial<Record<FieldKey, HTMLElement | null>>>({});
  const doneRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    setMinDateTime(now.toISOString().slice(0, 16));
  }, []);

  // 送信後は完了パネルへ移動する。見出しを読み上げさせたいのでフォーカスも移す
  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  /**
   * 触れたことのある項目すべてを検証し直す。
   * 変更された項目だけを見ると、希望日時の重複エラーが消えない。
   * 第2希望を直しても「第2希望と同じ日時です」が第1希望に残ってしまう。
   */
  const revalidateTouched = (nextValues: Values, nextTouched = touched) => {
    const now = new Date();
    const nextErrors: Errors = {};
    for (const field of FIELD_ORDER) {
      if (nextTouched[field]) nextErrors[field] = validateField(field, nextValues, now);
    }
    setErrors(nextErrors);
  };

  const update = (key: keyof Values, value: string | string[]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    revalidateTouched(next);
  };

  const handleBlur = (key: FieldKey) => {
    const nextTouched = { ...touched, [key]: true };
    setTouched(nextTouched);
    revalidateTouched(values, nextTouched);
  };

  const togglePart = (part: string) => {
    const next = values.parts.includes(part)
      ? values.parts.filter((p) => p !== part)
      : [...values.parts, part];
    update("parts", next);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const now = new Date();
    const nextErrors: Errors = {};
    for (const key of FIELD_ORDER) {
      const message = validateField(key, values, now);
      if (message) nextErrors[key] = message;
    }
    setErrors(nextErrors);
    setTouched(Object.fromEntries(FIELD_ORDER.map((k) => [k, true])));

    const firstInvalid = FIELD_ORDER.find((key) => nextErrors[key]);
    if (firstInvalid) {
      // エラーの一覧を上に出すのではなく、最初の項目へ移動する。
      // 項目数が少ないので、直下のメッセージを読みながら上から直せる
      fieldRefs.current[firstInvalid]?.focus();
      return;
    }

    setSending(true);
    // サンプルのため送信先はない。実案件ではここでフォームサービスへPOSTする
    window.setTimeout(() => {
      setSending(false);
      setSent(true);
    }, 600);
  };

  if (sent) {
    return (
      <div className="form-done" tabIndex={-1} ref={doneRef}>
        <h3 className="form-done__title">送信を受け付けました</h3>
        <p className="form-done__text">
          24時間以内にご返信します。返信がない場合はお手数ですがLINEからご連絡ください。
        </p>
        <p className="form-done__note">
          ※ これは架空クライアント向けのサンプルです。入力内容はどこにも送信されていません。
        </p>
      </div>
    );
  }

  /** 項目の aria-describedby を組み立てる。補足とエラーの両方を指す */
  const describedBy = (key: FieldKey, hasHint: boolean) =>
    [hasHint ? `${key}-hint` : null, errors[key] ? `${key}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    // ブラウザ既定の吹き出しは文面を揃えられないので止め、検証は自前で行う
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form__field">
        <label className="form__label" htmlFor="name">
          お名前
          <span className="form__required">必須</span>
        </label>
        <input
          className="form__input"
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describedBy("name", false)}
          ref={(el) => {
            fieldRefs.current.name = el;
          }}
          onChange={(e) => update("name", e.target.value)}
          onBlur={() => handleBlur("name")}
        />
        {errors.name && (
          <p className="form__error" id="name-error">
            {errors.name}
          </p>
        )}
      </div>

      <div className="form__field">
        <label className="form__label" htmlFor="contact">
          ご連絡先
          <span className="form__required">必須</span>
        </label>
        <p className="form__hint" id="contact-hint">
          メールアドレスまたは電話番号。ご返信しやすいほうをご記入ください。
        </p>
        <input
          className="form__input"
          id="contact"
          name="contact"
          type="text"
          inputMode="email"
          autoComplete="email"
          value={values.contact}
          aria-invalid={errors.contact ? true : undefined}
          aria-describedby={describedBy("contact", true)}
          ref={(el) => {
            fieldRefs.current.contact = el;
          }}
          onChange={(e) => update("contact", e.target.value)}
          onBlur={() => handleBlur("contact")}
        />
        {errors.contact && (
          <p className="form__error" id="contact-error">
            {errors.contact}
          </p>
        )}
      </div>

      <div className="form__field">
        <label className="form__label" htmlFor="area">
          ご希望エリア
          <span className="form__required">必須</span>
        </label>
        <p className="form__hint" id="area-hint">
          金沢市内は出張費無料、野々市市・白山市は +1,100円です。
        </p>
        <select
          className="form__select"
          id="area"
          name="area"
          value={values.area}
          aria-invalid={errors.area ? true : undefined}
          aria-describedby={describedBy("area", true)}
          ref={(el) => {
            fieldRefs.current.area = el;
          }}
          onChange={(e) => update("area", e.target.value)}
          onBlur={() => handleBlur("area")}
        >
          <option value="">選択してください</option>
          {AREAS.map((area) => (
            <option value={area} key={area}>
              {area}
            </option>
          ))}
        </select>
        {errors.area && (
          <p className="form__error" id="area-error">
            {errors.area}
          </p>
        )}
      </div>

      <fieldset className="form__fieldset">
        <legend className="form__legend">
          ご希望日時
          <span className="form__required">必須</span>
        </legend>
        <p className="form__hint">
          第3希望までお知らせください。当日中に折り返しご返信します。
        </p>
        {WISH_KEYS.map((key) => (
          <div className="form__field" key={key}>
            <label className="form__label form__label--sub" htmlFor={key}>
              {WISH_LABELS[key]}
            </label>
            <input
              className="form__input"
              id={key}
              name={key}
              type="datetime-local"
              min={minDateTime || undefined}
              value={values[key]}
              aria-invalid={errors[key] ? true : undefined}
              aria-describedby={describedBy(key, false)}
              ref={(el) => {
                fieldRefs.current[key] = el;
              }}
              onChange={(e) => update(key, e.target.value)}
              onBlur={() => handleBlur(key)}
            />
            {errors[key] && (
              <p className="form__error" id={`${key}-error`}>
                {errors[key]}
              </p>
            )}
          </div>
        ))}
      </fieldset>

      <fieldset className="form__fieldset">
        <legend className="form__legend">気になっている部位</legend>
        <p className="form__hint">あてはまるものをお選びください（複数可）。</p>
        <ul className="form__choices">
          {PARTS.map((part) => (
            <li className="form__choice" key={part}>
              <input
                className="form__checkbox"
                id={`part-${part}`}
                type="checkbox"
                name="parts"
                value={part}
                checked={values.parts.includes(part)}
                onChange={() => togglePart(part)}
              />
              <label className="form__choice-label" htmlFor={`part-${part}`}>
                {part}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <div className="form__field">
        <label className="form__label" htmlFor="message">
          ご質問・ご要望
          <span className="form__optional">任意</span>
        </label>
        <textarea
          className="form__textarea"
          id="message"
          name="message"
          rows={5}
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
        />
      </div>

      <button className="button button--cta form__submit" type="submit" data-cta="footer" disabled={sending}>
        {sending ? "送信中…" : "送信する"}
      </button>

      <p className="form__note">
        24時間以内にご返信します。返信がない場合はお手数ですがLINEからご連絡ください。
      </p>
    </form>
  );
}
