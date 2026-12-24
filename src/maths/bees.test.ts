import { describe, expect, it } from 'vitest';
import { type Frac, type Num, add, div, equal, floor, frac, mul, sqrt, sub } from './fraction.ts';
import { rootRule, solve68, swarm68 } from './root.ts';
import { supposition, swarm54 } from './supposition.ts';

const is = (x: Num | null, y: Num) => { expect(x).not.toBeNull(); expect(equal(x!, y), `${JSON.stringify(x, (_, v) => typeof v === 'bigint' ? String(v) : v)}`).toBe(true); };

// Repeatable random whole numbers, lo to hi inclusive.
let seed = 1150;
const rand = (lo: number, hi: number) => {
  seed = (seed * 48271) % 2147483647;
  return lo + (seed % (hi - lo + 1));
};

describe('fractions', () => {
  it('agree with cross-multiplied whole numbers', () => {
    for (let i = 0; i < 2000; i++) {
      const [a, b, c, d] = [rand(-99, 99), rand(1, 99), rand(1, 99), rand(1, 99)];
      const x = frac(a, b), y = frac(c, d);
      const check = (r: Frac, n: number, m: number) => expect(r.n * BigInt(m)).toBe(r.d * BigInt(n));
      check(add(x, y), a * d + c * b, b * d);
      check(sub(x, y), a * d - c * b, b * d);
      check(mul(x, y), a * c, b * d);
      check(div(x, y), a * d, b * c);
      expect(floor(x)).toBe(Math.floor(a / b));
    }
  });
  it('take exact roots only', () => {
    for (let i = 0; i < 3000; i++) {
      const r = Math.sqrt(i);
      if (Number.isInteger(r)) is(sqrt(i), r); else expect(sqrt(i)).toBeNull();
    }
    is(sqrt(frac(225, 16)), frac(15, 4));
    is(sqrt((10n ** 40n + 1n) ** 2n), 10n ** 40n + 1n);
    expect(sqrt(-4)).toBeNull();
  });
});

describe('supposition (entry 50)', () => {
  const left = (x: Num) => swarm54(x).left;

  it('entry 54: printed steps for the assumed 30, answer 15', () => {
    const s = swarm54(30);
    is(s.fifth, 6); is(s.third, 10); is(s.difference, 4); is(s.triple, 12); is(s.left, 2);
    is(supposition(1, 30, left).answer, 15);
    is(supposition(1, 1, left).answer, 15);
  });
  it('entry 51: the assumed 3 gives 17/4, answer 48', () => {
    const q = (x: Num) => {
      const five = mul(x, 5);
      const tenth = div(sub(five, div(five, 3)), 10);
      return [3, 2, 4].reduce<Frac>((t, k) => add(t, div(x, k)), tenth);
    };
    const s = supposition(68, 3, q);
    is(s.result, frac(17, 4)); is(s.answer, 48);
  });
  it('entry 52: 120 lotuses; entry 53: 540 nishkas', () => {
    is(supposition(6, 1, (x) => [3, 5, 6, 4].reduce<Frac>((t, k) => sub(t, div(x, k)), add(x, 0))).answer, 120);
    const s = supposition(63, 1, (x) => [[1, 2], [2, 9], [1, 4], [6, 10]].reduce<Frac>((t, [n, d]) => sub(t, mul(t, frac(n, d))), add(x, 0)));
    is(s.result, frac(7, 60)); is(s.answer, 540);
  });
  it('entry 54 with other remainders matches a search in whole numbers', () => {
    for (let k = 1; k <= 40; k++) {
      let found = 0;
      // Multiplied by 15: 3x + 5x + 3(5x - 3x) + 15k = 15x
      for (let x = 1; x <= 1000; x++) if (3 * x + 5 * x + 3 * (5 * x - 3 * x) + 15 * k === 15 * x) found = x;
      is(supposition(k, frac(rand(1, 500), rand(1, 9)), left).answer, found);
    }
  });
  it('random proportional questions, checked by putting the answer back', () => {
    for (let i = 0; i < 1000; i++) {
      const parts = [frac(rand(1, 9), rand(20, 40)), frac(rand(1, 9), rand(20, 40))];
      const hidden = rand(1, 5000);
      const q = (x: Num) => parts.reduce<Frac>((t, p) => sub(t, mul(x, p)), add(x, 0));
      is(supposition(q(hidden), rand(1, 500), q).answer, hidden);
    }
  });
  it('fails on entry 68, where a square root is taken', () => {
    const q = (x: Num) => swarm68(sqrt(div(x, 2))!).left;
    is(supposition(2, 162, q).answer, 36);
    is(supposition(2, 72, q).answer, 72);
  });
  it('refuses zero', () => {
    expect(() => supposition(1, 0, left)).toThrow(RangeError);
    expect(() => supposition(1, 5, (x) => sub(x, x))).toThrow(RangeError);
  });
});

describe('the root rule (entries 62-63)', () => {
  it('entry 64: printed steps, 16 geese', () => {
    const s = rootRule({ given: 2, coefficient: frac(7, 2), kind: 'subtracted' })!;
    is(s.half, frac(7, 4)); is(s.halfSquared, frac(49, 16)); is(s.sum, frac(81, 16)); is(s.rootOfSum, frac(9, 4)); is(s.root, 4); is(s.answer, 16);
  });
  it('entry 65: 961', () => is(rootRule({ given: 1240, coefficient: 9, kind: 'added' })!.answer, 961));
  it('entry 66: printed steps, 144 geese', () => {
    const s = rootRule({ given: 6, coefficient: 10, fraction: frac(1, 8), kind: 'subtracted' })!;
    is(s.unity, frac(7, 8)); is(s.dividedCoefficient, frac(80, 7)); is(s.dividedGiven, frac(48, 7)); is(s.half, frac(40, 7)); is(s.answer, 144);
  });
  it('entry 67: printed steps, 100 arrows', () => {
    const s = rootRule({ given: 10, coefficient: 4, fraction: frac(1, 2), kind: 'subtracted' })!;
    is(s.dividedGiven, 20); is(s.dividedCoefficient, 8); is(s.answer, 100);
  });
  it('entry 68: half the swarm 36, whole swarm 72', () => {
    const s = solve68(2)!;
    is(s.given, 1); is(s.coefficient, frac(1, 2)); is(s.halfSwarm, 36); is(s.swarm, 72);
    is(swarm68(6).left, 2);
  });
  it('entry 69: 576', () => is(rootRule({ given: 1200, coefficient: 18, fraction: frac(1, 3), kind: 'added' })!.answer, 576));
  it('entry 68 with other remainders matches a search in whole numbers', () => {
    for (let k = 1; k <= 200; k++) {
      let found = 0;
      // x = 2 s s, multiplied by 9: 9s + 16 s s + 9k = 18 s s
      for (let s = 1; s <= 100; s++) if (9 * s + 16 * s * s + 9 * k === 18 * s * s) found = 2 * s * s;
      const answer = solve68(k);
      if (found) is(answer!.swarm, found);
      else if (answer) expect(answer.swarm.d === 1n && Number.isInteger(Math.sqrt(Number(answer.swarm.n) / 2))).toBe(false);
    }
  });
  it('random questions built from a known quantity', () => {
    let tried = 0;
    while (tried < 2000) {
      const r = frac(rand(1, 60), rand(1, 6)), a = frac(rand(0, 40), rand(1, 6)), f = frac(rand(0, 8), 9);
      const kind = rand(0, 1) ? 'subtracted' as const : 'added' as const;
      const op = kind === 'added' ? add : sub;
      const x = mul(r, r);
      const given = op(op(x, mul(f, x)), mul(a, r));
      if (given.n <= 0n) continue;
      is(rootRule({ given, coefficient: a, fraction: f, kind })!.answer, x);
      tried++;
    }
  });
  it('refuses what it cannot do', () => {
    expect(rootRule({ given: 1, coefficient: 1, kind: 'subtracted' })).toBeNull();
    expect(() => rootRule({ given: 0, coefficient: 1, kind: 'subtracted' })).toThrow(RangeError);
    expect(() => rootRule({ given: 1, coefficient: 1, fraction: 1, kind: 'subtracted' })).toThrow(RangeError);
  });
});
