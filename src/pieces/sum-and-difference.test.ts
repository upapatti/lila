import { describe, expect, it } from 'vitest';
import { corners as cornersOf, outside, words } from './drawn.ts';
import {
  CORNER_HIGH, LEVEL_HIGH, LEVEL_STEPS, STRIP_HIGH, UNFOLD_STEPS, cornerAt, cornerDrawing, cornerGoal, cornerGuess, corners,
  cutAt, lastCut, level, stripDrawing, stripGoal, stripGuess, strips, unfold, unfoldHigh,
} from './sum-and-difference.ts';

const cuts = strips.flatMap((c) => Array.from({ length: lastCut(c) }, (_, i) => [c, i + 1] as const));
const sides = corners.flatMap((c) => Array.from({ length: c.high - c.low + 1 }, (_, i) => [c, c.low + i] as const));
const strip = strips[0]!, corner = corners[0]!;
const bad = /NaN|undefined|Infinity|null/;
/** Whether a path's points are inside too: only M, H, V, h and v with plain numbers are used. */
const paths = (svg: string) => [...svg.matchAll(/ d="([^"]*)"/g)].map((m) => m[1]!);

describe('the strip', () => {
  it('entry 56: opens on 101 and 25, on a wrong cut, and is right at 38 or at 63', () => {
    expect([strip.total, strip.apart]).toEqual([101, 25]);
    expect(words(stripGuess(strip.start, strip).words)).toBe('Too far apart. 20 and 81 are 61 apart, not 25.');
    expect(words(stripGuess(38, strip).words)).toBe('That’s it. 38 and 63 add up to 101, and they are 25 apart.');
    expect(stripGuess(63, strip).right).toBe(true);
    expect(words(stripGuess(45, strip).words)).toBe('Too close. 45 and 56 are 11 apart, not 25.');
  });
  it('opens calmly: what is there, and the goal', () => {
    expect(words(stripGuess(strip.start, strip, true).words)).toBe('The parts are 20 and 81: 61 apart. The goal is 25 apart.');
    for (const c of strips) { const g = stripGuess(c.start, c, true); expect(g.state).toBe('idle'); expect(words(g.words)).not.toMatch(/\b(too|not|try)\b/i); }
  });
  it('has the same answer from either end, nowhere else, and never starts on it', () => {
    for (const c of strips) {
      const right = cuts.filter(([d, at]) => d === c && stripGuess(at, c).right).map(([, at]) => at);
      expect(right).toHaveLength(2);
      expect(right[0]! + right[1]!).toBe(c.total * c.parts);
      expect(right).not.toContain(c.start);
    }
  });
  it('says when the parts are level, and offers answers with halves', () => {
    expect(stripGuess(22, strips[1]!).words).toContain('Level');
    expect(words(stripGuess(13, strips[2]!).words)).toContain('6 1/2 and 13 1/2');
    expect(stripGoal(strips[2]!)).toContain('half');
    expect(stripGoal(strip)).not.toMatch(/38|63|half/);
  });
  it('stays inside its drawing at every cut, and reads a drag back', () => {
    for (const [c, at] of cuts) {
      const d = stripDrawing(at, c), where = `${c.total}, ${at}`;
      expect(outside([...cornersOf(d.art), d.cut], { x: 0, y: 0, w: 400, h: STRIP_HIGH }), where).toEqual([]);
      expect(d.art + d.spoken, where).not.toMatch(bad);
      for (const p of paths(d.art)) for (const [, x] of p.matchAll(/[MH]([\d.-]+)/g)) { expect(Number(x), where).toBeGreaterThanOrEqual(0); expect(Number(x), where).toBeLessThanOrEqual(400); }
      expect(cutAt(d.cut[0], c)).toBe(at);
    }
    expect([cutAt(-900, strip), cutAt(900, strip)]).toEqual([1, 100]);
  });
  it('the levelling stays inside, and says 126, 63, 76 and 38', () => {
    for (const c of strips) for (let i = 0; i < LEVEL_STEPS; i++) {
      const s = level(c, i);
      expect(outside(cornersOf(s.art), { x: 0, y: 0, w: 320, h: LEVEL_HIGH }), `${c.total}, ${i}`).toEqual([]);
      expect(s.art + s.caption).not.toMatch(bad);
    }
    const said = [0, 1, 2, 3].map((i) => words(level(strip, i).caption));
    expect(said[0]).not.toMatch(/38|63/);
    expect(said[1]).toContain('101 + 25 = 126, so the longer part is half of that: 63');
    expect(said[2]).toContain('101 − 25 = 76, so the shorter part is half of that: 38');
  });
});

describe('the L-shape', () => {
  it('entry 58: opens on 8 and 400, on a wrong size, and is right at 21 and 29', () => {
    expect([corner.apart, corner.squares]).toEqual([8, 400]);
    expect(words(cornerGuess(corner.start, corner).words)).toBe('Too few tiles. 18 × 18 is 324, and 10 × 10 is 100. That leaves 224, not 400. Try larger squares.');
    expect(words(cornerGuess(21, corner).words)).toBe('That’s it: 21 and 29. 29 × 29 is 841, and 21 × 21 is 441. The L-shape holds 400.');
    expect(cornerGoal(corner)).not.toMatch(/21|29|50/);
  });
  it('points towards the answer from every wrong size', () => {
    for (const c of corners) {
      const answer = sides.find(([d, at]) => d === c && cornerGuess(at, c).right)![1];
      for (const [d, at] of sides) if (d === c && at !== answer) expect(cornerGuess(at, c).words, `${c.apart}, ${at}`).toContain(at < answer ? 'Try larger squares.' : 'Try smaller squares.');
    }
  });
  it('opens calmly: what is there, and the goal', () => {
    expect(words(cornerGuess(corner.start, corner, true).words)).toBe('18 × 18 is 324, and 10 × 10 is 100. The L-shape holds 224 tiles. The goal is 400.');
    for (const c of corners) { const g = cornerGuess(c.start, c, true); expect(g.state).toBe('idle'); expect(words(g.words)).not.toMatch(/\b(too|not|try)\b/i); }
  });
  it('has one right size for every choice, and never starts on it', () => {
    for (const c of corners) {
      const right = sides.filter(([d, at]) => d === c && cornerGuess(at, c).right).map(([, at]) => at);
      expect(right).toHaveLength(1);
      expect(right[0]).not.toBe(c.start);
    }
  });
  it('stays inside its drawing at every size, and reads a drag back', () => {
    for (const [c, at] of sides) {
      const d = cornerDrawing(at, c);
      expect(outside([...cornersOf(d.art), d.corner], { x: 0, y: 0, w: 400, h: CORNER_HIGH }), `${c.apart}, ${at}`).toEqual([]);
      expect(d.art + d.spoken).not.toMatch(bad);
      expect(cornerAt(...d.corner, c)).toBe(at);
    }
    expect([cornerAt(-900, 0, corner), cornerAt(900, 900, corner)]).toEqual([corner.low, corner.high]);
  });
  it('unfolds without gaining or losing area, inside its drawing', () => {
    const area = (svg: string) => [...svg.matchAll(/<rect [^>]*width="([^"]+)" height="([^"]+)" fill="#(?:e8b75c|d98a5b)"/g)].reduce((s, [, w, h]) => s + Number(w) * Number(h), 0);
    for (const c of corners) {
      for (let i = 0; i < UNFOLD_STEPS; i++) {
        const s = unfold(c, i);
        expect(outside(cornersOf(s.art), { x: 0, y: 0, w: 320, h: unfoldHigh(c) }), `${c.apart}, ${i}`).toEqual([]);
        expect(s.art + s.caption).not.toMatch(bad);
      }
      expect(area(unfold(c, 1).art)).toBeCloseTo(area(unfold(c, 0).art), 6);
    }
  });
  it('entry 58: 400, 50, then 58, 29, 42 and 21', () => {
    const said = [0, 1, 2, 3].map((i) => words(unfold(corner, i).caption));
    expect(said[2]).toContain('400 ÷ 8 = 50');
    expect(said[3]).toContain('50 + 8 = 58, and half is 29. 50 − 8 = 42, and half is 21');
    expect(said.slice(0, 2).join()).not.toMatch(/21|29|50/);
  });
});
