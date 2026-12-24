import { describe, expect, it } from 'vitest';
import { equal, frac } from './fraction.ts';
import { type Brick, block, layer, meeting, middle, pile, rule, runningSums, sixPiles, staircase, sumOfSums, sumTo, turned } from './stacked-sums.ts';

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe('the numbers in the book', () => {
  it('sums 1 to 9 and the summed sums, entry 116', () => {
    const sums = [1, 3, 6, 10, 15, 21, 28, 36, 45], summed = [1, 4, 10, 20, 35, 56, 84, 120, 165];
    expect(upTo(9).map((n) => Number(sumTo(n)))).toEqual(sums);
    expect(upTo(9).map((n) => Number(sumOfSums(n)))).toEqual(summed);
    expect(runningSums(upTo(9)).map(Number)).toEqual(sums);
    expect(runningSums(sums).map(Number)).toEqual(summed);
  });
  it('goes in the order of the rule, entry 115', () => {
    const r = rule(9)!;
    expect(equal(r.half, frac(9, 2))).toBe(true);
    expect([r.next, r.sum, r.plusTwo, r.product, r.summed]).toEqual([10n, 45n, 11n, 495n, 165n]);
  });
  it('gives the middle figure of note 5 to 115', () => {
    expect([middle(9).figure.n, middle(9).isStep, middle(9).sum]).toEqual([5n, true, 45n]);
    expect([middle(6).figure, middle(6).isStep, middle(6).sum]).toEqual([frac(7, 2), false, 21n]);
  });
  it('gives the pile of 5 in the note to Brahmagupta 12.19: 15, 105 and 35', () => {
    const r = rule(5)!;
    expect([r.sum, r.product, r.summed]).toEqual([15n, 105n, 35n]);
  });
});

describe('any last number', () => {
  it('agrees with adding one by one, for every number to 2000', () => {
    let sum = 0n, summed = 0n;
    for (let n = 1; n <= 2000; n++) {
      sum += BigInt(n); summed += sum;
      const r = rule(n)!;
      if (r.sum !== sum || r.summed !== summed || sumTo(n) !== sum || sumOfSums(n) !== summed || middle(n).sum !== sum) throw new Error(`wrong at ${n}`);
    }
  });
  it('steps up rightly at 1000 random large numbers', () => {
    for (let i = 0; i < 1000; i++) {
      const n = 2n + BigInt(Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)) * BigInt(1 + Math.floor(Math.random() * 1e6));
      if (sumTo(n) - sumTo(n - 1n) !== n || sumOfSums(n) - sumOfSums(n - 1n) !== sumTo(n)) throw new Error(`wrong at ${n}`);
    }
  });
  it('has no answer unless the last number is whole and at least 1', () => {
    for (const n of [0, -3, 2.5, NaN, Infinity]) expect(rule(n)).toBeNull();
    for (const n of [0, -3, 2.5, NaN, Infinity, 1e20]) expect(() => middle(n)).toThrow(RangeError);
    for (const n of [-1, 1.5, NaN]) expect(() => sumTo(n)).toThrow(RangeError);
    expect(sumTo(0)).toBe(0n);
    expect(sumOfSums(0)).toBe(0n);
    expect(runningSums([])).toEqual([]);
  });
});

describe('two staircases', () => {
  it('fill the oblong with no gap and nothing twice, up to 40', () => {
    for (const n of upTo(40)) {
      expect(BigInt(staircase(n).length)).toBe(sumTo(n));
      const all = [...staircase(n), ...turned(n)];
      expect(all.every(([x, y]) => x >= 0 && x < n && y >= 0 && y <= n)).toBe(true);
      expect(new Set(all.map(String)).size).toBe(n * (n + 1));
      expect(all.length).toBe(n * (n + 1));
    }
  });
  it('leave a gap of the same width in every row, or cover squares twice', () => {
    for (const n of [5, 6, 9]) for (let gap = -3; gap <= 6; gap++) {
      const a = staircase(n), b = turned(n, gap), m = meeting(n, gap);
      for (let y = 1; y < n; y++) {
        const right = Math.max(...b.filter((s) => s[1] === y).map((s) => s[0])), left = Math.min(...a.filter((s) => s[1] === y).map((s) => s[0]));
        expect(left - right - 1).toBe(gap);
      }
      expect(m.twice > 0).toBe(gap < 0);
      expect(m.fits).toBe(gap === 0);
    }
  });
});

const key = (b: readonly number[]) => b.join();
describe('six piles in a block', () => {
  it('has the staircases for n, n - 1, ... 1 as its layers', () => {
    for (const n of [1, 5, 9]) for (let z = 0; z < n; z++) expect(BigInt(pile(n).filter((b) => b[2] === z).length)).toBe(sumTo(n - z));
  });
  it('fills every place of n by n + 1 by n + 2 exactly once, for 1 to 40', () => {
    for (const n of upTo(40)) {
      const { x, y, z, bricks } = block(n), taken = new Uint8Array(x * y * z);
      const six = sixPiles(n);
      expect(six.length).toBe(6);
      for (const p of six) {
        expect(BigInt(p.bricks.length)).toBe(sumOfSums(n));
        for (const [a, b, c] of p.bricks) {
          if (!(a >= 0 && a < x && b >= 0 && b < y && c >= 0 && c < z)) throw new Error('outside the block');
          taken[a + x * (b + y * c)]! += 1;
        }
      }
      expect(taken.every((t) => t === 1)).toBe(true);
      expect(bricks).toBe(6n * sumOfSums(n));
    }
  });
  it('shows full layers', () => {
    for (const n of [1, 5, 6, 9]) for (let z = 0; z < n + 2; z++) expect(layer(n, z).flat().every((i) => i >= 0 && i < 6)).toBe(true);
  });

  // Every way to turn or mirror a pile: which edge each of the three numbers runs along, and in which direction.
  const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]], flips = [0, 1, 2, 3, 4, 5, 6, 7].map((f) => [f & 1, (f >> 1) & 1, (f >> 2) & 1]);
  const ways = orders.flatMap((order, o) => flips.map((flip) => ({ order, flip, mirrored: (o >= 3 ? 1 : 0) !== (flip[0]! + flip[1]! + flip[2]!) % 2 })));
  const turn = (bricks: readonly Brick[], n: number, { order, flip }: (typeof ways)[number]) => bricks.map((b) => order.map((o, i) => (flip[i] ? n - 1 - b[o]! : b[o]!)) as unknown as Brick);
  const flush = (bricks: readonly Brick[]) => { const low = [0, 1, 2].map((i) => Math.min(...bricks.map((b) => b[i]!))); return bricks.map((b) => key(b.map((v, i) => v - low[i]!))).sort().join(' '); };

  it('uses the pile itself three times and its mirror image three times', () => {
    for (const n of [2, 3, 6, 9]) {
      const plain = new Set(ways.filter((w) => !w.mirrored).map((w) => flush(turn(pile(n), n, w)))), mirror = new Set(ways.filter((w) => w.mirrored).map((w) => flush(turn(pile(n), n, w))));
      expect([...plain].some((s) => mirror.has(s))).toBe(false);
      expect(sixPiles(n).filter((p) => p.mirrored).length).toBe(3);
      for (const p of sixPiles(n)) expect((p.mirrored ? mirror : plain).has(flush(p.bricks))).toBe(true);
    }
  });
  it('cannot be done without mirror images, from 2 to 6: every way of placing six piles squarely was tried', () => {
    for (const n of [2, 3, 4, 5, 6]) {
      const at = ([a, b, c]: Brick) => a + n * (b + (n + 1) * c), size = n * (n + 1) * (n + 2);
      const found = new Map<string, { mirrored: boolean; at: number[] }>();
      for (const w of ways) for (const dy of [0, 1]) for (const dz of [0, 1, 2]) {
        const cells = turn(pile(n), n, w).map(([a, b, c]) => at([a, b + dy, c + dz])).sort((p, q) => p - q);
        found.set(cells.join(), { mirrored: w.mirrored, at: cells });
      }
      const holds = Array.from({ length: size }, (_, i) => [...found.values()].filter((f) => f.at.includes(i)));
      const taken = new Uint8Array(size), hands: number[] = [];
      const search = (mirrors: number) => {
        const free = taken.indexOf(0);
        if (free < 0) { hands.push(mirrors); return; }
        for (const f of holds[free]!) if (f.at.every((i) => !taken[i])) {
          for (const i of f.at) taken[i] = 1;
          search(mirrors + (f.mirrored ? 1 : 0));
          for (const i of f.at) taken[i] = 0;
        }
      };
      search(0);
      expect(hands.length).toBeGreaterThan(0);
      expect(hands.every((m) => m > 0 && m < 6)).toBe(true);
    }
  });
});
