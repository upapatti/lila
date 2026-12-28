import { describe, expect, it } from 'vitest';
import { equal, toNumber } from '../maths/fraction.ts';
import { sidesOf } from '../maths/four-rods.ts';
import { areaNear, otherNear } from '../maths/two-diagonals.ts';
import { corners, outside, words } from './drawn.ts';
import { FIRST, ROOM, SIZE, STEPS, figure, finding, firstAt, firsts, follows, goals, guess, loose, looseAt, method, moving, rods, sceneSpoken } from './two-diagonals.ts';

const range = (r: { low: number; high: number }) => Array.from({ length: r.high - r.low + 1 }, (_, i) => r.low + i);
const NOT = /NaN|undefined|Infinity|null/;
type P = readonly [number, number];
const apart = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe('finding the other diagonal', () => {
  it('entry 178: opens on the book’s sides and on 77, away from the answer', () => {
    expect(sidesOf(rods)).toEqual([75, 40, 51, 68]);
    expect(FIRST).toBe(77);
    expect(guess(loose.start, true)).toMatchObject({ right: false, state: 'idle' });
    expect(guess(loose.start).right).toBe(false);
    expect(sceneSpoken(0, 85)).toContain('reaches the far corner exactly');
    expect(sceneSpoken(1, 77)).toContain('area is 3234');
  });
  it('has one right place, 85, and does not give it away before', () => {
    expect(range(loose).filter((n) => guess(n).right)).toEqual([85]);
    expect(goals.join()).not.toMatch(/85|3234/);
    for (const n of range(loose)) if (n !== 85) { expect(guess(n).words + finding(n).art.replace(/"[^"]*"/g, '')).not.toMatch(/85|3234/); expect(guess(n).words).toContain(n < 85 ? 'short of' : 'past'); }
  });
  it('stays inside, and the rod has the length it says', () => {
    for (const n of range(loose)) {
      const d = finding(n);
      expect(outside([...corners(d.art), d.handle], SIZE), String(n)).toEqual([]);
      expect(d.art).not.toMatch(NOT);
      expect(apart(d.tip, d.corner)).toBeCloseTo(Math.abs(n - 85) * d.k, 6);
      expect(looseAt(...d.handle)).toBe(n);
      expect(apart(d.handle, d.corner)).toBeGreaterThan(24);
    }
    expect([looseAt(-500, 900), looseAt(900, -500)]).toEqual([loose.low, loose.high]);
  });
});

describe('moving the first diagonal', () => {
  it('entries 181 to 184: at 77 it is the book’s figure', () => {
    expect(words(follows(77).words)).toBe('The dashed lines are the heights of the two triangles over the 77: 60 and 24, and the other diagonal is 85. The area is exactly 3234, as in the book. The old rule, from the sides alone, gives 3234 too. Is it always right?');
    for (const s of ['the other 85', 'area 3234', 'old rule 3234']) expect(moving(77).art).toContain(`>${s}<`);
    expect(words(moving(77).art)).toContain('heights 60, 24');
  });
  it('away from 77 the old rule is wrong, and says the same', () => {
    expect(words(follows(60).words)).toBe('The dashed lines are the heights of the two triangles over the 60: about 64.5 and about 33.6, and the other diagonal is about 99.5. The area is about 2942.6, but the old rule still says 3234.');
    for (const n of range(firsts)) if (n !== 77) { expect(follows(n).words).toContain('but the old rule still says 3234'); expect(toNumber(areaNear(figure(n)))).toBeLessThan(3233); }
  });
  it('says why it stops at the ends', () => {
    expect(words(follows(firsts.low).words)).toContain('Below about 17.5');
    expect(words(follows(firsts.high).words)).toContain('At 91 the 51 and the 40 would lie in one line');
  });
  it('the drawing says the same numbers as the words', () => {
    for (const n of range(firsts)) for (const m of words(follows(n).words).split(' Below ')[0]!.match(/\d+\.\d/g) ?? []) expect(moving(n).art, `${n}: ${m}`).toContain(m);
  });
  it('stays inside, with the lengths and the area it says', () => {
    for (const n of range(firsts)) {
      const d = moving(n), [A, B, C, D] = d.corners, c = figure(n);
      expect(outside([...corners(d.art), d.handle, ...d.feet], SIZE), String(n)).toEqual([]);
      expect(d.art + follows(n).words).not.toMatch(NOT);
      expect(c.dented).toBe(false);
      expect([apart(A, B), apart(B, C), apart(C, D), apart(D, A), apart(B, D)].map((x) => Math.round((x / d.k) * 1e6) / 1e6)).toEqual([75, 40, 51, 68, n]);
      expect(apart(A, C) / d.k).toBeCloseTo(toNumber(otherNear(c, 4)), 3);
      // Each height really ends on the line of the diagonal, square to it.
      for (const [from, foot, h] of [[A, d.feet[0], c.lower], [C, d.feet[1], c.upper]] as const) {
        expect((foot[0] - from[0]) * (D[0] - B[0]) + (foot[1] - from[1]) * (D[1] - B[1])).toBeCloseTo(0, 6);
        expect((apart(from, foot) / d.k) ** 2).toBeCloseTo(toNumber(h.squared), 6);
      }
      expect(firstAt(...d.handle)).toBe(n);
    }
    expect([firstAt(900, 182), firstAt(-900, 100)]).toEqual([firsts.low, firsts.high]);
  });
});

describe('the method', () => {
  const said = Array.from({ length: STEPS }, (_, i) => words(method(i).caption));
  it('stays inside its drawing, with real numbers', () => {
    for (let i = 0; i < STEPS; i++) { expect(outside(corners(method(i).art), ROOM), `step ${i}`).toEqual([]); expect(method(i).art + method(i).caption).not.toMatch(NOT); }
  });
  it('entries 181 to 184, with the printed numbers', () => {
    expect(said[1]).toContain('height is 60, and it cuts the 77 into 32 and 45'); expect(said[1]).toContain('is 24, and it cuts the 77 into 45 and 32');
    expect(said[2]).toContain('45 − 32 = 13');
    expect(said[3]).toContain('60 + 24 = 84'); expect(said[3]).toContain('169 + 7056 = 7225, the square of 85');
    expect(said[4]).toContain('half of 77 × 60 = 2310'); expect(said[4]).toContain('half of 77 × 24 = 924'); expect(said[4]).toContain('make 3234');
    expect(equal(figure(77).other.exact!, 85)).toBe(true);
  });
});
