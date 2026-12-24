import { describe, expect, it } from 'vitest';
import { add, equal, frac, mul, toNumber } from './fraction.ts';
import { CIRCLE, NUMBERS, returns, sideByRule, trueSide, walkRound } from './polygons.ts';

const shapes = [3, 4, 5, 6, 7, 8, 9];

/** 120000 x sin(180 degrees / n) in whole numbers: Machin's pi and the sine series, scaled by 10^40. */
const ONE = 10n ** 40n;
const arctan = (k: bigint) => { let t = ONE / k, s = 0n; for (let i = 0n; t; i++) { s += (i % 2n ? -t : t) / (2n * i + 1n); t /= k * k; } return s; };
const PI = 4n * (4n * arctan(5n) - arctan(239n));
const precise = (n: number) => {
  const x = PI / BigInt(n);
  let t = x, s = 0n;
  for (let i = 1n; t; i += 2n) { s += t; t = (-t * x / ONE) * x / ONE / ((i + 1n) * (i + 2n)); }
  return Number((s * 120000n) / 10n ** 30n) / 1e10;
};

describe('the rule', () => {
  it('entry 212: the seven sides in a circle 2000 across', () => {
    const printed: [number, number, number][] = [[1732, 1, 20], [1414, 13, 60], [1175, 17, 30], [1000, 0, 1], [867, 7, 12], [765, 11, 30], [683, 17, 20]];
    shapes.forEach((n, i) => { const [w, a, b] = printed[i]!; expect(equal(sideByRule(n, 2000)!.side, add(w, frac(a, b))), String(n)).toBe(true); });
  });
  it('entries 209 to 211: gives back its own numbers for a circle 120000 across', () => {
    expect(shapes.map((n) => toNumber(sideByRule(n, 120000)!.side))).toEqual([103923, 84853, 70534, 60000, 52055, 45922, 41031]);
  });
  it('agrees with cross multiplication for random circles', () => {
    for (let i = 0; i < 1500; i++) {
      const n = 3 + (i % 7), a = 1 + Math.floor(Math.random() * 1e6), b = 1 + Math.floor(Math.random() * 999), { side } = sideByRule(n, frac(a, b))!;
      expect(side.n * 120000n * BigInt(b)).toBe(BigInt(NUMBERS[n]!) * BigInt(a) * side.d);
    }
  });
  it('has no answer for other figures or without a circle', () => {
    for (const [n, d] of [[2, 2000], [10, 2000], [6.5, 2000], [6, 0], [6, -5]] as const) expect(sideByRule(n, d)).toBeNull();
  });
});

describe('how good the numbers are (ours)', () => {
  it('finds the true sides, checked with forty-digit whole numbers', () => {
    for (const n of shapes) expect(Math.abs(trueSide(n, CIRCLE) - precise(n))).toBeLessThan(1e-7);
  });
  it('is about 11 too small for seven and nine, and the nearest whole number for the others', () => {
    const out = shapes.map((n) => Number((NUMBERS[n]! - precise(n)).toFixed(2)));
    expect(out).toEqual([-0.05, 0.19, -0.23, 0, -11.05, -0.01, -11.42]);
    expect(shapes.filter((n) => Math.round(precise(n)) !== NUMBERS[n])).toEqual([7, 9]);
  });
  it('closes exactly only for six', () => {
    expect(shapes.filter((n) => returns(n, NUMBERS[n]!, CIRCLE))).toEqual([6]);
    expect(walkRound(6, 1000, 2000)!.rest).toBe(0);
  });
  it('leaves about 1.4 and 1.8 open in the circle of entry 212', () => {
    const rest = shapes.map((n) => Number(walkRound(n, sideByRule(n, 2000)!.side, 2000)!.rest.toFixed(3)));
    expect(rest).toEqual([0.005, -0.018, 0.024, 0, 1.431, 0.002, 1.822]);
  });
});

describe('chords laid round the circle', () => {
  it('ends where a walk from point to point ends', () => {
    for (let i = 0; i < 1500; i++) {
      const n = 3 + (i % 7), d = 10 + Math.floor(Math.random() * 5000), chord = 1 + Math.floor(Math.random() * (d - 1)), w = walkRound(n, chord, d)!, r = d / 2;
      // Each point from the one before: along the line to the centre, then square to it. No angles.
      let x = 0, y = r;
      const back = (chord * chord) / d, off = Math.sqrt(chord * chord - back * back);
      for (let k = 0; k < n; k++) [x, y] = [x - (x / r) * back + (y / r) * off, y - (y / r) * back - (x / r) * off];
      const angle = w.arc * n;
      expect(Math.hypot(x - r * Math.sin(angle), y - r * Math.cos(angle)) / d).toBeLessThan(1e-9);
      expect(w.rest).toBeCloseTo(r * (2 * Math.PI - angle), 6);
    }
  });
  it('knows an exact return after more than one turn', () => {
    expect(returns(3, 1000, 2000)).toBe(false);
    expect(returns(4, 2000, 2000)).toBe(true);
    expect(walkRound(4, 2000, 2000)!.turns).toBeCloseTo(2);
  });
  it('refuses a chord that doesn’t fit', () => {
    for (const c of [0, -1, 2001]) expect(walkRound(5, c, 2000)).toBeNull();
    for (const s of [0, -3, 3.5, NaN]) expect(walkRound(s, 1000, 2000)).toBeNull();
    expect(walkRound(4, 1000, -2000)).toBeNull();
    for (const [s, d] of [[0, 2000], [2, 2000], [3.5, 2000], [4, 0], [4, -10]] as const) expect(() => trueSide(s, d)).toThrow(RangeError);
    for (const s of [0, -3, 3.5, NaN]) expect(() => returns(s, 1000, 2000)).toThrow(RangeError);
    expect(returns(3, 5000, 2000)).toBe(false);
    expect(returns(3, 0, 2000)).toBe(false);
    expect(returns(3, 1000, -2000)).toBe(false);
  });
});

describe('the proofs in note 2 to 209 that the page sets aside', () => {
  const root = Math.sqrt, arrow = (c: number) => (CIRCLE - root(CIRCLE ** 2 - c * c)) / 2;
  it('five: the words give about 74164, and the assumed chord has the arrow 41479, not 41435', () => {
    expect(Math.round(root(5 * 60000 ** 2) - 60000)).toBe(74164);
    expect(Math.round(arrow(114140))).toBe(41479);
  });
  it('nine: the height comes out about 26125, not 21989', () => {
    const c = toNumber(mul(NUMBERS[4]!, frac(1, 2)));
    expect(Math.round(arrow(NUMBERS[3]!) - arrow(c))).toBe(26125);
  });
});
