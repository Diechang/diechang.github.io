<script setup lang="ts">
/**
 * 営業時間の判定。
 *
 * 「営業時間が分からない」という問い合わせを減らすのがこのサイトの目的なので、
 * 営業時間を書くだけでなく、**いま開いているか**を出す。
 *
 * 判定は必ずクライアント側で行う。静的サイトなので、サーバー側（＝ビルド時）に
 * 判定すると「本日営業中」が焼き付いて、翌日以降は嘘になる。
 * 初期値を null にして、マウント後に初めて今日の状態を出す。これでハイドレーションもずれない。
 * null のあいだは通常の営業時間を出しておく。JSが動かない環境でも営業時間は読めるし、
 * 中身が空の島は高さを持たず client:visible の監視に引っかからない（実機で踏んだ）。
 *
 * 時刻は閲覧者の端末のタイムゾーンではなく、店のある日本時間で計算する。
 * 海外から見ている人に「営業中」と誤って出さないため。
 */
import { computed, onMounted, ref } from "vue";

type Hours = {
  timeZone: string;
  open: string;
  close: string;
  lastOrder: string;
  lastOrderLabel: string;
  /** 0=日 1=月 2=火 3=水 4=木 5=金 6=土 */
  closedWeekdays: number[];
  /** "2026-05-03" の形式。臨時休業 */
  closedDates: string[];
  closedNote?: string;
};

const props = defineProps<{
  hours: Hours;
  /** badge = ファーストビュー用の1行 / detail = アクセス欄用 */
  variant?: "badge" | "detail";
}>();

type State = "open" | "last-order" | "before" | "after" | "holiday";

const state = ref<State | null>(null);
const headline = ref("");
const detail = ref("");

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

/** 判定が付く前に出しておく、曜日によらない営業時間 */
const fallbackHeadline = computed(
  () => `${props.hours.open}–${props.hours.close}`,
);
const fallbackDetail = computed(() => {
  const days = props.hours.closedWeekdays
    .map((day) => `${WEEKDAYS[day]}曜`)
    .join("・");
  return days ? `${days}定休` : "";
});

const toMinutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

const isHoliday = (date: string, weekday: number) =>
  props.hours.closedWeekdays.includes(weekday) ||
  props.hours.closedDates.includes(date);

/** 次に開く日を探す。全部定休日という設定ミスで無限ループしないよう7日で打ち切る */
const findNextOpen = (date: string, weekday: number) => {
  for (let i = 1; i <= 7; i += 1) {
    const next = new Date(`${date}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + i);
    const nextDate = next.toISOString().slice(0, 10);
    const nextWeekday = next.getUTCDay();
    if (!isHoliday(nextDate, nextWeekday)) {
      return `${WEEKDAYS[nextWeekday]}曜日`;
    }
  }
  return null;
};

onMounted(() => {
  const now = new Date();
  const { timeZone, open, close, lastOrder } = props.hours;

  // en-CA は YYYY-MM-DD で返る。日本時間の「今日」を文字列で取る
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  // 日付文字列をUTCとして読み直すと、端末のタイムゾーンに関係なく曜日が取れる
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();

  const nowMinutes = toMinutes(time);
  const nextOpen = findNextOpen(date, weekday);
  const nextOpenText = nextOpen ? `次は${nextOpen}の${open}から開きます` : "";

  if (isHoliday(date, weekday)) {
    state.value = "holiday";
    headline.value = "本日は定休日です";
    detail.value = nextOpenText;
    return;
  }
  if (nowMinutes < toMinutes(open)) {
    state.value = "before";
    headline.value = `本日は ${open} から`;
    detail.value = `${close} まで（${props.hours.lastOrderLabel} ${lastOrder}）`;
    return;
  }
  if (nowMinutes < toMinutes(lastOrder)) {
    state.value = "open";
    headline.value = "本日 営業中";
    detail.value = `${close} まで（${props.hours.lastOrderLabel} ${lastOrder}）`;
    return;
  }
  if (nowMinutes < toMinutes(close)) {
    state.value = "last-order";
    headline.value = "本日 営業中";
    detail.value = `${props.hours.lastOrderLabel}（${lastOrder}）は過ぎました`;
    return;
  }
  state.value = "after";
  headline.value = "本日の営業は終わりました";
  detail.value = nextOpenText;
});
</script>

<template>
  <p
    class="shop-status"
    :class="variant === 'badge' ? 'shop-status--badge' : 'shop-status--detail'"
    :data-state="state ?? 'unknown'"
    aria-live="polite"
  >
    <span class="shop-status__mark" aria-hidden="true"></span>
    <span class="shop-status__headline">{{ state ? headline : fallbackHeadline }}</span>
    <span class="shop-status__detail">{{ state ? detail : fallbackDetail }}</span>
  </p>
</template>
