import { describe, expect, it } from 'vitest';
import { ideas } from './ideas.ts';
import { pages } from './pages.ts';

describe('the ideas', () => {
  it('give every built page a place, and name no other page', () => {
    expect([...new Set(ideas.flatMap((i) => i.pages.map(([slug]) => slug)))].sort()).toEqual(pages.map((p) => p.slug).sort());
  });
  it('each stand on three pages or more, none of them twice', () => {
    for (const i of ideas) {
      expect(i.pages.length, i.id).toBeGreaterThanOrEqual(3);
      expect(new Set(i.pages.map(([slug]) => slug)).size, i.id).toBe(i.pages.length);
    }
    expect(new Set(ideas.map((i) => i.id)).size).toBe(ideas.length);
  });
});
