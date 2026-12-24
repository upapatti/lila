import { describe, expect, it } from 'vitest';
import { type Frac, div, equal, frac, mul, toNumber } from './fraction.ts';
import { GRAINS, type Grain, PART, type Place, closer, heap, leaning, nearestRound, reason } from './grain.ts';

const grains = Object.keys(GRAINS) as Grain[], places = Object.keys(PART) as Place[];
let seed = 233;
const random = (from: number, to: number) => { seed = (seed * 48271) % 2147483647; return from + (seed % (to - from + 1)); };

describe('the printed numbers', () => {
  it('234: 60 round is 6 high and 600 for coarse grain, 60/11 and 6000/11 for fine, 60/9 and 6000/9 for bearded', () => {
    expect(heap(60, 'coarse')).toEqual({ round: frac(60), height: frac(6), sixth: frac(10), square: frac(100), content: frac(600) });
    expect(heap(60, 'fine')).toMatchObject({ height: frac(60, 11), content: frac(6000, 11) });
    expect(heap(60, 'bearded')).toMatchObject({ height: frac(60, 9), content: frac(6000, 9) });
  });
  it('235: the multipliers 2, 4, and one and a third', () => {
    expect((['wall', 'inner', 'outer'] as const).map((p) => leaning(1, p, 'coarse').multiplier)).toEqual([frac(2), frac(4), frac(4, 3)]);
  });
  const leans = (grain: Grain) => ([['wall', 30], ['inner', 15], ['outer', 45]] as const).map(([p, edge]) => leaning(edge, p, grain));
  it('236 and 237: 30, 15 and 45 all make 60 and 600, so 300, 150 and 450', () => {
    for (const l of leans('coarse')) expect(l.whole).toEqual(heap(60, 'coarse'));
    expect(leans('coarse').map((l) => l.content)).toEqual([frac(300), frac(150), frac(450)]);
  });
  it('note 1 to 236 and 237: the same for fine grain and bearded corn', () => {
    expect(leans('fine').map((l) => l.content)).toEqual([frac(3000, 11), frac(1500, 11), frac(4500, 11)]);
    expect(leans('bearded').map((l) => l.content)).toEqual([frac(3000, 9), frac(1500, 9), frac(4500, 9)]);
  });
  it('Chaturveda on Brahmagupta 50 and 51 (page 316): 144, 75, 726, 72 and 108', () => {
    expect([heap(36, 'bearded'), heap(30, 'coarse'), heap(66, 'fine')].map((h) => h.content)).toEqual([frac(144), frac(75), frac(726)]);
    expect([leaning(18, 'wall', 'bearded'), leaning(27, 'outer', 'bearded')].map((l) => l.content)).toEqual([frac(72), frac(108)]);
  });
});

describe('the reason', () => {
  it('for 60 round: 20 across, a floor of 300, a stack of 1800 and a third of it', () => {
    expect(reason(60, 'coarse')).toEqual({ across: frac(20), floor: frac(300), stack: frac(1800), content: frac(600) });
  });
  it('gives the rule for every size, and a floor of three squares on half the way across', () => {
    for (let i = 0; i < 1000; i++) {
      const round = frac(random(1, 900), random(1, 12)), grain = grains[i % 3]!, h = heap(round, grain), r = reason(round, grain);
      expect(equal(r.content, h.content)).toBe(true);
      expect(equal(div(r.across, 2), h.sixth)).toBe(true);
      expect(equal(r.floor, mul(h.square, 3))).toBe(true);
    }
  });
  it('is 1309/1250 of the heap with the closer circle, about 4.7% too much, for every size', () => {
    for (let i = 0; i < 1000; i++) {
      const round = frac(random(1, 900), random(1, 12)), grain = grains[i % 3]!;
      expect(div(heap(round, grain).content, closer(round, grain))).toEqual(frac(1309, 1250));
    }
    expect(Math.PI / 3 - 1).toBeCloseTo(0.0472, 4);
    expect(Math.round(toNumber(closer(60, 'coarse')))).toBe(573);
    expect(Math.round((60 ** 2 / (12 * Math.PI)) * 6)).toBe(573);
  });
});

describe('random heaps', () => {
  /** Another way: thin rings of grain from the middle out, with the circle taken as three times the way across. */
  const byRings = (round: number, height: number, part: number) => {
    const r = round / 6, n = 400;
    let sum = 0;
    for (let i = 0; i < n; i++) { const x = ((i + 0.5) * r) / n; sum += 6 * x * height * (1 - x / r) * (r / n); }
    return sum * part;
  };
  it('agree with a sum of rings', () => {
    for (let i = 0; i < 1500; i++) {
      const edge = frac(random(1, 400), random(1, 9)), place = places[i % 4]!, grain = grains[random(0, 2)]!, l = leaning(edge, place, grain), part = toNumber(PART[place]);
      const round = toNumber(edge) / part, near = byRings(round, round / GRAINS[grain], part);
      expect(Math.abs(toNumber(l.content) / near - 1)).toBeLessThan(1e-4);
    }
  });
  it('hold the part of a whole heap that they are, and grow with the cube of the way round', () => {
    for (let i = 0; i < 1000; i++) {
      const edge = frac(random(1, 400), random(1, 9)), place = places[i % 4]!, l = leaning(edge, place, 'fine'), twice = leaning(mul(edge, 2), place, 'fine');
      expect(equal(l.content, mul(l.whole.content, PART[place]))).toBe(true);
      expect(equal(twice.content, mul(l.content, 8))).toBe(true);
    }
  });
  it('find the nearest way round again', () => {
    for (let i = 0; i < 1000; i++) {
      const content = frac(random(1, 90000), random(1, 9)), grain = grains[i % 3]!;
      expect(nearestRound(content, grain)).toBe(Math.round(Math.cbrt(toNumber(content) * 36 * GRAINS[grain])));
    }
    for (let round = 1; round < 200; round++) expect(nearestRound(heap(round, 'fine').content, 'fine')).toBe(round);
    // Finding #16: BigInt binary search handles huge heaps instantaneously and exact 0 boundary.
    const huge = nearestRound(10n ** 30n, 'coarse');
    const k = BigInt(huge), target = 8n * 360n * 10n ** 30n;
    expect((2n * k - 1n) ** 3n < target && target <= (2n * k + 1n) ** 3n).toBe(true);
    expect(nearestRound(frac(1, 10000), 'coarse')).toBe(0);
  });
});

it('refuses a heap with nothing round it', () => {
  for (const bad of [0, -3, frac(-1, 2)] as (Frac | number)[]) {
    expect(() => heap(bad, 'coarse')).toThrow(RangeError);
    expect(() => leaning(bad, 'wall', 'fine')).toThrow(RangeError);
    expect(() => closer(bad, 'coarse')).toThrow(RangeError);
    expect(() => nearestRound(bad, 'coarse')).toThrow(RangeError);
  }
});
