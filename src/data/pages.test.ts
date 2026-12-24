import { describe, expect, it } from 'vitest';
import { catalog, groups, nextPage, pageFor, pages, positionOf, prevPage, startHere, wordsOnly } from './pages.ts';

const files = Object.keys(import.meta.glob('../pages/*.astro'));
const nonCatalog = new Set(['404', 'about', 'ideas', 'index']);
const deeper = ['square-pairs', 'pulveriser', 'endless-answers', 'two-diagonals', 'needle', 'two-shadows', 'polygons'] as const;

describe('the catalog', () => {
  it('gives every entry of the book one place: a page, or words only', () => {
    const all = [...catalog, ...wordsOnly].flatMap((p) => p.entries).sort((a, b) => a - b);
    expect(all).toEqual(Array.from({ length: 277 }, (_, i) => i + 1));
  });
  it('has different names for all pages, in the order of the parts', () => {
    for (const key of ['slug', 'title'] as const) expect(new Set(catalog.map((p) => p[key])).size).toBe(catalog.length);
    expect(catalog.every((p) => /^[a-z]+(-[a-z]+)*$/.test(p.slug))).toBe(true);
    expect(catalog.map((p) => p.part)).toEqual(catalog.map((p) => p.part).sort());
  });
  it('builds a page only after the pages it reuses', () => {
    catalog.forEach((p, i) => p.uses?.forEach((u) => expect(catalog.slice(0, i).map((x) => x.slug), `${p.slug} uses ${u}`).toContain(u)));
  });
  it('matches the interactive page files on disk one-to-one', () => {
    expect(catalog).toHaveLength(43);
    const pageSlugs = files
      .map((f) => /^\.\.\/pages\/(.+)\.astro$/.exec(f)![1]!)
      .filter((slug) => !nonCatalog.has(slug))
      .sort();
    expect(pageSlugs).toEqual(catalog.map((p) => p.slug).sort());
    expect(pageFor(52)!.slug).toBe('bees');
    expect(pageFor(68)!.slug).toBe('geese-and-arrows');
    expect(pageFor(89)!.slug).toBe('rule-of-three');
    expect(pageFor(93)!.slug).toBe('rule-of-three');
    expect(pageFor(148)!.slug).toBe('broken-bamboo');
    // In words only.
    expect(pageFor(79)).toBeUndefined();
    expect(pageFor(190)).toBeUndefined();
    expect(pageFor(264)).toBeUndefined();
  });
  it('assigns difficulty tiers and puts core pages before deeper challenges in each group', () => {
    expect(pages.filter((p) => p.level === 'deeper').map((p) => p.slug).sort()).toEqual([...deeper].sort());
    for (const g of groups) {
      const levels = g.pages.map((p) => (p.level === 'deeper' ? 1 : 0));
      expect(levels, g.name).toEqual([...levels].sort((a, b) => a - b));
    }
  });
  it('puts every built page in one group on the home page', () => {
    expect(groups.flatMap((g) => g.pages.map((p) => p.slug)).sort()).toEqual(pages.map((p) => p.slug).sort());
    const order = ['Puzzles', 'Triangles and other figures', 'Whole numbers and counting', 'Series', 'Trade, solids and shadows'];
    expect(groups.map((g) => g.name)).toEqual(order.filter((name) => groups.some((g) => g.name === name)));
  });
  it('leads forward and backward through every page once each, and reports group position', () => {
    const seen = [groups[0]!.pages[0]!.slug];
    for (let p = nextPage(seen[0]!); p; p = nextPage(p.slug)) { expect(seen).not.toContain(p.slug); seen.push(p.slug); }
    expect(seen).toHaveLength(pages.length);
    expect(nextPage('about')).toBeUndefined();
    expect(prevPage(seen[0]!)).toBeUndefined();
    expect(prevPage('about')).toBeUndefined();
    const back = [seen.at(-1)!];
    for (let p = prevPage(back[0]!); p; p = prevPage(p.slug)) back.push(p.slug);
    expect(back).toEqual([...seen].reverse());
    expect(positionOf('bees')).toEqual({ group: 'Puzzles', part: 1, index: 2, total: 5 });
    expect(positionOf('about')).toBeUndefined();
    for (const g of groups) g.pages.forEach((p, i) => expect(positionOf(p.slug)).toEqual({ group: g.name, part: g.part, index: i + 1, total: g.pages.length }));
  });
  it('brings a page only after the pages whose idea it carries on', () => {
    const order = groups.flatMap((g) => g.pages.map((p) => p.slug));
    for (const p of pages) for (const u of p.uses ?? []) expect(order.indexOf(u), `${p.slug} after ${u}`).toBeLessThan(order.indexOf(p.slug));
  });
  it('starts newcomers on three pages of different kinds', () => {
    expect(startHere.every(Boolean)).toBe(true);
    expect(new Set(startHere.map((p) => p.type)).size).toBe(3);
  });
});
