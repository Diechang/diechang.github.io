<script setup lang="ts">
/**
 * お品書き。
 *
 * 品目と価格は data.json にあり、このコンポーネントは表示と絞り込みだけを持つ。
 * 文言とロジックを分けておくと、店主が data.json の1ファイルだけで更新できる。
 *
 * 季節の切り替えはタブ（role="tablist"）。矢印キーでも動かせるようにしてある。
 * 初期値は Astro から渡される initialSeason（ビルド時の季節）で、
 * マウント後に実際の「今の季節」で上書きする。
 * サーバーとクライアントで初期状態を一致させないとハイドレーションがずれるため、
 * new Date() をそのまま初期値に使わない。
 */
import { computed, onMounted, ref } from "vue";

type MenuItem = {
  name: string;
  price: number;
  note?: string;
  /** 省略時は通年。["summer"] のように書くとその季節だけ出す */
  seasons?: string[];
  soldOut?: boolean;
};

type MenuGroup = {
  group: string;
  items: MenuItem[];
};

type Season = {
  id: string;
  label: string;
  months: number[];
};

const props = defineProps<{
  groups: MenuGroup[];
  seasons: Season[];
  note?: string;
  initialSeason: string;
  timeZone: string;
}>();

const current = ref(props.initialSeason);

onMounted(() => {
  // 店は金沢にあるので、閲覧者の端末のタイムゾーンではなく日本時間で季節を決める
  const month = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: props.timeZone,
      month: "numeric",
    }).format(new Date()),
  );
  const hit = props.seasons.find((season) => season.months.includes(month));
  if (hit) current.value = hit.id;
});

const isShown = (item: MenuItem) =>
  !item.seasons || item.seasons.includes(current.value);

const currentLabel = computed(
  () => props.seasons.find((season) => season.id === current.value)?.label ?? "",
);

const tabId = (id: string) => `menu-tab-${id}`;

const formatPrice = (price: number) => price.toLocaleString("ja-JP");

/** 矢印キーでタブを移動する。フォーカスと選択を一緒に動かす */
const onKeydown = (event: KeyboardEvent, index: number) => {
  const keys: Record<string, number> = {
    ArrowRight: 1,
    ArrowLeft: -1,
    ArrowDown: 1,
    ArrowUp: -1,
  };
  let next: number | null = null;
  if (event.key in keys) next = index + keys[event.key];
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = props.seasons.length - 1;
  if (next === null) return;

  event.preventDefault();
  const length = props.seasons.length;
  const target = (next + length) % length;
  current.value = props.seasons[target].id;
  // タブの並びはDOMの並びと同じなので、親から拾って移動先にフォーカスを渡す
  const tablist = (event.currentTarget as HTMLElement).parentElement;
  tablist?.querySelectorAll("button")[target]?.focus();
};
</script>

<template>
  <div class="menu">
    <div class="menu__switch" role="tablist" aria-label="季節でお品書きを切り替える">
      <button
        v-for="(season, index) in seasons"
        :key="season.id"
        :id="tabId(season.id)"
        class="menu__tab"
        type="button"
        role="tab"
        :aria-selected="current === season.id"
        :tabindex="current === season.id ? 0 : -1"
        aria-controls="menu-panel"
        @click="current = season.id"
        @keydown="onKeydown($event, index)"
      >
        {{ season.label }}
      </button>
    </div>

    <div
      class="menu__panel"
      id="menu-panel"
      role="tabpanel"
      :aria-labelledby="tabId(current)"
    >
      <section
        v-for="group in groups"
        :key="group.group"
        class="menu__group"
      >
        <h3 class="menu__group-title">{{ group.group }}</h3>
        <ul class="menu__list">
          <li
            v-for="item in group.items"
            :key="item.name"
            class="menu__item"
            :hidden="!isShown(item)"
          >
            <div class="menu__line">
              <span class="menu__name">{{ item.name }}</span>
              <!-- 季節の札は品名と同じ行に置く。下の行に落とすと罫に埋もれる -->
              <span v-if="item.seasons" class="menu__tag">{{ currentLabel }}の品</span>
              <span class="menu__rule" aria-hidden="true"></span>
              <span class="menu__price">{{ formatPrice(item.price) }}<span class="menu__yen">円</span></span>
            </div>
            <p v-if="item.note" class="menu__note">{{ item.note }}</p>
            <p v-if="item.soldOut" class="menu__soldout">本日は売り切れました</p>
          </li>
        </ul>
      </section>
    </div>

    <p v-if="note" class="menu__caution">{{ note }}</p>
  </div>
</template>
