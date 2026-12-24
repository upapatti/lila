import { describe, expect, it } from 'vitest';
import { add, div, equal, frac, mul, sub, toNumber } from './fraction.ts';
import { meeting, nearestTenth, paths } from './peacock-and-snake.ts';

let seed = 149;
const random = (min: number, max: number) => { seed = (seed * 48271) % 2147483647; return min + (seed % (max - min + 1)); };

describe('the printed numbers', () => {
  it('entry 150: pillar 9 and distance 27 meet at 12, by the steps of entry 149', () => {
    expect(meeting(9, 27)).toEqual({ square: frac(81), quotient: frac(3), remainder: frac(24), meets: frac(12), path: frac(15) });
  });
  it('entry 150 and its note 4: each goes 15', () => {
    const p = paths(9, 27, 12);
    expect([p.snake, p.peacock.exact, p.longer]).toEqual([frac(15), frac(15), 'neither']);
  });
});

describe('against other methods', () => {
  it('finds the meeting of 2000 triangles made from whole-number triples', () => {
    for (let i = 0; i < 2000; i++) {
      const n = random(1, 30), m = n + random(1, 30), k = frac(random(1, 20), random(1, 20));
      const legs = [mul(k, m * m - n * n), mul(k, 2 * m * n)] as const, slant = mul(k, m * m + n * n);
      const [pillar, ground] = i % 2 ? legs : [legs[1], legs[0]];
      const found = meeting(pillar, add(ground, slant))!;
      expect(equal(found.meets, ground) && equal(found.path, slant)).toBe(true);
    }
  });
  it('agrees with halving the ground again and again, for 1000 random cases', () => {
    for (let i = 0; i < 1000; i++) {
      const pillar = random(1, 60), snake = pillar + random(1, 90);
      let low = 0, high = snake;
      for (let j = 0; j < 60; j++) { const x = (low + high) / 2; if (Math.hypot(pillar, x) < snake - x) low = x; else high = x; }
      const { meets } = meeting(pillar, snake)!;
      expect(toNumber(meets)).toBeCloseTo(low, 8);
      expect(paths(pillar, snake, meets).longer).toBe('neither');
      const step = frac(1, 1000);
      expect(paths(pillar, snake, add(meets, step)).longer).toBe('peacock');
      if (toNumber(meets) > 0.001) expect(paths(pillar, snake, sub(meets, step)).longer).toBe('snake');
    }
  });
  it('gives the nearest tenth of a root', () => {
    for (let i = 0; i < 2000; i++) {
      const x = frac(random(0, 90000), random(1, 40));
      expect(Number(nearestTenth(x))).toBe(Math.round(Math.sqrt(toNumber(x)) * 10));
    }
    expect([nearestTenth(225), nearestTenth(div(1, 400)), nearestTenth(0)]).toEqual([150n, 1n, 0n]);
  });
});

describe('where there is no meeting', () => {
  it('says so when the snake starts nearer than the pillar is high', () => { expect(meeting(9, 8)).toBeNull(); expect(meeting(9, frac(89, 10))).toBeNull(); });
  it('meets at the hole itself when the two are equal', () => expect(meeting(9, 9)!.meets).toEqual(frac(0)));
  it('refuses lengths of nothing, and points off the path', () => {
    for (const [a, b] of [[0, 9], [9, 0], [-1, 5], [5, -1]] as const) expect(() => meeting(a, b)).toThrow(RangeError);
    expect(() => paths(9, 27, 28)).toThrow(RangeError);
    expect(() => paths(9, 27, -1)).toThrow(RangeError);
  });
});
