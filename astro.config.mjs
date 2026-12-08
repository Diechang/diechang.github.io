// @ts-check
import { defineConfig } from 'astro/config';

import tailwind from '@astrojs/tailwind';
// サンプル「ととのう整体」のフォーム・FAQ・追従CTAをアイランドとして動かすために追加。
// ページ全体をSPAにはしない。
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: 'https://diechang.github.io',
  integrations: [tailwind(), react()],
});