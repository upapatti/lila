import { describe, expect, it } from 'vitest';
import { breakOf, judge, landing } from './broken-bamboo.ts';
import { type Num, add, equal, frac, mul, sign, sub, toNumber } from './fraction.ts';

const is = (x: Num, y: Num) => expect(equal(x, y), `${toNumber(x)} is not ${toNumber(y)}`).toBe(true);
let seed = 1150;
const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };

describe('the broken bamboo: printed answers', () => {
  it('entry 148: 32 and 16 give 20 and 12, by the steps of 147', () => {
    const b = breakOf(32, 16)!;
    is(b.square, 256); is(b.difference, 8); is(b.sum, 40); is(b.rest, 24); is(b.fallen, 20); is(b.standing, 12);
    expect(judge(32, 16, 12)).toBe('on');
  });
});

describe('the broken bamboo: independent checks', () => {
  it('two parts chosen first come back from their sum and the ground between', () => {
    // Whole-number triangles, scaled by a fraction: the answer is known before the rule is used.
    for (let i = 0; i < 1000; i++) {
      const n = rand(1, 40), m = n + rand(1, 40), k = rand(1, 30);
      const legs = [frac(m * m - n * n, k), frac(2 * m * n, k)] as const, long = frac(m * m + n * n, k);
      const [up, along] = rand(0, 1) ? legs : [legs[1], legs[0]];
      const b = breakOf(add(up, long), along)!;
      is(b.standing, up); is(b.fallen, long); is(b.difference, sub(long, up));
    }
  });
  it('for any length and distance, the parts make up the bamboo and a right triangle', () => {
    for (let i = 0; i < 1000; i++) {
      const d = rand(1, 12), ground = frac(rand(1, 900), d), bamboo = add(ground, frac(rand(1, 900), rand(1, 12)));
      const b = breakOf(bamboo, ground)!;
      expect(sign(b.standing)).toBe(1);
      is(add(b.fallen, b.standing), bamboo);
      is(add(mul(b.standing, b.standing), mul(ground, ground)), mul(b.fallen, b.fallen));
      expect(judge(bamboo, ground, b.standing)).toBe('on');
    }
  });
  it('agrees with a search by halving', () => {
    for (let i = 0; i < 200; i++) {
      const bamboo = rand(2, 100), ground = rand(1, bamboo - 1);
      let lo = 0, hi = bamboo / 2;
      for (let j = 0; j < 60; j++) {
        const h = (lo + hi) / 2;
        if (Math.sqrt((bamboo - h) ** 2 - h * h) > ground) lo = h; else hi = h;
      }
      expect(toNumber(breakOf(bamboo, ground)!.standing)).toBeCloseTo(lo, 8);
    }
  });
  it('a higher break brings the tip in, down to the root at half, then off the ground', () => {
    const seen = Array.from({ length: 31 }, (_, i) => judge(32, 16, i + 1));
    expect(seen).toEqual([...Array(11).fill('past'), 'on', ...Array(3).fill('short'), 'root', ...Array(15).fill('air')]);
    const up = landing(32, 20);
    expect(up.on).toBe('air');
    if (up.on === 'air') { is(up.gap, 8); is(up.fallen, 12); }
  });
});

describe('the broken bamboo: no answer', () => {
  it('the tip as far off as the bamboo is long, or farther', () => {
    expect(breakOf(32, 32)).toBeNull();
    expect(breakOf(32, 40)).toBeNull();
    expect(breakOf(32, frac(319, 10))).not.toBeNull();
  });
  it('nothing to measure', () => {
    for (const [l, d] of [[0, 1], [-3, 1], [32, 0], [32, -16]] as const) expect(breakOf(l, d)).toBeNull();
  });
  it('a break outside the bamboo', () => {
    for (const h of [0, 32, 40, -1]) expect(() => landing(32, h)).toThrow(RangeError);
  });
});
