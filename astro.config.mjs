// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://vortexhormones.com',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      // /thank-you is noindex; it has no business in the sitemap.
      filter: (page) => !page.includes('/thank-you'),
      // Match the canonical form: no trailing slash, except on the root,
      // whose canonical is "https://vortexhormones.com/".
      serialize: (item) => ({
        ...item,
        url: item.url.replace(/(https?:\/\/[^/]+\/.+)\/$/, '$1'),
      }),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
  // 'file' emits dist/men.html rather than dist/men/index.html. Cloudflare
  // Pages then serves /men with a 200 and redirects /men/ -> /men, which is
  // what the canonical URLs declare. With the default 'directory' format the
  // canonical would 308 on every page.
  build: { inlineStylesheets: 'auto', format: 'file' },
  compressHTML: true,
});
