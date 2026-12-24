import { describe, expect, it } from 'vitest';
import { add, div, equal, floor, frac, mul, sub, toNumber } from './fraction.ts';
import { bentChord, byProportion, gap, knownChord, quickArc, quickChord, trueChord } from './quick-chords.ts';

let seed = 213;
const random = (min: number, max: number) => { seed = (seed * 48271) % 2147483647; return min + (seed % (max - min + 1)); };
const nearest = (x: Parameters<typeof add>[0]) => floor(add(x, frac(1, 2)));
const ARCS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const PRINTED = [42, 82, 120, 154, 184, 208, 226, 236, 240];
/** The true chord by coordinates of the two ends, not by the half-angle. */
const between = (share: number, d: number) => Math.hypot((d / 2) * (1 - Math.cos(2 * Math.PI * share)), (d / 2) * Math.sin(2 * Math.PI * share));

describe('the printed numbers', () => {
  it('entry 214: the chords to the nearest whole number, but for the seventh', () => {
    expect(ARCS.map((a) => nearest(quickChord(a, 18, 240).chord))).toEqual(PRINTED.map((c) => (c === 226 ? 225 : c)));
    expect(quickChord(7, 18, 240).chord).toEqual(add(225, frac(15, 41)));
  });
  it('the true chords round to every number in entry 214 (ours)', () => expect(ARCS.map((a) => Math.round(trueChord(a, 18, 240)))).toEqual(PRINTED));
  it('entry 213 in its order, for one eighteenth', () => {
    expect(quickChord(1, 18, 240)).toEqual({ rest: frac(17), first: frac(17), quarter: frac(81), five: frac(405), remainder: frac(388), fourDiameters: frac(960), taken: frac(16320), chord: frac(4080, 97) });
  });
  it('entry 214: the circumference is nearly 754, and it changes no chord', () => {
    const c = mul(240, frac(3927, 1250));
    expect(nearest(c)).toBe(754);
    for (const a of ARCS) expect(quickChord(mul(c, frac(a, 18)), c, 240).chord).toEqual(quickChord(a, 18, 240).chord);
  });
  it('entry 216: the printed chords give back 1 to 9, to the nearest whole number', () => {
    expect(PRINTED.map((c) => Math.round(quickArc(c, 18, 240).about))).toEqual(ARCS);
    expect(PRINTED.map((c) => quickArc(c, 18, 240).arc)).toEqual([null, null, frac(3), null, null, null, null, null, frac(9)]);
    expect(Math.max(...PRINTED.map((c, i) => Math.abs(quickArc(c, 18, 240).about - ARCS[i]!)))).toBeCloseTo(0.0443, 4);
  });
  it('note 2 to 213: the difference is the first product, but not the square of the arc', () => {
    expect(9 ** 2 - 8 ** 2).toBe(17);
    expect(byProportion(1, 18, 240).first).toEqual(frac(17));
    expect(byProportion(3, 18, 240)).toMatchObject({ plain: frac(400, 3), added: frac(36), divisor: frac(360), chord: frac(120) });
  });
});

describe('against other methods', () => {
  it('2000 random arcs: the proportion of note 2 gives the same chord, both ways round, and 215 undoes 213', () => {
    for (let i = 0; i < 2000; i++) {
      const c = frac(random(2, 900), random(1, 20)), d = frac(random(1, 900), random(1, 20)), arc = mul(c, frac(random(1, 499), 1000));
      const { chord, remainder } = quickChord(arc, c, d), p = byProportion(arc, c, d);
      expect(equal(chord, p.chord) && equal(remainder, p.divisor)).toBe(true);
      expect(equal(chord, quickChord(sub(c, arc), c, d).chord)).toBe(true);
      const x = div(arc, c), q = mul(x, sub(1, x));
      expect(equal(chord, mul(d, div(mul(16, q), sub(5, mul(4, q)))))).toBe(true);
      expect(equal(quickArc(chord, c, d).arc!, arc)).toBe(true);
    }
  });
  it('is exact at a sixth, a half and five sixths, and only there', () => {
    for (const [a, known] of [[3, 120], [9, 240], [15, 120]] as const) {
      expect(knownChord(a, 18, 240)).toEqual(frac(known));
      expect(quickChord(a, 18, 240).chord).toEqual(frac(known));
      expect(between(a / 18, 240)).toBeCloseTo(known, 9);
      expect(gap(a, 18, 240)).toBe(0);
    }
    for (let i = 1; i < 1800; i++) if (![300, 900, 1500].includes(i)) expect(Math.sign(gap(i, 1800, 240))).toBe(i < 300 || i > 1500 ? 1 : -1);
  });
  it('is never out by more than 1/600 of the diameter, and by 1/613 at worst', () => {
    let worst = 0, at = 0;
    for (let i = 1; i < 20000; i++) {
      const g = Math.abs(toNumber(quickChord(i, 20000, 1).chord) - between(i / 20000, 1));
      if (g > worst) [worst, at] = [g, i / 20000];
    }
    expect(worst).toBeLessThan(1 / 600);
    expect(1 / worst).toBeCloseTo(612.8, 1);
    expect(Math.min(at, 1 - at) * 18).toBeCloseTo(1.154, 2);
  });
  it('is up to 1.9% too long for small chords, and at most 0.19% too short', () => {
    const share = (i: number) => toNumber(quickChord(i, 1000000, 1).chord) / between(i / 1000000, 1) - 1;
    expect(share(1)).toBeCloseTo(16 / (5 * Math.PI) - 1, 4);
    expect(share(1)).toBeCloseTo(0.0186, 4);
    for (let i = 1; i <= 500000; i += 250) { expect(share(i)).toBeLessThan(0.0186); expect(share(i)).toBeGreaterThan(-0.0019); }
  });
  it('a chord rounded to 240 could have come from any arc past about 8.6', () => expect(quickArc(frac(479, 2), 18, 240).about).toBeCloseTo(8.63, 2));
});

describe('bending the curve (ours)', () => {
  it('2000 random arcs: no bend is the plain proportion, a bend of 1 is entry 213, and more bend is always lower', () => {
    for (let i = 0; i < 2000; i++) {
      const c = frac(random(2, 900), random(1, 20)), d = frac(random(1, 900), random(1, 20)), arc = mul(c, frac(random(1, 499), 1000)), bend = frac(random(0, 40), random(1, 20));
      expect(equal(bentChord(arc, 0, c, d), byProportion(arc, c, d).plain)).toBe(true);
      expect(equal(bentChord(arc, 1, c, d), quickChord(arc, c, d).chord)).toBe(true);
      expect(equal(bentChord(sub(c, arc), bend, c, d), bentChord(arc, bend, c, d))).toBe(true);
      expect(toNumber(bentChord(arc, add(bend, frac(1, 7)), c, d))).toBeLessThan(toNumber(bentChord(arc, bend, c, d)));
      // The same sum in shares of the circle, where halfway is 1/2.
      const x = toNumber(div(arc, c)), y = (4 * toNumber(d) * x * (1 - x)) / (1 + toNumber(bend) * (0.5 - x) ** 2);
      expect(Math.abs(toNumber(bentChord(arc, bend, c, d)) / y - 1)).toBeLessThan(1e-9);
    }
  });
  it('leaves the top alone, and meets the chord of a sixth only with a bend of 1', () => {
    expect(bentChord(3, 0, 18, 240)).toEqual(frac(400, 3));
    for (let i = 0; i <= 24; i++) {
      expect(bentChord(9, frac(i, 10), 18, 240)).toEqual(frac(240));
      for (const a of [3, 15]) expect(equal(bentChord(a, frac(i, 10), 18, 240), 120)).toBe(i === 10);
    }
  });
  it('the square of the distance to halfway is a quarter square less the first product', () => {
    for (let a = 1; a < 18; a++) expect((9 - a) ** 2).toBe(81 - a * (18 - a));
  });
});

describe('input with no answer', () => {
  it('refuses to bend the other way', () => expect(() => bentChord(3, -1, 18, 240)).toThrow(RangeError));
  it('refuses an arc of nothing, the whole circle or more, and a circle of no size', () => {
    for (const [a, c, d] of [[0, 18, 240], [18, 18, 240], [19, 18, 240], [-1, 18, 240], [1, 0, 240], [1, 18, 0]] as const)
      for (const f of [quickChord, byProportion, trueChord, knownChord, gap]) expect(() => f(a, c, d)).toThrow(RangeError);
  });
  it('refuses a chord longer than the diameter', () => { for (const c of [0, -4, 241]) expect(() => quickArc(c, 18, 240)).toThrow(RangeError); });
});
