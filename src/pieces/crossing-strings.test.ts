import { describe, expect, it } from 'vitest';
import { frac } from '../maths/fraction.ts';
import { crossing } from '../maths/crossing-strings.ts';
import { CUBIT, FAR, HIGH, NEAR, WHY, WHY_HIGH, X, answer, apart, apartSpoken, cubits, cubitsSpoken, groundAt, guess, guessAt, heights, heightsSpoken, last, method, pairs, picks, why, wide } from './crossing-strings.ts';
import { corners, outside, words } from './drawn.ts';

const BAD = /NaN|undefined|Infinity|null/;
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
/** The left and right ends of every label. */
const labels = (svg: string) => [...svg.matchAll(/<text x="([^"]*)" y="([^"]*)" text-anchor="(\w+)" font-size="(\d+)"[^>]*>([^<]*)</g)].flatMap(([, x, y, anchor, size, t]) => {
  const w = wide(t!, Number(size)), from = Number(x) - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
  return [[from, Number(y)], [from + w, Number(y)]] as [number, number][];
});

describe('moving the bamboos apart', () => {
  it('gives nothing away before a guess and a move', () => {
    expect(answer(null, 5, 5)).toMatchObject({ right: false, state: 'idle' });
    expect(words(answer(null, 5, 5).words)).not.toMatch(/\d/);
    for (const { key } of picks) expect(answer(key, NEAR, NEAR)).toMatchObject({ right: false, state: 'idle', words: expect.not.stringMatching(/\d|level|stays/) });
    expect(apart(NEAR, NEAR, false).art).not.toMatch(/>6<|dasharray/);
    expect(apart(NEAR, NEAR, true).art).not.toContain('>6<');
    expect(apartSpoken(NEAR, NEAR, false)).not.toContain('6');
  });
  it('entry 160: 6 up at 5, 10 and 15 apart, with the book’s parts', () => {
    for (const [g, l, r] of [[5, 3, 2], [10, 6, 4], [15, 9, 6]] as const) {
      const a = answer('level', g, FAR);
      expect(a.right).toBe(true);
      expect(words(a.words)).toContain(`stays 6 cubits up. The ground here is ${g}, in parts of ${l} and ${r}.`);
      const art = apart(g, FAR, true).art;
      for (const n of [6, l, r]) expect(art).toContain(`>${n}<`);
    }
  });
  it('only “level” is right', () => expect(picks.filter((p) => answer(p.key, 9, 9).right).map((p) => p.key)).toEqual(['level']));
  it('stays inside at every distance, and the crossing never changes height', () => {
    const level = apart(NEAR, NEAR, false).at[1];
    for (const g of range(NEAR, FAR)) for (const [far, on] of [[g, false], [g, true], [FAR, true]] as const) {
      const d = apart(g, far, on);
      expect(outside([...corners(d.art), ...labels(d.art), d.at, d.handle], { x: 0, y: 0, w: 400, h: HIGH }), String(g)).toEqual([]);
      expect(d.art).not.toMatch(BAD);
      expect(d.at[1]).toBe(level);
      expect(groundAt(d.handle[0])).toBe(g);
    }
    expect([groundAt(-99), groundAt(999), groundAt(X + 7.4 * CUBIT)]).toEqual([NEAR, FAR, 7]);
  });
});

describe('other bamboos', () => {
  it('opens wrong, with exactly one right place on the slider', () => {
    for (const p of pairs) {
      const places = range(1, last(p));
      expect(places).toContain(p.start);
      expect(guess(p.start, p).right).toBe(false);
      const right = places.filter((i) => guess(i, p).right);
      expect(right).toHaveLength(1);
      expect(frac(right[0]!, p.parts)).toEqual(crossing(p.left, p.right).height);
    }
  });
  it('shows the strings only when the guess is right, and stays inside', () => {
    for (const p of pairs) for (const i of range(1, last(p))) {
      const d = heights(i, p);
      expect(outside([...corners(d.art), ...labels(d.art), d.handle], { x: 0, y: 0, w: 400, h: HIGH }), `${p.left}, ${p.right}, ${i}`).toEqual([]);
      expect(d.art).not.toMatch(BAD);
      expect(d.art.includes('#a8432a')).toBe(guess(i, p).right);
      expect(guessAt(d.handle[1], p)).toBe(i);
    }
  });
  it('says why a guess above the shorter bamboo can’t be right', () => {
    expect(words(guess(4, pairs[0]!).words)).toContain('tip of the shorter bamboo, 4 cubits up');
    expect(guess(2, pairs[0]!).words).toContain('Too low');
    expect(guess(5, pairs[1]!).words).toContain('shorter bamboo');
  });
  it('follows entry 159: product, sum, quotient', () => {
    expect(method(pairs[0]!).map(words)).toEqual(['Multiply the heights: 12 × 4 = 48.', 'Add them: 12 + 4 = 16.', 'Divide the product by the sum: 48 ÷ 16 = 3. The strings cross 3 cubits up.']);
    expect(words(method(pairs[3]!)[2]!)).toContain('45 ÷ 18 = 2 1/2. The strings cross 2 1/2 cubits up.');
  });
  it('writes one cubit and less, with plain spoken fractions for screen readers', () => {
    expect([cubits(1), cubits(frac(1, 2)), cubits(frac(3, 2)), cubits(5)]).toEqual(['1 cubit', '¹⁄₂ cubit', '1¹⁄₂ cubits', '5 cubits']);
    expect([cubitsSpoken(1), cubitsSpoken(frac(1, 2)), cubitsSpoken(frac(3, 2))]).toEqual(['1 cubit', '1/2 cubit', '1 and 1/2 cubits']);
    expect(guess(8, pairs[0]!, true)).toMatchObject({ right: false, state: 'idle' });
    expect(heightsSpoken(5, pairs[3]!)).toContain('2 and 1/2 cubits');
  });
});

describe('why', () => {
  const steps = range(0, WHY - 1).map(why);
  it('keeps every picture inside', () => {
    for (const s of steps) {
      expect(outside([...corners(s.art), ...labels(s.art)], { x: 0, y: 0, w: 320, h: WHY_HIGH })).toEqual([]);
      expect(s.art + s.caption).not.toMatch(BAD);
    }
  });
  it('Vija-ganita 127 and note 1 to 160: 8 and 12 on a ground of 20, then 6 twice', () => {
    const [, share, red, blue, all] = steps.map((s) => words(s.caption));
    expect(share).toContain('20 × 10 ÷ 25 = 8');
    expect(share).toContain('20 × 15 ÷ 25 = 12');
    expect(red).toContain('15 × 8 ÷ 20 = 6');
    expect(blue).toContain('10 × 12 ÷ 20 = 6');
    expect(all).toContain('15 × 10 ÷ 25 = 150 ÷ 25 = 6');
  });
  it('entry 160: draws the grounds of 5, 10 and 15 with their parts', () => {
    const drawn = [...steps[4]!.art.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]);
    expect(drawn).toEqual(['3', '2', 'of 5', '6', '4', 'of 10', '9', '6', 'of 15']);
  });
});
