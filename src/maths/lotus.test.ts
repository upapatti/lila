import { describe, expect, it } from 'vitest';
import { add, equal, frac, mul, sign, sub, toNumber } from './fraction.ts';
import { judge, lotus, reach } from './lotus.ts';

const half = frac(1, 2);
/** Always the same numbers, so a failure can be found again. */
function* random(count: number) {
  let s = 153;
  const next = (n: number) => { s = (s * 48271) % 2147483647; return 1 + (s % n); };
  for (let i = 0; i < count; i++) yield [frac(next(60), next(12)), frac(next(60), next(12))] as const;
}

describe('the printed example', () => {
  it('entry 153: a span above, 2 cubits away, 15/4 deep, a stalk of 17/4', () => {
    expect(lotus(half, 2)).toEqual({ squared: frac(4), sum: frac(8), less: frac(15, 2), depth: frac(15, 4), more: frac(17, 2), stalk: frac(17, 4) });
    expect(reach(frac(15, 4), half)).toEqual({ squared: frac(4), exact: frac(2), hundredths: 200 });
    expect(judge(frac(15, 4), half, 2)).toBe('exact');
  });
});

describe('any lotus', () => {
  it('fits the right triangle of entries 134 and 135, in 2000 random cases', () => {
    let found = 0;
    for (const [above, side] of random(2000)) {
      const l = lotus(above, side);
      expect(l === null).toBe(toNumber(side) <= toNumber(above));
      if (!l) continue;
      found++;
      expect(sign(l.depth)).toBe(1);
      expect(equal(sub(l.stalk, l.depth), above)).toBe(true);
      expect(equal(mul(l.stalk, l.stalk), add(mul(l.depth, l.depth), mul(side, side)))).toBe(true);
      expect(reach(l.depth, above).exact).toEqual(side);
      expect(judge(l.depth, above, side)).toBe('exact');
      expect(judge(mul(l.depth, frac(999, 1000)), above, side)).toBe('shallow');
      expect(judge(mul(l.depth, frac(1001, 1000)), above, side)).toBe('deep');
    }
    expect(found).toBeGreaterThan(500);
  });
  it('goes under where a circle about the root meets the water, in 2000 random cases', () => {
    for (const [depth, above] of random(2000)) {
      const d = toNumber(depth), s = d + toNumber(above);
      // Turns the stalk until its tip is level with the water.
      let low = 0, high = Math.PI / 2;
      for (let i = 0; i < 60; i++) { const mid = (low + high) / 2; if (s * Math.cos(mid) > d) low = mid; else high = mid; }
      const far = s * Math.sin(low), r = reach(depth, above);
      expect(Math.sqrt(toNumber(r.squared))).toBeCloseTo(far, 6);
      expect(Math.abs(r.hundredths - 100 * far)).toBeLessThan(0.5001);
    }
  });
});

describe('no answer', () => {
  it('has no depth when the distance is not more than the height above the water', () => {
    expect([lotus(1, 1), lotus(half, half), lotus(2, 1)]).toEqual([null, null, null]);
    expect(lotus(1, frac(101, 100))).not.toBeNull();
  });
  it('refuses lengths of nothing or less', () => {
    for (const bad of [0, -1]) {
      expect(() => lotus(bad, 2)).toThrow(RangeError);
      expect(() => lotus(half, bad)).toThrow(RangeError);
      expect(() => reach(bad, half)).toThrow(RangeError);
      expect(() => reach(1, bad)).toThrow(RangeError);
      expect(() => judge(1, half, bad)).toThrow(RangeError);
    }
  });
});
