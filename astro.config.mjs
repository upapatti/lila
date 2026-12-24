import { defineConfig } from 'astro/config';

// SITE_URL and SITE_BASE are set only when the site is built for the web, where it may live in a subfolder.
export default defineConfig({
  site: process.env.SITE_URL,
  base: process.env.SITE_BASE ?? '/',
  devToolbar: { enabled: false },
});
