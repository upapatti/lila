import { describe, expect, it } from 'vitest';
import { type Num, add, equal, frac, mul, sub } from './fraction.ts';
import { farLamp, forgotten } from './far-lamp.ts';
import { distanceOf, shadowOf, toCubits, toFingers } from './lamp.ts';

const same = (a: Num, b: Num) => expect(equal(a, b), `${JSON.stringify(a, (_, x) => (typeof x === 'bigint' ? String(x) : x))} is not ${JSON.stringify(b, (_, x) => (typeof x === 'bigint' ? String(x) : x))}`).toBe(true);
const book = { stick: 12, first: 8, second: 12, moved: toFingers(2) };

describe('the printed numbers', () => {
  it('entry 246: 52 between the tips, a difference of 4, bases of 104 and 156, and 6 1/2 cubits both ways', () => {
    const r = farLamp(book)!;
    same(book.moved, 48);
    same(r.between, 52);
    same(r.difference, 4);
    same(r.first.product, 416);
    same(r.first.base, 104);
    same(r.second.base, 156);
    same(toCubits(r.first.flame), frac(13, 2));
    same(toCubits(r.second.flame), frac(13, 2));
  });
  it('the note to rule 54 of Brahmagupta (page 318): 12, 15 and 18, moved 22, give 25, 3, 375, 450, 125, 150 and 100', () => {
    const r = farLamp({ stick: 12, first: 15, second: 18, moved: 22 })!;
    [r.between, r.difference, r.first.product, r.second.product, r.first.base, r.second.base, r.first.flame, r.second.flame].forEach((x, i) => same(x, [25, 3, 375, 450, 125, 150, 100, 100][i]!));
  });
  it('with 48 in place of 52 it gives 96, which is as far as the stick, and 144', () => {
    const w = forgotten(book)!;
    same(w.base, 96);
    same(w.flame, 144);
  });
});

describe('against an independent method', () => {
  let seed = 245;
  const random = (n: number) => { seed = (seed * 48271) % 2147483647; return (seed % n) + 1; };
  const some = () => frac(random(80), random(12));
  it('finds a hidden lamp again from the two shadows it makes', () => {
    for (let i = 0; i < 3000; i++) {
      const stick = some(), distance = some(), moved = some(), flame = add(stick, some());
      const first = shadowOf(stick, distance, flame)!.shadow, second = shadowOf(stick, add(distance, moved), flame)!.shadow;
      const m = { stick, first, second, moved }, r = farLamp(m)!, w = forgotten(m)!;
      same(r.first.base, add(distance, first));
      same(r.second.base, add(add(distance, moved), second));
      same(r.first.flame, flame);
      same(r.second.flame, flame);
      // The slip gives the way to the stick itself, and leaves out its length.
      same(w.base, distance);
      same(w.flame, sub(flame, stick));
    }
  });
  it('any two shadows, the second longer, have exactly one lamp, and it is where two straight rays cross', () => {
    for (let i = 0; i < 2000; i++) {
      const stick = some(), first = some(), second = add(first, some()), moved = some(), r = farLamp({ stick, first, second, moved })!;
      const away = sub(r.first.base, first);
      same(shadowOf(stick, away, r.first.flame)!.shadow, first);
      same(shadowOf(stick, add(away, moved), r.first.flame)!.shadow, second);
      same(distanceOf(stick, first, r.first.flame)!.distance, away);
      // Cramer: up = stick (x + first) / first and up = stick (x + moved + second) / second.
      const up = frac(stick.n, stick.d), cross = mul(add(sub(moved, first), second), first);
      same(mul(r.first.base, sub(second, first)), cross);
      same(mul(r.first.flame, first), mul(up, r.first.base));
    }
  });
});

describe('no answer', () => {
  it('when the shadows are equal, or the second is shorter', () => {
    for (const second of [8, 7, frac(1, 2)]) {
      expect(farLamp({ ...book, second })).toBeNull();
      expect(forgotten({ ...book, second })).toBeNull();
    }
  });
  it('refuses lengths of nothing or less', () => {
    for (const bad of [{ stick: 0 }, { first: 0 }, { second: -1 }, { moved: 0 }]) expect(() => farLamp({ ...book, ...bad })).toThrow(RangeError);
  });
});
