import { describe, expect, it } from 'vitest';
import { type Solved, another, commonMeasure, ladder, pulveriser, tryMultiplier } from './pulveriser.ts';

const solve = (a: number, b: number, c: number) => {
  const s = pulveriser(a, b, c);
  expect(s.kind).toBe('solved');
  return s as Solved;
};
const column = (s: Solved) => [...s.divisions.map((d) => d.quotient), s.additive, 0];
const p = (quotient: number, multiplier: number) => ({ quotient, multiplier });

describe('the pulveriser: printed answers', () => {
  it('entry 253: 221, 195, 65', () => {
    const s = solve(221, 195, 65);
    expect([s.measure, s.dividend, s.divisor, s.additive]).toEqual([13, 17, 15, 5]);
    expect(column(s)).toEqual([1, 7, 5, 0]);
    expect(s.found).toEqual(p(40, 35));
    expect(s.cuts).toBe(2);
    expect(s.abraded).toEqual(p(6, 5));
    expect(s.positive).toEqual(p(6, 5));
    expect(s.negative).toBeNull();
    expect(s.answer).toEqual(p(6, 5));
    expect([another(s, 1), another(s, 2)]).toEqual([p(23, 20), p(40, 35)]);
  });
  it('entry 255: 100, 63, 90, and more answers', () => {
    const s = solve(100, 63, 90);
    expect(s.answer).toEqual(p(30, 18));
    expect([another(s, 1), another(s, 2)]).toEqual([p(130, 81), p(230, 144)]);
    // This column is printed in the Vija-ganita, section 66, not in entry 255.
    expect(column(s)).toEqual([1, 1, 1, 2, 2, 1, 90, 0]);
  });
  it('entries 254-255: the three short cuts', () => {
    const ten = solve(10, 63, 9);
    expect(column(ten)).toEqual([0, 6, 3, 9, 0]);
    expect(ten.abraded.multiplier).toBe(45);
    expect(ten.answer).toEqual(p(30 / 10, 18));
    const nine = solve(100, 7, 10);
    expect(column(nine)).toEqual([14, 3, 10, 0]);
    expect(nine.answer).toEqual(p(30, 18 / 9));
    const both = solve(10, 7, 1);
    expect(column(both)).toEqual([1, 2, 1, 0]);
    expect(both.answer).toEqual(p(30 / 10, 18 / 9));
  });
  it('entry 256: ninety subtractive (1817 misprints 171 as 131)', () => {
    const s = solve(100, 63, -90);
    expect(s.answer).toEqual(p(70, 45));
    expect([another(s, 1), another(s, 2)]).toEqual([p(170, 108), p(270, 171)]);
    expect(tryMultiplier(100, 63, -90, 131).over).not.toBe(0);
  });
  it('entry 257: 60, 13, 16, both ways', () => {
    const s = solve(60, 13, 16);
    expect(column(s)).toEqual([4, 1, 1, 1, 1, 16, 0]);
    expect(s.abraded).toEqual(p(8, 2));
    expect(s.answer).toEqual(p(52, 11));
    expect(solve(60, 13, -16).answer).toEqual(p(8, 2));
  });
  it('entry 259: like quotients, 5, 3, 23', () => {
    const s = solve(5, 3, 23);
    expect(column(s)).toEqual([1, 1, 23, 0]);
    expect(s.found).toEqual(p(46, 23));
    expect(s.cuts).toBe(7);
    expect(s.answer).toEqual(p(11, 2));
    const n = solve(5, 3, -23);
    expect(n.negative).toEqual(p(-6, 1));
    expect(n.answer).toEqual(p(4, 7));
  });
  it('Krishna’s worked case, Vija-ganita section 56 note: 1211, 497, 21', () => {
    const s = solve(1211, 497, 21);
    expect(column(s)).toEqual([2, 2, 3, 2, 3, 0]);
    expect(s.rises.map((r) => r.result)).toEqual([6, 21, 48, 117]);
    expect(s.found).toEqual(p(117, 48));
  });
  it('entry 261: no additive, and 65', () => {
    const z = solve(5, 13, 0);
    expect([z.answer, another(z, 1), another(z, 2)]).toEqual([p(0, 0), p(5, 13), p(10, 26)]);
    const s = solve(5, 13, 65);
    expect([s.answer, another(s, 1)]).toEqual([p(5, 0), p(10, 13)]);
  });
});

/** Independent method: try every multiplier in turn. */
const search = (a: number, b: number, c: number) => {
  // Enough to pass zero and then see every remainder once.
  const stop = b + Math.ceil(Math.abs(c) / a) + 1;
  for (let x = 0; x <= stop; x++) if (a * x + c >= 0 && (a * x + c) % b === 0) return p((a * x + c) / b, x);
  return null;
};

describe('the pulveriser: against trying every multiplier', () => {
  const check = (a: number, b: number, c: number) => {
    const s = pulveriser(a, b, c), found = search(a, b, c);
    if (s.kind === 'impossible') { if (found) throw new Error(`${a},${b},${c} is possible`); return; }
    const x = s.answer;
    if (!found || x.multiplier !== found.multiplier || x.quotient !== found.quotient) throw new Error(`${a},${b},${c}: ${JSON.stringify(x)} not ${JSON.stringify(found)}`);
    // Every step back up satisfies the smaller problem it belongs to, with the sign turning each time.
    for (const r of s.rises) if (r.short * r.result - r.long * r.upper !== r.sign * s.additive) throw new Error(`${a},${b},${c}: a step fails`);
  };
  it('all small questions', () => {
    for (let a = 1; a <= 30; a++) for (let b = 1; b <= 30; b++) for (let c = -70; c <= 70; c++) check(a, b, c);
  });
  it('random questions up to 999', () => {
    let seed = 1150;
    const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };
    for (let i = 0; i < 5000; i++) check(rand(1, 999), rand(1, 999), rand(-999, 999));
  });
  it('entry 258-259 lesser-quotient cutting down and edge cases', () => {
    const sub = solve(3, 5, -23);
    expect(column(sub)).toEqual([0, 1, 1, 23, 0]);
    expect(sub.found).toEqual(p(23, 46));
    expect(sub.cuts).toBe(7);
    expect(sub.abraded).toEqual(p(2, 11));
    expect(sub.positive).toEqual(p(1, -6));
    expect(sub.negative).toEqual(p(2, 11));
    expect(sub.answer).toEqual(p(2, 11));

    const add = solve(3, 5, 23);
    expect(add.found).toEqual(p(23, 46));
    expect(add.cuts).toBe(7);
    expect(add.abraded).toEqual(p(2, 11));
    expect(add.positive).toEqual(p(1, -6));
    expect(add.negative).toBeNull();
    expect(add.answer).toEqual(p(7, 4));

    const zeroCutSub = solve(1, 5, -7);
    expect(zeroCutSub.cuts).toBe(0);
    expect(zeroCutSub.found).toEqual(p(0, 7));
    expect(zeroCutSub.abraded).toEqual(p(0, 7));
    expect(zeroCutSub.positive).toEqual(p(1, -2));
    expect(zeroCutSub.negative).toEqual(p(0, 7));
    expect(zeroCutSub.answer).toEqual(p(0, 7));

    const zeroCutAdd = solve(1, 5, 7);
    expect(zeroCutAdd.cuts).toBe(0);
    expect(zeroCutAdd.found).toEqual(p(0, 7));
    expect(zeroCutAdd.abraded).toEqual(p(0, 7));
    expect(zeroCutAdd.positive).toEqual(p(1, -2));
    expect(zeroCutAdd.negative).toBeNull();
    expect(zeroCutAdd.answer).toEqual(p(2, 3));

    const cipherSub = solve(3, 5, -20);
    expect(cipherSub.method).toBe('cipher');
    expect(cipherSub.cuts).toBe(0);
    expect(cipherSub.abraded).toEqual(p(4, 0));
    expect(cipherSub.positive).toEqual(p(4, 0));
    expect(cipherSub.negative).toEqual(p(-1, 5));
    expect(cipherSub.answer).toEqual(p(2, 10));
  });
  it('exhaustive oracle over [1..20]^2 x [-40..40] with intermediate invariants', () => {
    for (let a = 1; a <= 20; a++) {
      for (let b = 1; b <= 20; b++) {
        const g = commonMeasure(a, b);
        for (let c = -40; c <= 40; c++) {
          const s = pulveriser(a, b, c), found = search(a, b, c), where = `${a},${b},${c}`;
          if (s.kind === 'impossible') {
            if (c % g === 0 || s.measure !== g || found !== null) throw new Error(`${where}: wrong impossible`);
            continue;
          }
          if (c % g !== 0 || s.measure !== g || !found) throw new Error(`${where}: wrong solved`);
          const A = s.dividend, B = s.divisor, C = s.additive;
          if (A * g !== a || B * g !== b || C * g !== Math.abs(c) || commonMeasure(A, B) !== 1) throw new Error(`${where}: reduction`);
          const answered = s.divisions.length % 2 ? -1 : 1;
          for (const d of s.divisions) {
            if (d.long !== d.quotient * d.short + d.remainder || d.remainder < 0 || d.remainder >= d.short) throw new Error(`${where}: division`);
          }
          for (const r of s.rises) {
            if (r.short * r.result - r.long * r.upper !== r.sign * C) throw new Error(`${where}: rise`);
          }
          if (s.found.quotient < 0 || s.found.multiplier < 0 || A * s.found.multiplier + answered * C !== B * s.found.quotient) throw new Error(`${where}: found`);
          const wantCuts = s.method === 'cipher' ? 0 : Math.min(Math.floor(s.found.multiplier / B), Math.floor(s.found.quotient / A));
          if (s.cuts !== wantCuts) throw new Error(`${where}: cuts ${s.cuts} != ${wantCuts}`);
          if (s.abraded.quotient < 0 || s.abraded.multiplier < 0) throw new Error(`${where}: negative abraded ${JSON.stringify(s.abraded)}`);
          if (s.abraded.quotient !== s.found.quotient - s.cuts * A || s.abraded.multiplier !== s.found.multiplier - s.cuts * B) throw new Error(`${where}: abraded shift`);
          if (A * s.abraded.multiplier + answered * C !== B * s.abraded.quotient) throw new Error(`${where}: abraded equation`);
          if (s.abraded.quotient >= A && s.abraded.multiplier >= B) throw new Error(`${where}: abraded not minimal`);
          if (A * s.positive.multiplier + C !== B * s.positive.quotient) throw new Error(`${where}: positive equation`);
          if (c < 0) {
            if (!s.negative || A * s.negative.multiplier - C !== B * s.negative.quotient) throw new Error(`${where}: negative equation`);
          } else if (s.negative !== null) throw new Error(`${where}: unexpected negative`);
          if (s.answer.quotient < 0 || s.answer.multiplier < 0) throw new Error(`${where}: negative answer`);
          if (a * s.answer.multiplier + c !== b * s.answer.quotient) throw new Error(`${where}: answer equation`);
          if (s.answer.multiplier !== found.multiplier || s.answer.quotient !== found.quotient) throw new Error(`${where}: non-minimal answer ${JSON.stringify(s.answer)} != ${JSON.stringify(found)}`);
          if (s.answer.multiplier >= B && s.answer.quotient >= A) throw new Error(`${where}: answer can shift down`);
        }
      }
    }
  });
  it('999 boundaries', () => {
    const edges: [number, number, number][] = [
      [999, 998, 999], [999, 998, -999], [998, 999, 999], [998, 999, -999],
      [1, 999, 999], [1, 999, -999], [999, 1, 999], [999, 1, -999],
      [999, 999, 999], [999, 999, -999], [999, 999, 0],
      [1, 999, 998], [1, 999, -998], [998, 999, 1], [998, 999, -1],
    ];
    for (const [a, b, c] of edges) {
      const s = solve(a, b, c), found = search(a, b, c);
      expect(s.abraded.quotient).toBeGreaterThanOrEqual(0);
      expect(s.abraded.multiplier).toBeGreaterThanOrEqual(0);
      expect(s.answer).toEqual(found);
      expect(a * s.answer.multiplier + c).toBe(b * s.answer.quotient);
    }
    expect(pulveriser(999, 999, 998)).toEqual({ kind: 'impossible', measure: 999 });
  });
  it('entry 248: impossible when the common measure does not divide the additive', () => {
    expect(pulveriser(221, 195, 64)).toEqual({ kind: 'impossible', measure: 13 });
  });
  it('refuses what is not a whole number in range', () => {
    for (const [a, b, c] of [[0, 5, 1], [5, 0, 1], [1.5, 2, 1], [5, 3, 10000]] as const) expect(() => pulveriser(a, b, c)).toThrow(RangeError);
  });
});

describe('the ladder of smaller questions', () => {
  const pairs = (s: Solved) => ladder(s).rungs.map((r) => [r.left, r.right, r.multiplier, r.quotient]);
  it('entry 253: 17 and 15, then 2 and 15, then 2 and 1', () => {
    const s = solve(221, 195, 65);
    expect(pairs(s)).toEqual([[17, 15, 35, 40], [2, 15, 35, 5], [2, 1, 0, 5]]);
    expect(ladder(s)).toMatchObject({ asked: 1, answered: 1 });
  });
  it('entry 257: five quotients answer for taking 16 away, 2 and 8 once cut down', () => {
    const s = solve(60, 13, 16);
    expect(ladder(s)).toMatchObject({ asked: 1, answered: -1 });
    expect(pairs(s)).toEqual([[60, 13, 80, 368], [8, 13, 80, 48], [8, 5, 32, 48], [3, 5, 32, 16], [3, 2, 16, 16], [1, 2, 16, 0]]);
    expect(ladder(solve(60, 13, -16))).toMatchObject({ asked: -1, answered: -1 });
  });
  it('entry 260: the first question answers itself', () => {
    expect(pairs(solve(5, 13, 65))).toEqual([[5, 13, 0, 5]]);
  });
  it('is true on every rung, shrinks, and climbs to the pair the column leaves, for adding and taking away', () => {
    const check = (a: number, b: number, c: number) => {
      const s = pulveriser(a, b, c);
      if (s.kind === 'impossible') return;
      const { rungs, asked, answered } = ladder(s), where = `${a},${b},${c}`;
      const bad = rungs.some((r, i) => {
        const up = rungs[i - 1];
        return r.left * r.multiplier + answered * s.additive !== r.right * r.quotient || r.multiplier < 0 || r.quotient < 0
          // One number is what is left of it after the other is taken out as often as it goes, and one blank stays the same.
          || (up && (i % 2 ? r.left !== up.left % up.right || r.right !== up.right || r.multiplier !== up.multiplier : r.right !== up.right % up.left || r.left !== up.left || r.quotient !== up.quotient));
      });
      const foot = rungs.at(-1)!, top = rungs[0]!;
      if (bad) throw new Error(`${where}: a rung is wrong`);
      if (top.multiplier !== s.found.multiplier || top.quotient !== s.found.quotient) throw new Error(`${where}: the top differs from the column`);
      if (asked !== (c < 0 ? -1 : 1)) throw new Error(`${where}: sign`);
      if (s.method === 'column' && (Math.min(foot.left, foot.right) !== 1 || Math.min(foot.multiplier, foot.quotient) !== 0)) throw new Error(`${where}: the foot doesn't answer itself`);
      // Bhaskara's column leaves the same numbers, one for every rung.
      s.rises.forEach((r, j) => {
        const i = s.divisions.length - 1 - j, now = rungs[i]!;
        if (r.result !== (i % 2 ? now.multiplier : now.quotient)) throw new Error(`${where}: rise ${j}`);
      });
      // A pair that answers the wrong way round is taken from the reduced numbers.
      const { multiplier: x, quotient: y } = s.abraded, turned = asked !== answered;
      const m = turned ? s.divisor - x : x, q = turned ? s.dividend - y : y;
      if (s.dividend * m + asked * s.additive !== s.divisor * q || (s.answer.multiplier - m) % s.divisor) throw new Error(`${where}: turning`);
    };
    for (let a = 1; a <= 30; a++) for (let b = 1; b <= 30; b++) for (let c = -70; c <= 70; c++) check(a, b, c);
    let seed = 257;
    const rand = (lo: number, hi: number) => { seed = (seed * 48271) % 2147483647; return lo + (seed % (hi - lo + 1)); };
    for (let i = 0; i < 20000; i++) check(rand(1, 999), rand(1, 999), rand(-999, 999));
  });
  it('our big question, 311 and 251 with 5: four quotients, and the smallest answer is 230', () => {
    const s = solve(311, 251, 5);
    expect(column(s)).toEqual([1, 4, 5, 2, 5, 0]);
    expect(s.cuts).toBe(0);
    expect(s.answer).toEqual(p(285, 230));
    expect(search(311, 251, 5)).toEqual(p(285, 230));
  });
});
