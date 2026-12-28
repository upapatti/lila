import { describe, expect, it } from 'vitest';
import { leap } from '../maths/ape-and-tree.ts';
import { equal } from '../maths/fraction.ts';
import { GROUND, MOST, PICTURES, REASON, SIZE, cubits, cubitsSpoken, drawing, guess, heightOf, method, places, reason, sceneSpoken, stepAt, wide } from './ape-and-tree.ts';
import { corners, outside, words } from './drawn.ts';

/** The left and right ends of every label. */
const labels = (svg: string) => [...svg.matchAll(/<text x="([^"]*)" y="([^"]*)" text-anchor="(\w+)"[^>]*>([^<]*)</g)].flatMap(([, x, y, anchor, t]) => {
  const w = wide(t!), from = Number(x) - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
  return [[from, Number(y)], [from + w, Number(y)]] as [number, number][];
});
const book = places[0]!, steps = Array.from({ length: MOST + 1 }, (_, i) => i);

describe('the guess', () => {
  it('entry 155: a leap of 50 is right, and both go 300', () => expect(guess(10, book)).toEqual({ right: true, state: 'right', words: '✓ Both go <b>300 cubits</b>! Leap <b>50</b>, slant 250. Open Show the method below.' }));
  it('opens in a neutral idle state before first move', () => {
    expect(guess(4, book, true)).toMatchObject({ right: false, state: 'idle' });
    expect(guess(4, book, true).words).toContain('Starting at a 20-cubit leap');
  });
  it('says which way to go', () => {
    // 20 + the root of 120² + 200², and 80 + the root of 180² + 200².
    expect(guess(4, book)).toEqual({ right: false, state: 'wrong', words: 'The climber goes 300 and the leaper about 253.2. The leaper’s way is shorter. Try a higher leap.' });
    expect(guess(16, book)).toEqual({ right: false, state: 'wrong', words: 'The climber goes 300 and the leaper about 349.1. The leaper’s way is longer. Try a lower leap.' });
  });
  it('opens wrong, with exactly one right step, for every place', () => {
    for (const p of places) {
      expect(guess(p.first, p).right).toBe(false);
      const right = steps.filter((s) => guess(s, p).right);
      expect(right).toHaveLength(1);
      expect(equal(heightOf(right[0]!), leap(p.tree, p.pond).leap)).toBe(true);
    }
  });
  it('writes one cubit and more, with screen-reader summary', () => {
    expect([cubits(1), cubits(0), cubits(50)]).toEqual(['1 cubit', '0 cubits', '50 cubits']);
    expect(cubitsSpoken(50)).toBe('50 cubits');
    expect(sceneSpoken(10, book)).toContain('leaper goes 300 cubits');
  });
});

describe('the drawing', () => {
  it('stays inside at every leap, for every place', () => {
    for (const p of places) for (const s of steps) {
      const d = drawing(s, p), art = d.paths + d.bars;
      expect(outside([...corners(art), ...labels(art), d.top, d.up, d.water, d.walker], SIZE), `${p.tree}, ${p.pond}, ${s}`).toEqual([]);
      expect(art).not.toMatch(/NaN|undefined|Infinity|null/);
      expect(d.up[1]).toBeGreaterThan(36); // room for the ape
      expect(stepAt(d.up[1], p.tree)).toBe(s);
    }
  });
  it('keeps a dragged point on the slider', () => expect([stepAt(-500, 100), stepAt(GROUND, 100)]).toEqual([MOST, 0]));
  it('makes the bars equal only at the answer', () => {
    for (const p of places) for (const s of steps) {
      const bars = [...drawing(s, p).bars.matchAll(/<rect x="([^"]*)" y="([^"]*)" width="([^"]*)"/g)].map((m) => Number(m[1]) + Number(m[3]));
      expect(Math.abs(bars[1]! - bars[3]!) < 1e-6).toBe(guess(s, p).right);
    }
  });
});

describe('the method and its reason', () => {
  it('entry 154 with the numbers of 155', () => expect(method(book).map((s) => words(s).replaceAll('\u00a0', ' '))).toEqual([
    'Multiply the tree by the distance: 100 × 200 = 20,000.',
    'Double the tree and add the distance: 2 × 100 + 200 = 400.',
    'Divide: 20,000 ÷ 400 = 50. That is the leap.',
    'Check: the climber goes 100 + 200 = 300. The top of the leap is 100 + 50 = 150 above the ground. So the slant is the square root of 22,500 + 40,000, which is 250. The leaper goes 50 + 250 = 300.',
  ]));
  it('keeps every picture inside, for every place', () => {
    for (const p of places) for (let i = 0; i < PICTURES; i++) {
      const r = reason(p, i);
      expect(outside([...corners(r.art), ...labels(r.art)], REASON), `${p.tree}, ${p.pond}, ${i}`).toEqual([]);
      expect(r.art + r.caption).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('draws areas that are true', () => {
    for (const p of places) {
      const each = p.tree + p.pond, k = 190 / each, slant = Number(leap(p.tree, p.pond).slant.n);
      const area = (i: number, fill: string) => [...reason(p, i).art.matchAll(/<rect [^>]*width="([^"]*)" height="([^"]*)" fill="([^"]*)"/g)].filter((m) => fill.includes(m[3]!)).reduce((sum, m) => sum + Number(m[1]) * Number(m[2]), 0) / (k * k);
      const strip = '#9cc9d6', small = '#f3c14b', block = '#efb58d';
      expect(area(0, '#fff')).toBeCloseTo(slant ** 2, 6);
      expect(area(1, block + strip + small)).toBeCloseTo(slant ** 2, 6);
      expect(area(2, block)).toBeCloseTo(2 * p.tree * p.pond, 6);
      expect(area(3, block)).toBeCloseTo(area(3, strip), 6);
    }
  });
});
