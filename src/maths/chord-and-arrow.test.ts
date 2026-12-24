import { describe, expect, it } from 'vitest';
import { type Frac, add, div, equal, frac, mul, sign, sub } from './fraction.ts';
import { arrowOf, chordOf, diameterOf, fit, halfTriangle } from './chord-and-arrow.ts';

let seed = 206;
const random = (min: number, max: number) => { seed = (seed * 48271) % 2147483647; return min + (seed % (max - min + 1)); };

/** A chord made by choosing a point on the circle, not by any rule for chords: the point ((1 - tt), 2t) / (1 + tt) is on a circle of radius 1. */
function made(radius: Frac, t: Frac) {
  const below = add(1, mul(t, t)), x = mul(radius, div(sub(1, mul(t, t)), below)), y = mul(radius, div(mul(2, t), below));
  return { diameter: mul(radius, 2), chord: mul(y, 2), arrow: sub(radius, x) };
}

describe('the printed numbers', () => {
  it('entry 208: diameter 10 and chord 6 give the arrow 1', () => {
    expect(arrowOf(10, 6)).toEqual({ sum: frac(16), difference: frac(4), product: frac(64), root: frac(8), remainder: frac(2), arrow: frac(1), rest: frac(9) });
  });
  it('entry 208: arrow 1 gives back the chord 6', () => expect(chordOf(10, 1)).toEqual({ rest: frac(9), product: frac(9), half: frac(3), chord: frac(6) }));
  it('entry 208: chord 6 and arrow 1 give back the diameter 10', () => expect(diameterOf(6, 1)).toEqual({ half: frac(3), squared: frac(9), rest: frac(9), diameter: frac(10) }));
  it('notes to Brahmagupta 41 and 42: diameter 10, arrow 2, chord 8', () => {
    expect(chordOf(10, 2)!.chord).toEqual(frac(8));
    expect(diameterOf(8, 2).diameter).toEqual(frac(10));
    expect(arrowOf(10, 8)!.arrow).toEqual(frac(2));
  });
  it('note to Brahmagupta 43: chord 20 with arrows 5 and 2 gives 25 and 52', () => expect([diameterOf(20, 5).diameter, diameterOf(20, 2).diameter]).toEqual([frac(25), frac(52)]));
});

describe('against another method', () => {
  it('agrees with points chosen on the circle, for 2000 random cases', () => {
    for (let i = 0; i < 2000; i++) {
      const d = random(2, 60), c = made(frac(random(1, 200), random(1, 12)), frac(random(1, d), d));
      const a = arrowOf(c.diameter, c.chord)!;
      expect(a.arrow).toEqual(c.arrow);
      expect(chordOf(c.diameter, c.arrow)!.chord).toEqual(c.chord);
      expect(chordOf(c.diameter, a.rest!)!.chord).toEqual(c.chord);
      expect(diameterOf(c.chord, c.arrow).diameter).toEqual(c.diameter);
      expect(fit(c.diameter, c.chord, c.arrow)).toBe(0);
      const t = halfTriangle(c.diameter, c.chord, c.arrow);
      expect(add(mul(t.half, t.half), mul(t.upright, t.upright))).toEqual(mul(t.radius, t.radius));
    }
  });
  it('says rightly whether a chord is too short or too long', () => {
    for (let i = 0; i < 1000; i++) {
      const D = random(2, 40), a = random(1, D - 1), c = random(1, D);
      // By floating point, away from equality.
      const gap = c - 2 * Math.sqrt((D / 2) ** 2 - (D / 2 - a) ** 2);
      if (Math.abs(gap) > 1e-9) expect(fit(D, c, a)).toBe(Math.sign(gap));
      else expect(fit(D, c, a)).toBe(0);
    }
  });
});

describe('the edges', () => {
  it('has no arrow when the chord is longer than the diameter, and half the diameter when they are equal', () => {
    expect(arrowOf(10, 11)).toBeNull();
    expect(arrowOf(10, 10)!.arrow).toEqual(frac(5));
  });
  it('has no chord when the arrow is as long as the diameter', () => { for (const a of [10, 11]) { expect(chordOf(10, a)).toBeNull(); expect(() => fit(10, 6, a)).toThrow(RangeError); } });
  it('never rounds: without an exact root it gives the square only', () => {
    expect(arrowOf(10, 5)).toMatchObject({ product: frac(75), root: null, arrow: null, rest: null });
    expect(chordOf(10, 3)).toMatchObject({ product: frac(21), half: null, chord: null });
  });
  it('gives the shorter piece as the arrow', () => { const a = arrowOf(10, 6)!; expect(sign(sub(a.rest!, a.arrow!))).toBe(1); expect(equal(add(a.rest!, a.arrow!), 10)).toBe(true); });
  it('refuses lengths of nothing or less', () => {
    for (const [a, b] of [[0, 5], [5, 0], [-5, 5], [5, -5]] as const) for (const f of [arrowOf, chordOf, diameterOf]) expect(() => f(a, b)).toThrow(RangeError);
  });
});
