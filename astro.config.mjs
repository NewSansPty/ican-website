import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.ican.co.za',
  trailingSlash: 'never',
  build: { format: 'file' },
});
