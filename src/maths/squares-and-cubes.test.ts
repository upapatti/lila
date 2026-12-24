import { describe, expect, it } from 'vitest';
import { add, equal, frac } from './fraction.ts';
import { type Tile, pour, rule, threeSets, wrap } from './squares-and-cubes.ts';
import { runningSums, sumTo } from './stacked-sums.ts';

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
/** Lays tiles on a board and says how often each place is covered. Half places count in quarters, so that half layers are exact. */
function cover(tiles: readonly Tile[], w: number, h: number): Uint8Array {
  const board = new Uint8Array(4 * w * h);
  for (const t of tiles) for (let y = 2 * t.y; y < 2 * (t.y + t.h); y++) for (let x = 2 * t.x; x < 2 * (t.x + t.w); x++) {
    if (!(x >= 0 && y >= 0 && x < 2 * w && y < 2 * h)) throw new Error('outside');
    board[y * 2 * w + x]! += 1;
  }
  return board;
}

describe('the numbers in the book', () => {
  it('gives 285 and 2025 for 1 to 9, entry 118', () => { expect([rule(9)!.squares, rule(9)!.cubes]).toEqual([285n, 2025n]); });
  it('gives the running sums of note 2 to 118', () => {
    const squares = [1, 5, 14, 30, 55, 91, 140, 204, 285], cubes = [1, 9, 36, 100, 225, 441, 784, 1296, 2025];
    expect(upTo(9).map((n) => Number(rule(n)!.squares))).toEqual(squares);
    expect(upTo(9).map((n) => Number(rule(n)!.cubes))).toEqual(cubes);
    expect(runningSums(upTo(9).map((n) => n * n)).map(Number)).toEqual(squares);
    expect(runningSums(upTo(9).map((n) => n ** 3)).map(Number)).toEqual(cubes);
  });
  it('goes in the order of the rule, entry 117', () => {
    const r = rule(9)!;
    expect([r.plusOne, r.sum]).toEqual([19n, 45n]);
    expect(equal(r.third, frac(19, 3))).toBe(true);
  });
  it('gives the piles of 5 in the notes to Brahmagupta 12.20: 11, 15, 55 and 225', () => {
    const r = rule(5)!;
    expect([r.plusOne, r.sum, r.squares, r.cubes]).toEqual([11n, 15n, 55n, 225n]);
  });
});

describe('any last number', () => {
  it('agrees with adding one by one, for every number to 2000', () => {
    let squares = 0n, cubes = 0n;
    for (let n = 1; n <= 2000; n++) {
      squares += BigInt(n) ** 2n; cubes += BigInt(n) ** 3n;
      const r = rule(n)!;
      if (r.squares !== squares || r.cubes !== cubes) throw new Error(`wrong at ${n}`);
    }
  });
  it('steps up by a square and a cube at 1000 random large numbers', () => {
    for (let i = 0; i < 1000; i++) {
      const n = 2 + Math.floor(Math.random() * (Number.MAX_SAFE_INTEGER - 2)), a = rule(n)!, b = rule(n - 1)!;
      if (a.squares - b.squares !== BigInt(n) ** 2n || a.cubes - b.cubes !== BigInt(n) ** 3n) throw new Error(`wrong at ${n}`);
    }
  });
  it('has no answer unless the last number is whole and at least 1', () => {
    for (const n of [0, -3, 2.5, NaN, Infinity]) { expect(rule(n)).toBeNull(); expect(() => wrap(n)).toThrow(RangeError); expect(() => threeSets(n)).toThrow(RangeError); expect(() => pour(9, n)).toThrow(RangeError); expect(() => pour(n, 5)).toThrow(RangeError); }
    // Finding #16: pour guards n and refuses cubes/frames that overflow safe integers.
    expect(() => pour(20000, 100)).toThrow(RangeError);
    expect(() => pour(1, 100_000_000)).toThrow(RangeError);
  });
});

describe('a cube round the square before it', () => {
  it('fills the L exactly, with nothing twice, for cubes 1 to 40', () => {
    for (const k of upTo(40)) {
      const { before, after, tiles } = wrap(k), board = cover(tiles, after, after);
      expect(after).toBe(Number(sumTo(k)));
      board.forEach((times, i) => { const x = i % (2 * after), y = Math.floor(i / (2 * after)); if (times !== (x < 2 * before && y < 2 * before ? 0 : 1)) throw new Error(`cube ${k} at ${x}, ${y}`); });
    }
  });
  it('uses each of the k layers once, and cuts one in two when k is even and none when it is odd', () => {
    for (const k of upTo(200)) {
      const { tiles, cut, each, whole, both, along } = wrap(k), area = new Array<number>(k).fill(0);
      for (const t of tiles) { area[t.layer]! += t.w * t.h; expect(t.w * t.h).toBe(t.half ? (k * k) / 2 : k * k); }
      expect(area.every((a) => a === k * k)).toBe(true);
      expect([along, both]).toEqual([k - 1, along * k]);
      expect(cut).toBe(k % 2 === 0);
      expect(tiles.filter((t) => t.half).length).toBe(cut ? 2 : 0);
      expect(equal(each, frac(k - 1, 2))).toBe(true);
      expect(equal(each, add(whole, cut ? frac(1, 2) : 0))).toBe(true);
    }
  });
});

describe('the frame', () => {
  it('is full for one side only, the sum of 1 to n', () => {
    for (const n of upTo(30)) {
      const total = Number(rule(n)!.cubes), right = Number(sumTo(n));
      for (let side = 1; side <= right + 20; side++) {
        const p = pour(n, side);
        expect(p.rows * side + p.rest).toBe(total);
        expect(p.over === 0 && p.empty === 0).toBe(side === right);
        expect(p.over > 0).toBe(side < right);
        expect(side * side + p.over - p.empty).toBe(total);
      }
    }
  });
});

describe('three sets of squares', () => {
  it('fill the oblong exactly, with nothing twice, for 1 to 40', () => {
    for (const n of upTo(40)) {
      const w = Number(sumTo(n)), h = 2 * n + 1;
      expect(cover(threeSets(n), w, h).every((t) => t === 1)).toBe(true);
    }
  });
  it('have each square three times, the third time as the odd numbers from 1 up', () => {
    for (const n of upTo(40)) for (const m of upTo(n)) {
      const mine = threeSets(n).filter((t) => t.square === m);
      for (const set of [0, 1]) expect(mine.filter((t) => t.set === set).map((t) => [t.w, t.h])).toEqual([[m, m]]);
      expect(mine.filter((t) => t.set === 2).map((t) => t.h).sort((a, b) => a - b)).toEqual(upTo(m).map((i) => 2 * i - 1));
    }
  });
});
