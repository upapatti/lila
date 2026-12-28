import { describe, expect, it } from 'vitest';
import { frac, mul, toNumber } from '../maths/fraction.ts';
import { lotus } from '../maths/lotus.ts';
import { corners, outside, words } from './drawn.ts';
import { CUBIT, LEAST, MOST, SIZE, STANDS, WATER, depthSpoken, depthWords, drawing, guess, lakes, method, quartersAt, sceneSpoken } from './lotus.ts';

const all = Array.from({ length: MOST - LEAST + 1 }, (_, i) => LEAST + i);
const broken = /NaN|undefined|Infinity|null/;

describe('the guess', () => {
  it('entry 153: is right at 15/4 and nowhere else', () => {
    expect(guess(15, lakes[0]!)).toMatchObject({ right: true, state: 'right' });
    expect(words(guess(15, lakes[0]!).words)).toBe('✓ The lotus goes under at the flag. The water is 3 3/4 cubits deep. Open Show the method below.');
    expect(guess(6, lakes[0]!, true)).toMatchObject({ right: false, state: 'idle' });
    expect(guess(3, lakes[0]!).words).toContain('goes under 1 cubit away');
    expect(guess(14, lakes[0]!).words).toContain('Too shallow. The lotus goes under about 1.94 cubits away');
    expect(guess(16, lakes[0]!).words).toMatch(/Too deep.* about 2\.06 cubits away/);
  });
  it('has one right place on the slider for every lake, and opens well away from it', () => {
    for (const lake of lakes) {
      const answer = toNumber(mul(lotus(lake.above, lake.side)!.depth, 4));
      expect(all.filter((q) => guess(q, lake).right)).toEqual([answer]);
      expect(Math.abs(lake.first - answer)).toBeGreaterThanOrEqual(8);
      expect(all).toContain(lake.first);
    }
  });
  it('writes the depth, with plain spoken fractions for screen readers', () => {
    expect([3, 4, 5, 15].map(depthWords)).toEqual(['³⁄₄ cubit', '1 cubit', '1¹⁄₄ cubits', '3³⁄₄ cubits']);
    expect([3, 4, 5, 15].map(depthSpoken)).toEqual(['3/4 cubit', '1 cubit', '1 and 1/4 cubits', '3 and 3/4 cubits']);
    expect(sceneSpoken(15, lakes[0]!)).toContain('3 and 3/4 cubits');
  });
});

describe('the lake', () => {
  it('stays inside its drawing for every lake and depth', () => {
    for (const lake of lakes) for (const q of all) {
      const d = drawing(q, lake);
      expect(outside([...corners(d.art), d.handle], SIZE)).toEqual([]);
      expect(d.art + guess(q, lake).words).not.toMatch(broken);
    }
  });
  it('puts the tip of the same stalk on the water, at the flag only when the guess is right', () => {
    for (const lake of lakes) for (const q of all) {
      const d = drawing(q, lake), stalk = (q / 4 + toNumber(lake.above)) * CUBIT;
      expect(Math.hypot(d.under - STANDS, d.bed - WATER)).toBeCloseTo(stalk, 9);
      expect(Math.abs(d.under - d.flag) < 1e-9).toBe(guess(q, lake).right);
      expect(d.under > d.flag + 1e-9).toBe(guess(q, lake).words.startsWith('Too deep'));
    }
  });
  it('reads a dragged bed back as its depth, and stops at both ends', () => {
    for (const q of all) expect(quartersAt(drawing(q, lakes[0]!).handle[1])).toBe(q);
    expect([quartersAt(-50), quartersAt(900)]).toEqual([LEAST, MOST]);
  });
});

describe('the method', () => {
  it('entry 153: 4, 8, then 15/2 and 15/4, then 17/2 and 17/4', () => {
    const said = method(lakes[0]!).steps.map((s) => words(s.caption));
    expect(said[0]).toContain('2 × 2 = 4');
    expect(said[1]).toContain('4 ÷  1/2 = 8');
    expect(said[2]).toContain('8 −  1/2 = 7 1/2. Half of that is the depth, 3 3/4 cubits');
    expect(said[3]).toContain('two stalks: 8 1/2. Half of that is the whole stalk, 4 1/4 cubits');
  });
  it('stays inside its drawing for every lake', () => {
    for (const lake of lakes) {
      const m = method(lake), [x, y, w, h] = m.view.split(' ').map(Number) as [number, number, number, number];
      for (const s of m.steps) {
        expect(outside(corners(s.art), { x, y, w, h })).toEqual([]);
        expect(s.art + s.caption).not.toMatch(broken);
      }
    }
  });
  it('lays the strips out with the area they had', () => {
    for (const lake of lakes) {
      const m = method(lake);
      const area = (r: RegExpMatchArray) => Number(r[1]) * Number(r[2]);
      const rects = [...m.steps[1]!.art.matchAll(/width="([^"]+)" height="([^"]+)"/g)].map(area);
      expect(rects).toHaveLength(5);
      expect(rects[1]! + rects[2]!).toBeCloseTo(rects[3]! + rects[4]!, 6);
    }
  });
  it('refuses a lake with no depth', () => expect(() => method({ above: frac(1), side: frac(1), first: 4 })).toThrow(RangeError));
});
