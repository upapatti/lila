import { describe, expect, it } from 'vitest';
import { equal, frac } from '../maths/fraction.ts';
import { PICTURES, cubits, cubitsSpoken, drawing, guess, method, pillars, placeOf, reason, sceneSpoken, snakes, solve, stepAt, steps, wide } from './peacock-and-snake.ts';
import { corners, outside, words } from './drawn.ts';

const pairs = pillars.flatMap((p) => snakes.map((s) => [p, s] as const));
/** The left and right ends of every label. */
const labels = (svg: string) => [...svg.matchAll(/<text x="([^"]*)" y="([^"]*)" text-anchor="(\w+)"[^>]*>([^<]*)</g)].flatMap(([, x, y, anchor, t]) => {
  const w = wide(t!), from = Number(x) - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
  return [[from, Number(y)], [from + w, Number(y)]] as [number, number][];
});

describe('the guess', () => {
  it('entry 150: 12 is right, and each goes 15', () => expect(guess(9, 27, 12)).toEqual({ right: true, state: 'right', words: '✓ They meet! The snake and the peacock each go 15 cubits. Open Show the method below.' }));
  it('opens in a neutral idle state before first move', () => {
    const g = guess(9, 27, 18, true);
    expect(g.right).toBe(false);
    expect(g.state).toBe('idle');
    expect(g.words).toContain('Starting at 18 cubits');
  });
  it('gives a root that is not exact to a tenth, and says about', () => {
    expect(guess(9, 27, 18)).toMatchObject({ right: false, state: 'wrong' });
    expect(guess(9, 27, 18).words).toContain('The snake goes 9 and the peacock about 20.1. The snake’s path is shorter');
    expect(guess(9, 27, 5).words).toContain('The snake goes 22 and the peacock about 10.3. The peacock’s path is shorter');
    expect(guess(6, 27, 18).words).toContain('about 19.0');
  });
  it('opens wrong, with exactly one right place on the slider, for every pair', () => {
    for (const [p, s] of pairs) {
      const { parts, max, start } = steps(p, s);
      expect(Number.isInteger(start) && start < max).toBe(true);
      expect(guess(p, s, placeOf(start, parts)).right).toBe(false);
      const right = Array.from({ length: max + 1 }, (_, i) => placeOf(i, parts)).filter((x) => guess(p, s, x).right);
      expect(right).toHaveLength(1);
      expect(equal(right[0]!, solve(p, s).meets)).toBe(true);
    }
  });
  it('writes one cubit and more, with plain spoken fractions for screen readers', () => {
    expect([cubits(1), cubits(12), cubits(frac(11, 4))]).toEqual(['1 cubit', '12 cubits', '2³⁄₄ cubits']);
    expect([cubitsSpoken(1), cubitsSpoken(frac(11, 4))]).toEqual(['1 cubit', '2 and 3/4 cubits']);
    expect(sceneSpoken(6, 18, frac(11, 4))).toContain('2 and 3/4 cubits');
  });
  it('refuses a pair that never meets', () => expect(() => solve(9, 8)).toThrow(RangeError));
});

describe('the drawing', () => {
  it('stays inside at every place of the point, for every pair', () => {
    for (const [p, s] of pairs) {
      const { parts, max } = steps(p, s);
      for (let i = 0; i <= max; i++) {
        const d = drawing(p, s, placeOf(i, parts)), art = d.behind + d.front;
        expect(outside([...corners(art), ...labels(art), d.top, d.start, d.point], { x: 0, y: 0, w: 400, h: 356 }), `${p}, ${s}, ${i}`).toEqual([]);
        expect(art).not.toMatch(/NaN|undefined|Infinity|null/);
        expect(d.top[1]).toBeGreaterThan(54); // room for the peacock
        expect(stepAt(d.point[0], parts)).toBe(i);
      }
    }
  });
});

describe('the method and its reason', () => {
  it('entry 149 with the numbers of 150: 81, 3, 24, 12', () => {
    const list = method(9, 27).map(words);
    expect(list.slice(0, 4)).toEqual(['Square the pillar: 9 × 9 = 81.', 'Divide by the snake’s distance: 81 ÷ 27 = 3.', 'Subtract that from the distance: 27 − 3 = 24.', 'Divide by 2: 12. They meet 12 cubits from the hole.']);
    expect(list[4]).toBe('Check: the snake goes 27 − 12 = 15. The peacock’s path is the square root of 81 + 144, which is also 15.');
  });
  it('keeps every picture inside, for every pair', () => {
    for (const [p, s] of pairs) for (let i = 0; i < PICTURES; i++) {
      const r = reason(p, s, i);
      expect(outside([...corners(r.art), ...labels(r.art)], { x: 0, y: 0, w: 360, h: r.height }), `${p}, ${s}, ${i}`).toEqual([]);
      expect(r.height).toBe(reason(p, s, 0).height);
      expect(r.art + r.caption).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('draws an L and a strip that both cover the square of the pillar', () => {
    for (const [p, s] of pairs) {
      const k = 252 / s;
      const area = (i: number) => [...reason(p, s, i).art.matchAll(/<rect [^>]*width="([^"]*)" height="([^"]*)" fill="(?:#f0b27e|#f6d08a)"/g)].reduce((sum, m) => sum + Number(m[1]) * Number(m[2]), 0) / (k * k);
      expect(area(1)).toBeCloseTo(p * p, 8);
      expect(area(2)).toBeCloseTo(p * p, 8);
    }
  });
});
