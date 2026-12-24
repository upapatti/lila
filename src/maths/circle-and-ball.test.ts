import { describe, expect, it } from 'vitest';
import { RATIO, acrossOf, areaFromSquare, aroundInside, measures, oblong, oneIn, roughBall, roundOf } from './circle-and-ball.ts';
import { add, frac, toNumber } from './fraction.ts';

const mixed = (whole: number, n: number, d: number) => add(whole, frac(n, d));

describe('the printed numbers', () => {
  it('entry 202: 7 across is 21 1239/1250 round, or roughly 22', () => {
    expect(roundOf(7, 'close')).toEqual(mixed(21, 1239, 1250));
    expect(roundOf(7, 'rough')).toEqual(frac(22));
  });
  it('entry 202: 22 round is 7 11/3927 across, or roughly 7', () => {
    expect(acrossOf(22, 'close')).toEqual(mixed(7, 11, 3927));
    expect(acrossOf(22, 'rough')).toEqual(frac(7));
  });
  it('entry 204: area, net and ball for 7 across', () => {
    const m = measures(7, 'close');
    expect(m.area).toEqual(mixed(38, 2423, 5000));
    expect(m.net).toEqual(mixed(153, 1173, 1250));
    expect(m.ball).toEqual(mixed(179, 1487, 2500));
  });
  it('entry 205: the same area, not 2423/50 as misprinted, and the rough area and ball', () => {
    expect(areaFromSquare(7, 'close')).toEqual(mixed(38, 2423, 5000));
    expect(areaFromSquare(7, 'rough')).toEqual(frac(77, 2));
    expect(roughBall(7)).toEqual(mixed(179, 2, 3));
  });
  it('note 3 to 203: 14 across gives an oblong of 7 by 22, or 21 1239/1250', () => {
    expect(oblong(14, 'rough')).toMatchObject({ short: frac(7), long: frac(22) });
    expect(oblong(14, 'close').long).toEqual(mixed(21, 1239, 1250));
  });
});

describe('any circle', () => {
  it('agrees with whole-number sums done another way, 2000 times', () => {
    let seed = 7;
    const next = (n: number) => { seed = (seed * 48271) % 2147483647; return 1 + (seed % n); };
    for (let i = 0; i < 2000; i++) {
      const n = BigInt(next(5000)), d = BigInt(next(90)), across = frac(n, d);
      for (const [by, p, q] of [['close', 3927n, 1250n], ['rough', 22n, 7n]] as const) {
        const m = measures(across, by), o = oblong(across, by);
        // d x d x p/q over 4, times 4, and d cubed over 6, each as one fraction.
        expect(m.area).toEqual(frac(n * n * p, d * d * q * 4n));
        expect(m.net).toEqual(frac(n * n * p, d * d * q));
        expect(m.ball).toEqual(frac(n * n * n * p, d * d * d * q * 6n));
        expect(o.area).toEqual(m.area);
        expect(areaFromSquare(across, by)).toEqual(m.area);
        expect(acrossOf(m.round, by)).toEqual(across);
      }
      expect(roughBall(across)).toEqual(measures(across, 'rough').ball);
    }
  });
  it('has nothing to say about a circle of no size', () => {
    for (const bad of [0, -7, frac(-1, 2)]) for (const f of [roundOf, acrossOf, measures, oblong, areaFromSquare]) expect(() => f(bad, 'close')).toThrow(RangeError);
    expect(() => roughBall(0)).toThrow(RangeError);
  });
});

describe('how close (ours)', () => {
  it('3927/1250 is too large by 1 part in about 428,000, and 22/7 by 1 in about 2,500', () => {
    expect(toNumber(RATIO.close)).toBeGreaterThan(Math.PI);
    expect(Math.round(oneIn('close') / 1000)).toBe(428);
    expect(Math.round(oneIn('rough') / 100)).toBe(25);
  });
  it('note 4 to 201, worked again: 384 sides in a circle of 1250 come to 3927, to the nearest whole number', () => {
    const f = aroundInside(1250, 6);
    expect(f.sides).toBe(384);
    expect(f.around).toBeCloseTo(384 * 1250 * Math.sin(Math.PI / 384), 6);
    expect(f.around.toFixed(2)).toBe('3926.95');
    // The note's own surds for a circle of 100 are rough: 673 for the twelve-sided figure, 98683 for the way round.
    expect((aroundInside(100, 1).side ** 2).toFixed(1)).toBe('669.9');
    expect(Math.round(aroundInside(100, 6).around ** 2)).toBe(98694);
  });
});
