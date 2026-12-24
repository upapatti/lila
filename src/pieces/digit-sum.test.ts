import { describe, expect, it } from 'vitest';
import { groups } from '../maths/digit-sum.ts';
import { FIG, FOUND, HIGH, NOTE, QUESTION, REACH, START, WIDE, broken, drawing, gapAt, gapX, goal, inWords, judge, method, move, nearest, opening, options, spoken, sums } from './digit-sum.ts';
import { corners, outside, words } from './drawn.ts';

const FIRST = START[13];

/** Every setting of the four dividers. */
const settings = (sum: number) => {
  const all: number[][] = [];
  for (let a = 1; a < sum; a++) for (let b = a + 1; b < sum; b++) for (let c = b + 1; c < sum; c++) for (let d = c + 1; d < sum; d++) all.push([a, b, c, d]);
  return all;
};

describe('the dividers', () => {
  it('open on 42313, with no group too large', () => {
    expect(groups(FIRST, 13)).toEqual([4, 2, 3, 1, 3]);
  });
  it('open the row of 14 one move, or one tap, away from a group of ten', () => {
    expect(groups(START[14], 14)).toEqual([9, 2, 1, 1, 1]);
    expect(broken(START[14], 14)).toBe(false);
    expect(broken(move(START[14], 0, 10, 14).gaps, 14)).toBe(true);
    // Gap 10 is as near to the second divider. The first one goes, wherever in the gap the finger lands.
    for (const off of [-13, 0, 13]) expect(nearest(gapX(10, 14) + off, START[14], 14)).toBe(0);
    expect(opening(14)).toBe('The first group has 9 beads, the most a digit can be. Give it one more.');
    expect(FOUND.right).toBe(true);
  });
  it('keep a bead in every group, wherever they are sent', () => {
    for (const sum of sums) for (const s of settings(sum)) for (let i = 0; i < 4; i++) for (const to of [-3, 0, 1, 5, 9, sum - 1, sum, 40]) {
      const m = move(s, i, to, sum), g = groups(m.gaps, sum);
      expect(g.every((n) => n >= 1)).toBe(true);
      expect(g.reduce((a, b) => a + b)).toBe(sum);
      expect(m.stopped).toBe(m.gaps[i] !== to);
      expect(m.gaps.filter((v, k) => v !== s[k]).length).toBeLessThanOrEqual(1);
    }
  });
  it('reach every number, one gap at a time', () => {
    for (const sum of sums) {
      const seen = new Set([FIRST.join()]), next = [FIRST];
      while (next.length) { const now = next.pop()!; for (let i = 0; i < 4; i++) for (const by of [-1, 1]) { const g = move(now, i, now[i]! + by, sum).gaps; if (!seen.has(g.join())) { seen.add(g.join()); next.push(g); } } }
      expect(seen.size).toBe(settings(sum).length);
    }
  });
  it('are found from a place in the drawing', () => {
    for (const sum of sums) for (let g = 1; g < sum; g++) for (const off of [-13, 0, 13]) expect(gapAt(gapX(g, sum) + off, sum)).toBe(g);
    expect([0, 1, 2, 3].map((i) => nearest(gapX(FIRST[i]!, 13) + 3, FIRST, 13))).toEqual([0, 1, 2, 3]);
    // The nearest divider to a free gap always has a clear way there.
    for (const sum of sums) for (const s of settings(sum)) for (let g = 1; g < sum; g++) if (!s.includes(g)) expect(move(s, nearest(gapX(g, sum), s, sum), g, sum).stopped).toBe(false);
  });
});

describe('what is said', () => {
  it('gives no count for 13 before the method is open', () => {
    const said = [goal('guess', 13), goal('done', 13), QUESTION, opening(13), ...options, ...[0, 1, 2].map((i) => judge(i).words), ...Object.values(NOTE), inWords(FIRST, 13)].join(' ');
    expect(said).not.toMatch(/495|11880/);
  });
  it('has one right answer', () => {
    expect([0, 1, 2].map((i) => judge(i).right)).toEqual([false, true, false]);
    expect(judge(0).words).toContain('make 165 numbers');
    expect(settings(13).filter((s) => s[0] === 1)).toHaveLength(165);
  });
  it('counts the groups of ten as the drawing can show them', () => {
    expect(settings(14).filter((s) => broken(s, 14))).toHaveLength(5);
    expect(settings(13).filter((s) => broken(s, 13))).toHaveLength(0);
  });
  it('says the setting in words', () => {
    expect(inWords(FIRST, 13)).toBe('The number is 42313. 4 + 2 + 3 + 1 + 3 = 13.');
    expect(inWords([1, 2, 3, 4], 14)).toBe('The groups have 1, 1, 1, 1, 10 beads. Ten beads, but no digit is ten.');
    expect(inWords(FIRST, 13, true)).toContain(NOTE.stopped);
    expect(spoken(FIRST, 1, 13, true)).toContain(NOTE.stopped);
    expect(spoken(FIRST, 1, 13)).toBe('after bead 6. The number is 42313. 4 + 2 + 3 + 1 + 3 = 13.');
  });
});

describe('the drawing', () => {
  it('stays inside at every setting, and says the same as the words', () => {
    for (const sum of sums) for (const s of settings(sum)) {
      const art = drawing(s, sum);
      expect(outside(corners(art), { x: 0, y: 0, w: WIDE, h: HIGH })).toEqual([]);
      expect(art).not.toMatch(/NaN|undefined|Infinity/);
      expect(art.match(/<circle/g)).toHaveLength(sum);
      expect(art).toContain(`${groups(s, sum).join(' + ')} = ${sum}`);
      expect(art.includes(NOTE.ten)).toBe(broken(s, sum));
      for (const g of s) expect(gapX(g, sum) > 14 && gapX(g, sum) < WIDE - 14).toBe(true);
    }
    expect(REACH).toBeLessThan(HIGH);
    expect(drawing(FIRST, 13, true)).toContain(NOTE.stopped);
  });
  it('shows the method inside its frame, with the printed numbers of entry 275', () => {
    for (const sum of sums) for (const { art, caption } of method(sum)) {
      expect(outside(corners(art), FIG)).toEqual([]);
      expect(art + caption).not.toMatch(/NaN|undefined|Infinity/);
    }
    const said = words(method(13).map((s) => s.caption).join(' '));
    for (const part of ['13 beads have 12 gaps', '12 × 11 × 10 × 9 = 11880', 'any of the other 3 in the next', '1 × 2 × 3 × 4 = 24 times', '11880 ÷ 24 = 495', '12/1 × 11/2 × 10/3 × 9/4 = 495']) expect(said).toContain(part);
    const more = words(method(14).map((s) => s.caption).join(' '));
    for (const part of ['13/1 × 12/2 × 11/3 × 10/4 = 715', '5 + 9 = 14', '715 − 5 = 710']) expect(more).toContain(part);
    expect(method(13)[1]!.art.match(/r="3" /g)).toHaveLength(12 + 11 + 10 + 9);
  });
});
