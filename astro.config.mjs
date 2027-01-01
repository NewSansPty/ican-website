import { defineConfig } from 'astro/config';
import { namedQueries } from './src/styles/breakpoints.mjs';

export default defineConfig({
  site: 'https://www.ican.co.za',
  trailingSlash: 'never',
  build: { format: 'file' },
  vite: { css: { postcss: { plugins: [namedQueries] } } },
  // Slowest, smallest compression, and full colour detail around red and blue text.
  image: { service: { entrypoint: 'astro/assets/services/sharp', config: { webp: { effort: 6, smartSubsample: true } } } },
});
