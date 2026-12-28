import { describe, expect, it } from 'vitest';
import { type Num, equal, frac, toNumber } from '../maths/fraction.ts';
import { sidesOf } from '../maths/four-rods.ts';
import { corners, outside, words } from './drawn.ts';
import { FALLING, FITS, RIGHT, RISING, ROOM, SIZE, type Point, type Stage, baseOf, follows, goals, guess, heights, judge, method, question, results, rods, sceneSpoken, slide, sliding, stopAt, table, tip } from './needle.ts';

const stops = Array.from({ length: slide.high - slide.low + 1 }, (_, i) => slide.low + i);
const NOT = /NaN|undefined|Infinity|null/;
const seen = (art: string) => words(art.replace(/<\/text>/g, ' '));
const slope = 224 / 132;

describe('making the small needle', () => {
  it('entry 193: opens on the book’s figure, away from the small needle', () => {
    expect(sidesOf(rods)).toEqual([300, 260, 125, 195]);
    expect([RISING, FALLING]).toEqual([280, 315]);
    expect(baseOf(slide.start)).toBe(300);
    expect(guess(slide.start).right).toBe(false);
  });
  it('has one right stop, the nearest to 159 3/8, and stands on 159 3/8 there', () => {
    expect(stops.filter((n) => guess(n).right)).toEqual([FITS]);
    for (const n of stops) expect(Math.abs(n * 5 - 1275 / 8)).toBeGreaterThanOrEqual(Math.abs(FITS * 5 - 1275 / 8));
    expect(equal(baseOf(FITS), frac(1275, 8))).toBe(true);
    expect(words(guess(FITS).words)).toContain('189 high, like the upright. Its base is 159 3/8');
    const { corners: [, , p], target } = sliding(baseOf(FITS), 'small');
    expect([p[0] - target[0], p[1] - target[1]].map((x) => Math.abs(x) < 1e-9)).toEqual([true, true]);
  });
  it('says no height of the whole needle before it is known', () => {
    for (const n of stops) for (const stage of ['slide', 'small'] as const) expect(goals[stage] + question + guess(n).words + seen(sliding(baseOf(n), stage).art), String(n)).not.toMatch(/35[56]|6048/);
  });
  it('a near miss looks like one: the point is off the top, and the glass shows it', () => {
    for (const n of stops) if (n !== FITS) {
      const { art, corners: [, , p], target } = sliding(baseOf(n), 'slide');
      expect(Math.hypot(p[0] - target[0], p[1] - target[1])).toBeGreaterThan(3);
      expect(p[1] < target[1]).toBe(n > FITS);
      expect(art.includes('r="40"'), String(n)).toBe(Math.abs(n - FITS) === 1);
      expect(guess(n).words.includes('round glass')).toBe(Math.abs(n - FITS) === 1);
      expect(guess(n).words.includes('now below')).toBe(n < FITS);
    }
  });
});

describe('the height of the whole needle', () => {
  it('one choice is right, the whole number nearest to 6048/17', () => {
    expect(guess(slide.start)).toMatchObject({ right: false, state: 'idle' });
    expect(RIGHT).toBe(Math.round(6048 / 17));
    expect(heights.filter((h) => judge(h).right)).toEqual([RIGHT]);
    expect(judge(RIGHT)).toMatchObject({ right: true, state: 'right' });
    expect(words(judge(RIGHT).words)).toBe('✓ Yes! 300 is 1 15/17 times 159 3/8. The shape is the same, so the height is 1 15/17 times 189. That is exactly 355 13/17.');
    expect(sceneSpoken(baseOf(FITS), 'small')).toContain('159 and 3/8');
  });
  it('a wrong choice is what its words say, and doesn’t give the answer', () => {
    expect(heights[0]).toBe(Math.round(189 + 300 - 1275 / 8));
    expect(words(judge(heights[0]).words)).toContain('the same 140 5/8 to the base');
    expect(heights[2]).toBe(2 * 189);
    expect(words(judge(heights[2]).words)).toContain('twice 159 3/8 is 318 3/4');
    for (const h of [heights[0], heights[2]]) expect(judge(h).words).not.toMatch(/35[56]/);
  });
  it('then base and height change in proportion', () => {
    expect(words(follows(60).words)).toContain('355 13/17 high');
    expect(words(follows(30).words)).toContain('177 15/17 high. Half the base');
    expect(words(follows(20).words)).toContain('118 10/17 high. A third');
    expect(words(follows(FITS).words)).toContain('On a base of 159 3/8 the needle is 189 high');
  });
});

describe('the drawing', () => {
  it('stays inside, with the right side always at the same slope', () => {
    const growing: Num[] = Array.from({ length: 141 }, (_, i) => 160 + i);
    for (const stage of ['slide', 'small', 'grown'] as Stage[]) for (const base of [...stops.map(baseOf), ...growing]) for (const rough of [false, true]) {
      const d = sliding(base, stage, rough), [a, e, t] = d.corners, b = toNumber(base);
      expect(outside([...corners(d.art), d.handle], SIZE), `${stage} ${b}`).toEqual([]);
      expect(d.art).not.toMatch(NOT);
      expect((e[1] - t[1]) / (e[0] - t[0])).toBeCloseTo(slope, 6);
      expect((a[1] - t[1]) / (e[0] - a[0])).toBeCloseTo(6048 / 17 / 300, 9);
    }
  });
  it('a dragged end gives back its stop', () => {
    for (const n of stops) { expect(stopAt(sliding(baseOf(n), 'slide').handle[0])).toBe(n); expect(follows(n).words + guess(n).words).not.toMatch(NOT); }
    expect([stopAt(-900), stopAt(900)]).toEqual([slide.low, slide.high]);
  });
  it('a height that is not exact is called about', () => {
    expect(seen(sliding(200, 'grown', true).art)).toContain('about 237');
    expect(seen(sliding(300, 'grown').art)).toContain('355¹³⁄₁₇');
  });
});

const sides = (t: readonly Point[]) => t.map((p, i) => Math.hypot(p[0] - t[(i + 1) % 3]![0], p[1] - t[(i + 1) % 3]![1])).sort((a, b) => a - b);
const ratios = ([small, large]: readonly (readonly Point[])[]) => { const b = sides(large!); return sides(small!).map((x, i) => b[i]! / x); };

describe('the method', () => {
  const said = method.map((s) => words(s.caption));
  it('stays inside its drawing, with real numbers', () => {
    method.forEach((s, i) => { expect(outside(corners(s.art), ROOM), `step ${i}`).toEqual([]); expect(s.art + s.caption).not.toMatch(NOT); });
  });
  it('entries 198 to 200, with the printed numbers', () => {
    expect(said).toHaveLength(4);
    expect(said[0]).toContain('195² − 189² = 2304, which is 48²'); expect(said[0]).toContain('132 from its own');
    expect(said[1]).toContain('132 × 189 ÷ 224 = 111 3/8');
    expect(said[2]).toContain('48 + 111 3/8 = 159 3/8');
    expect(said[3]).toContain('189 × 300 ÷ 159 3/8 = 355 13/17');
    for (const s of said.slice(0, -1)) expect(s).not.toMatch(/355/);
  });
  it('triangles said to have the same shape have it', () => {
    for (const { pair } of [method[1]!, method[3]!]) {
      const [a, b, c] = ratios(pair);
      expect(a).toBeGreaterThan(1); expect(b).toBeCloseTo(a!, 9); expect(c).toBeCloseTo(a!, 9);
    }
  });
});

describe('the table', () => {
  it('has every printed answer', () => {
    expect(table.map((r) => words(r.answer))).toEqual(['64', '80', '99', '165', '144', '108', '192', '355 13/17', '90 6/17', '209 11/17', '367 1/17', '412 16/17']);
    const { legs } = results;
    expect([equal(tip.left, frac(1536, 17)), equal(tip.right, frac(3564, 17)), equal(legs.left, frac(6240, 17)), equal(legs.right, frac(7020, 17))]).toEqual([true, true, true, true]);
  });
  it('each sum gives its answer', () => {
    const value = (s: string) => s.trim().split(' ').reduce((a, x) => a + (x.includes('/') ? Number(x.split('/')[0]) / Number(x.split('/')[1]) : Number(x)), 0);
    const answers = [64, 80, 99, 165, 144, 108, 192, tip.height, tip.left, tip.right, results.legs.left, results.legs.right].map(toNumber);
    table.forEach((r, i) => { const [a, b, c] = words(r.sum).split(/[×÷]/).map(value); expect((a! * b!) / c!, r.name).toBeCloseTo(answers[i]!, 9); });
  });
});
