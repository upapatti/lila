import { describe, expect, it } from 'vitest';
import { equal, frac, mul } from './fraction.ts';
import { inOrder, run, total, ways } from './eight-doors.ts';

const results = (n: number) => run(n)!.map((s) => Number(s.ways));

describe('the numbers in the book', () => {
  it('114: eight doors by ones, twos, threes and so on, and 255 in all', () => {
    expect(run(8)!.map((s) => [s.left, s.chosen])).toEqual([[8, 1], [7, 2], [6, 3], [5, 4], [4, 5], [3, 6], [2, 7], [1, 8]]);
    expect(results(8)).toEqual([8, 28, 56, 70, 56, 28, 8, 1]);
    expect(total(8)).toBe(255n);
  });
  it('114: six tastes, and 63 in all (note † to 114)', () => {
    expect(run(6)!.map((s) => [s.left, s.chosen])).toEqual([[6, 1], [5, 2], [4, 3], [3, 4], [2, 5], [1, 6]]);
    expect(results(6)).toEqual([6, 15, 20, 15, 6, 1]);
    expect(total(6)).toBe(63n);
  });
  it('110 to 112: dividing first and then multiplying, as the rule says, gives the same results', () => {
    for (let n = 1; n <= 40; n++) {
      let before = frac(1);
      for (const s of run(n)!) {
        before = mul(frac(s.left, s.chosen), before);
        expect(equal(before, s.ways)).toBe(true);
      }
    }
  });
});

describe('against other ways of counting', () => {
  it('agrees with a list of every choice, up to 14 things', () => {
    for (let n = 1; n <= 14; n++) {
      const list = Array<number>(n + 1).fill(0);
      for (let set = 0; set < 1 << n; set++) list[[...set.toString(2)].filter((c) => c === '1').length]!++;
      expect(results(n)).toEqual(list.slice(1));
      expect(ways(n, 0)).toBe(BigInt(list[0]!));
      expect(total(n)).toBe(BigInt((1 << n) - 1));
    }
  });
  it('agrees with adding, never multiplying, in 2000 random cases', () => {
    // With or without the last thing: ways(n, k) = ways(n − 1, k) + ways(n − 1, k − 1).
    const table: bigint[][] = [[1n]];
    for (let n = 1; n <= 200; n++) table.push(Array.from({ length: n + 1 }, (_, k) => (table[n - 1]![k] ?? 0n) + (table[n - 1]![k - 1] ?? 0n)));
    for (let i = 0; i < 2000; i++) {
      const n = 1 + Math.floor(Math.random() * 200), k = Math.floor(Math.random() * (n + 1));
      expect(ways(n, k), `${k} of ${n}`).toBe(table[n]![k]);
      expect(run(n, k)!.every((s) => s.counted === s.ways * BigInt(s.chosen))).toBe(true);
    }
    expect(total(200)).toBe(2n ** 200n - 1n);
  });
  it('counts orders as a list does', () => {
    const list = (n: number, k: number, used: number[] = []): number => (used.length === k ? 1 : Array.from({ length: n }, (_, i) => i).filter((i) => !used.includes(i)).reduce((s, i) => s + list(n, k, [...used, i]), 0));
    for (const [n, k] of [[8, 2], [8, 3], [8, 4], [6, 6], [5, 0]] as const) expect(inOrder(n, k)).toBe(BigInt(list(n, k)));
  });
});

it('gives nothing when there is nothing to count', () => {
  for (const n of [0, -1, 2.5, NaN, Infinity]) { expect(run(n)).toBeNull(); expect(ways(n, 1)).toBeNull(); expect(total(n)).toBeNull(); expect(inOrder(n, 1)).toBeNull(); }
  for (const k of [-1, 1.5, 9, NaN]) { expect(run(8, k)).toBeNull(); expect(ways(8, k)).toBeNull(); expect(inOrder(8, k)).toBeNull(); }
  expect(run(8, 0)).toEqual([]);
});
