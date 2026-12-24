import { describe, expect, it } from 'vitest';
import { type Frac, add, equal, frac, sub, toNumber } from './fraction.ts';
import { FINGERS, distanceOf, flameOf, shadowOf, toCubits, toFingers } from './lamp.ts';

const half = toCubits(12);
const same = (a: Frac, n: number, d = 1) => expect(`${a.n}/${a.d}`).toBe(`${frac(n, d).n}/${frac(n, d).d}`);

describe('the printed numbers', () => {
  it('entry 5: 24 fingers in a cubit', () => {
    expect(FINGERS).toBe(4 * 6);
    same(half, 1, 2);
    same(toFingers(half), 12);
  });
  it('entry 241: a stick of 12 fingers, 3 cubits from a flame 7/2 up, has a shadow of 1/2, 12 fingers', () => {
    const s = shadowOf(half, 3, frac(7, 2))!;
    same(s.product, 3, 2);
    same(s.above, 3);
    same(s.shadow, 1, 2);
    same(toFingers(s.shadow), 12);
  });
  it('entry 241: the numbers as 1893 swaps them would not give the printed answer', () => {
    expect(equal(toFingers(shadowOf(half, frac(7, 2), 3)!.shadow), 12)).toBe(false);
  });
  it('entry 243: a shadow of 16 fingers, 2/3, at 3 cubits puts the flame at 11/4', () => {
    same(toCubits(16), 2, 3);
    const f = flameOf(half, 3, toCubits(16))!;
    same(f.above, 9, 4);
    same(f.flame, 11, 4);
  });
  it('entry 244: a shadow of 2/3 and a flame at 11/4 put the stick 3 cubits away', () => {
    const d = distanceOf(half, frac(2, 3), frac(11, 4))!;
    same(d.above, 9, 4);
    same(d.product, 3, 2);
    same(d.distance, 3);
  });
  it('the commentator on rule 53 of Brahmagupta (page 317): 100, 110 and 12 give 1320, 88 and 15', () => {
    const s = shadowOf(12, 110, 100)!;
    expect([s.product, s.above, s.shadow].map(toNumber)).toEqual([1320, 88, 15]);
  });
});

describe('against an independent method', () => {
  let seed = 240;
  const random = (n: number) => { seed = (seed * 48271) % 2147483647; return (seed % n) + 1; };
  it('the flame, the stick’s top and the tip lie on one straight line, and each rule undoes the others', () => {
    for (let i = 0; i < 3000; i++) {
      const stick = frac(random(60), random(12)), distance = frac(random(90), random(12)), flame = add(stick, frac(random(90), random(12)));
      const { shadow } = shadowOf(stick, distance, flame)!, tip = add(distance, shadow);
      // Twice the area of the triangle (0, flame), (distance, stick), (tip, 0), on whole numbers. It is 0 on a straight line.
      const area = distance.n * tip.d * -flame.n * stick.d - tip.n * distance.d * (stick.n * flame.d - flame.n * stick.d);
      expect(area, `case ${i}`).toBe(0n);
      expect(equal(flameOf(stick, distance, shadow)!.flame, flame)).toBe(true);
      expect(equal(distanceOf(stick, shadow, flame)!.distance, distance)).toBe(true);
    }
  });
  it('the shadow is as long as the stick exactly when the flame is as far above its top as it is away', () => {
    for (let d = 1; d <= 40; d++) for (let up = 1; up <= 40; up++) expect(equal(shadowOf(5, d, 5 + up)!.shadow, 5)).toBe(d === up);
  });
  it('a higher flame gives a shorter shadow, as note 2 to 240 says, and a farther stick a longer one', () => {
    for (let i = 1; i < 60; i++) {
      expect(toNumber(sub(shadowOf(3, 7, 3 + i)!.shadow, shadowOf(3, 7, 4 + i)!.shadow))).toBeGreaterThan(0);
      expect(toNumber(sub(shadowOf(3, i + 1, 9)!.shadow, shadowOf(3, i, 9)!.shadow))).toBeGreaterThan(0);
    }
  });
});

describe('no answer', () => {
  it('has no shadow’s end, and no distance, when the flame is level with the stick’s top or lower', () => {
    for (const flame of [half, frac(1, 4), 0]) {
      expect(shadowOf(half, 3, flame)).toBeNull();
      expect(distanceOf(half, 1, flame)).toBeNull();
    }
  });
  it('has no height without a shadow', () => expect(flameOf(half, 3, 0)).toBeNull());
  it('has no shadow right under the flame', () => same(shadowOf(half, 0, 3)!.shadow, 0));
  it('refuses a stick of nothing and lengths below nothing', () => {
    expect(() => shadowOf(0, 3, 4)).toThrow(RangeError);
    expect(() => flameOf(1, -3, 4)).toThrow(RangeError);
    expect(() => distanceOf(1, 3, -4)).toThrow(RangeError);
  });
});
