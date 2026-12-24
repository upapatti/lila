import { describe, expect, it } from 'vitest';
import { power } from './doubling.ts';
import { total } from './eight-doors.ts';
import { byLong, every, flip, kindOf, lines, longs, stanzas } from './long-and-short.ts';

const sum = (x: readonly bigint[]) => x.reduce((a, b) => a + b, 0n);

describe('the printed numbers', () => {
  it('counts a line of six syllables (113)', () => {
    expect(byLong(6)).toEqual([1n, 6n, 15n, 20n, 15n, 6n, 1n]);
    expect(sum(byLong(6)!)).toBe(64n);
    expect(every(6)).toBe(64n);
    expect(total(6)! + 1n).toBe(64n);
  });
  it('counts the whole stanza of 113 both ways', () => {
    expect(stanzas(6)!.all).toBe(16777216n);
    expect(sum(byLong(24)!)).toBe(16777216n);
  });
  it('splits the stanzas of eight syllables a line (132, and note 1 on page 57)', () => {
    const s = stanzas(8)!;
    expect([s.alike, s.alternate, s.unlike]).toEqual([256n, 65280n, 4294901760n]);
    expect([s.pairs, s.all]).toEqual([65536n, 4294967296n]);
    expect([every(8), every(16), every(32)]).toEqual([s.alike, s.pairs, s.all]);
  });
  it('squares and multiplies as 127 directs', () => {
    const up = (n: number) => [...power(2, n).notes].reverse().map((s) => Number(s.value.n));
    expect(up(6)).toEqual([2, 4, 8, 64]);
    expect(up(8)).toEqual([2, 4, 16, 256]);
  });
});

describe('against other methods', () => {
  it('lists every line once, half of them ending short', () => {
    for (let n = 1; n <= 12; n++) {
      const all = lines(n)!, half = all.length / 2;
      expect(new Set(all).size).toBe(2 ** n);
      expect(BigInt(all.length)).toBe(every(n));
      expect(all.slice(0, half).map((l) => l.slice(0, -1))).toEqual(all.slice(half).map((l) => l.slice(0, -1)));
      expect(all.every((l, i) => l.length === n && l.at(-1) === (i < half ? 's' : 'l'))).toBe(true);
      byLong(n)!.forEach((w, k) => expect(BigInt(all.filter((l) => longs(l) === k).length)).toBe(w));
    }
  });
  it('sorts every stanza of up to four syllables a line, one by one', () => {
    for (let n = 1; n <= 4; n++) {
      const all = lines(n)!, s = stanzas(n)!, count = { alike: 0, alternate: 0, unlike: 0 };
      let different = 0;
      for (const a of all) for (const b of all) for (const c of all) for (const d of all) {
        const kind = kindOf([a, b, c, d]), apart = new Set([a, b, c, d]).size === 4;
        count[kind]++;
        if (apart) different++;
        if (apart && kind !== 'unlike') throw new Error(`${a} ${b} ${c} ${d}`);
      }
      expect([count.alike, count.alternate, count.unlike, different].map(BigInt)).toEqual([s.alike, s.alternate, s.unlike, s.different]);
    }
  });
  it('agrees with powers of two and with adding neighbours, in 1500 random cases', () => {
    const rows: bigint[][] = [[1n]];
    for (let n = 1; n <= 150; n++) rows.push([1n, ...rows[n - 1]!.slice(1).map((x, i) => x + rows[n - 1]![i]!), 1n]);
    for (let i = 0; i < 1500; i++) {
      const n = 1 + Math.floor(Math.random() * 150), k = Math.floor(Math.random() * (n + 1)), s = stanzas(n)!, b = BigInt(n);
      expect(every(n)).toBe(1n << b);
      expect(byLong(n)![k]).toBe(rows[n]![k]);
      expect(s.alike + s.alternate + s.unlike).toBe(1n << (4n * b));
      expect(s.alternate).toBe((1n << b) * ((1n << b) - 1n));
      expect(s.different <= s.unlike).toBe(true);
    }
  });
  it('changes one syllable at a time', () => {
    expect(flip('ssssss', 2)).toBe('sslsss');
    expect(flip(flip('slslls', 5), 5)).toBe('slslls');
  });
});

describe('no answer', () => {
  it('says so for a line without syllables, or with part of one', () => {
    for (const n of [0, -1, 2.5, NaN, Infinity]) for (const f of [every, byLong, lines, stanzas]) expect(f(n)).toBeNull();
    expect(lines(17)).toBeNull();
  });
});
