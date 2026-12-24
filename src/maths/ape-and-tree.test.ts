import { describe, expect, it } from 'vitest';
import { journeys, leap } from './ape-and-tree.ts';
import { add, equal, frac, mul, sub, toNumber } from './fraction.ts';

let seed = 155;
const random = (min: number, max: number) => { seed = (seed * 48271) % 2147483647; return min + (seed % (max - min + 1)); };

describe('the printed numbers', () => {
  it('entry 155: a tree of 100 and a pond 200 away give a leap of 50, by the steps of entry 154', () => {
    expect(leap(100, 200)).toEqual({ product: frac(20000), divisor: frac(400), leap: frac(50), upright: frac(150), slant: frac(250), each: frac(300) });
  });
  it('the note to 155: the hypotenuse is 250, so both go 300', () => {
    const j = journeys(100, 200, 50);
    expect([j.climber, j.slant.exact, j.longer]).toEqual([frac(300), frac(250), 'neither']);
  });
  it('Chaturveda on Brahmagupta 12, 39 (1817, page 308): hill 12, town 48, rise 8, slant 52, each 60', () => {
    const l = leap(12, 48);
    expect([l.leap, l.upright, l.slant, l.each]).toEqual([frac(8), frac(20), frac(52), frac(60)]);
  });
});

describe('against other methods', () => {
  it('finds the leap in 2000 triangles made from whole-number triples', () => {
    for (let i = 0; i < 2000; i++) {
      const n = random(1, 30), m = n + random(1, 30), k = frac(random(1, 20), random(1, 20));
      const legs = [mul(k, m * m - n * n), mul(k, 2 * m * n)] as const, slant = mul(k, m * m + n * n);
      const [upright, pond] = i % 2 ? legs : [legs[1], legs[0]];
      // Equal journeys: leap + slant = (upright - leap) + pond.
      const height = mul(frac(1, 2), sub(add(upright, pond), slant)), found = leap(sub(upright, height), pond);
      expect(equal(found.leap, height) && equal(found.slant, slant)).toBe(true);
    }
  });
  it('agrees with halving again and again, for 1000 random cases', () => {
    for (let i = 0; i < 1000; i++) {
      const tree = random(1, 200), pond = random(1, 400);
      let low = 0, high = tree;
      for (let j = 0; j < 60; j++) { const x = (low + high) / 2; if (x + Math.hypot(tree + x, pond) < tree + pond) low = x; else high = x; }
      const { leap: x } = leap(tree, pond), step = frac(1, 1000);
      expect(toNumber(x)).toBeCloseTo(low, 8);
      expect(journeys(tree, pond, x).longer).toBe('neither');
      expect(journeys(tree, pond, add(x, step)).longer).toBe('leaper');
      expect(journeys(tree, pond, sub(x, step)).longer).toBe('climber');
    }
  });
  it('gives Brahmagupta’s rule: the distance as a multiple of the height, over the multiple and two', () => {
    for (let i = 0; i < 1000; i++) {
      const tree = random(1, 200), times = random(1, 40);
      expect(equal(leap(tree, tree * times).leap, frac(tree * times, times + 2))).toBe(true);
    }
  });
  it('never leaps as high as the tree, nor half as far as the pond', () => {
    for (let i = 0; i < 1000; i++) {
      const tree = random(1, 500), pond = random(1, 500), x = toNumber(leap(tree, pond).leap);
      expect(x < tree && x < pond / 2).toBe(true);
    }
  });
});

describe('what is refused', () => {
  it('no tree, no distance, or a leap down', () => {
    for (const [a, b] of [[0, 9], [9, 0], [-1, 5], [5, -1]] as const) { expect(() => leap(a, b)).toThrow(RangeError); expect(() => journeys(a, b, 1)).toThrow(RangeError); }
    expect(() => journeys(100, 200, -1)).toThrow(RangeError);
  });
  it('a leap longer than the whole other journey is simply too long', () => expect(journeys(10, 10, 21).longer).toBe('leaper'));
});
