// @ts-check
import { defineConfig } from 'astro/config';

import tailwind from '@astrojs/tailwind';
// サンプル「ととのう整体」のフォーム・FAQ・追従CTAをアイランドとして動かすために追加。
// ページ全体をSPAにはしない。
import react from '@astrojs/react';
// サンプル「煎茶と甘味 かなや」のお品書きと営業時間の判定をアイランドとして動かすために追加。
// React（ととのう整体）と併存させる。どちらもページ全体をSPAにはしない。
import vue from '@astrojs/vue';

// https://astro.build/config
export default defineConfig({
  site: 'https://diechang.github.io',
  integrations: [tailwind(), react(), vue()],
});