import { describe, expect, it } from 'vitest';
import { type Frac, add, div, equal, frac, mul, sub } from './fraction.ts';
import { type Step, apply, attempt, backwards, book, forwards, undo } from './working-backwards.ts';

const f = (xs: readonly Frac[] | null) => xs?.map((x) => (x.d === 1n ? Number(x.n) : `${x.n}/${x.d}`)) ?? null;

describe('the example of entry 49', () => {
  it('note 1 to 49: 2, 20, 12, 144, 196, 14, 21, 147, 84, 28', () => {
    expect(f(backwards(book, 2))).toEqual([28, 84, 147, 21, 14, 196, 144, 12, 20, 2]);
  });
  it('runs forwards from 28 to 2', () => expect(f(forwards(book, 28))).toEqual(f(backwards(book, 2))));
  it('entry 47: the fractions become 1/2 and 3/7', () => {
    expect(undo(book[3]!)).toEqual({ do: 'more', part: frac(1, 2) });
    expect(undo(book[1]!)).toEqual({ do: 'less', part: frac(3, 7) });
  });
  it('also comes out as 2 from −28, through the other root of 196', () => expect(f(forwards(book, -28))!.at(-1)).toBe(2));
  it('has no other whole ending from a fraction, from −200 to 200', () => {
    const good = Array.from({ length: 401 }, (_, i) => i - 200).filter((k) => backwards(book, k));
    expect(good).toEqual([2]);
  });
});

/** Entry 47 says how each step is undone. Here the same is found by algebra, as x = (y − q) / p. */
function byAlgebra(steps: readonly Step[], y: Frac): Frac {
  let p = frac(1), q = frac(0);
  for (const s of steps) {
    const k = s.do === 'times' ? s.by : s.do === 'over' ? div(1, s.by) : s.do === 'more' ? add(1, s.part) : s.do === 'less' ? sub(1, s.part) : frac(1);
    p = mul(p, k); q = mul(q, k);
    if (s.do === 'plus') q = add(q, s.by);
    if (s.do === 'minus') q = sub(q, s.by);
  }
  return div(sub(y, q), p);
}

let seed = 47;
const pick = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };
const random = (roots: boolean): Step => {
  const by = frac(1 + pick(30), 1 + pick(6)), d = 2 + pick(9), part = frac(1 + pick(d - 1), d);
  const all: Step[] = [{ do: 'times', by }, { do: 'over', by }, { do: 'plus', by }, { do: 'minus', by }, { do: 'more', part }, { do: 'less', part }, { do: 'square' }];
  return all[pick(roots ? 7 : 6)]!;
};

describe('any chain', () => {
  it('agrees with algebra in 2000 random chains', () => {
    for (let i = 0; i < 2000; i++) {
      const steps = Array.from({ length: 1 + pick(8) }, () => random(false)), y = frac(pick(400) - 200, 1 + pick(9));
      expect(equal(backwards(steps, y)![0]!, byAlgebra(steps, y))).toBe(true);
    }
  });
  it('comes back to a number that gives the same ending in 2000 chains with squares', () => {
    for (let i = 0; i < 2000; i++) {
      const steps = Array.from({ length: 1 + pick(5) }, () => random(true)), end = forwards(steps, frac(pick(90) + 1, 1 + pick(4)))!.at(-1)!;
      const back = backwards(steps, end);
      // With a negative number before a square, the positive root may lead to a square that has no root.
      if (back) expect(equal(forwards(steps, back[0]!)!.at(-1)!, end)).toBe(true);
    }
  });
  it('undoes each step in 1000 random cases, and the undoing passes as right', () => {
    for (let i = 0; i < 1000; i++) {
      const s = random(true), x = frac(1 + pick(200), 1 + pick(9)), y = apply(s, x)!;
      expect(equal(apply(undo(s)!, y)!, x)).toBe(true);
      expect(attempt(s, undo(s)!, y).right).toBe(true);
    }
  });
  it('undoes a root by a square', () => expect(f(backwards([{ do: 'root' }], frac(3, 2)))).toEqual(['9/4', '3/2']));
});

describe('no answer', () => {
  it('nothing undoes × 0, ÷ 0, taking away all of it, or adding −1 of it', () => {
    for (const s of [{ do: 'times', by: frac(0) }, { do: 'over', by: frac(0) }, { do: 'less', part: frac(1) }, { do: 'more', part: frac(-1) }] as Step[]) {
      expect(undo(s)).toBeNull();
      expect(backwards([s], 5)).toBeNull();
    }
    expect(forwards([{ do: 'over', by: frac(0) }], 5)).toBeNull();
  });
  it('a square is never 2 or below zero, and a root is never below zero', () => {
    expect(backwards([{ do: 'square' }], 2)).toBeNull();
    expect(backwards([{ do: 'square' }], -4)).toBeNull();
    expect(backwards([{ do: 'root' }], -3)).toBeNull();
    expect(forwards([{ do: 'root' }], 2)).toBeNull();
  });
});
