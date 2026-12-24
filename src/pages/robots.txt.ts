/** Crawling rules and sitemap location, for search engines. */
import type { APIRoute } from 'astro';
import { link } from '../data/link.ts';

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(link('/sitemap.xml').replace(/\/$/, ''), site ?? 'http://localhost:4321').href;
  return new Response(`User-agent: *\nAllow: /\nSitemap: ${sitemap}\n`, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
};
