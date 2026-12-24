/** Every page of the site, for search engines. */
import type { APIRoute } from 'astro';
import { chapters } from '../data/chapters.ts';
import { link } from '../data/link.ts';
import { pages } from '../data/pages.ts';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/ideas', '/book', '/about', ...pages.map((p) => `/${p.slug}`), ...chapters.map((c) => `/book/${c.n}`)];
  const urls = paths.map((p) => `<url><loc>${new URL(link(p), site ?? 'http://localhost:4321')}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });
};
