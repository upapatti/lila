import { describe, expect, it } from 'vitest';
import { STEPS, X, Y, breakAt, choices, drawing, guess, last, roomFor, sceneSpoken, setting, spoken, squares } from './broken-bamboo.ts';
import { corners, outside, words } from './drawn.ts';

const all = choices.flatMap((c) => Array.from({ length: last(c) }, (_, i) => [c, i + 1] as const));
const first = choices[0]!;

describe('the guess', () => {
  it('entry 148: opens on 32 and 16, on a wrong break, and is right at 12', () => {
    expect([first.bamboo, first.ground]).toEqual([32, 16]);
    expect(guess(first.start, first, true)).toMatchObject({ right: false, state: 'idle' });
    expect(words(guess(12, first).words)).toBe('✓ Solved! The break is 12 cubits up, and the fallen part is 20 cubits long. Open Show the method below.');
    expect(guess(11, first).words).toContain('Too far');
    expect(guess(13, first).words).toContain('Not far enough');
  });
  it('says that the tip hangs in the air past half, and by how much', () => {
    expect(words(guess(20, first).words)).toContain('The top part (12 cubits) is too short to reach the ground—its tip hangs 8 cubits up');
    expect(guess(16, first).words).toContain('folds straight down to the root');
    expect(words(guess(31, first).words)).toContain('The top part (1 cubit) is');
  });
  it('has exactly one right place for every choice, and never starts on it', () => {
    for (const c of choices) {
      const right = Array.from({ length: last(c) }, (_, i) => i + 1).filter((t) => guess(t, c).right);
      expect(right).toHaveLength(1);
      expect(right[0]).not.toBe(c.start);
      expect(c.start).toBeGreaterThanOrEqual(1);
      expect(c.start).toBeLessThanOrEqual(last(c));
    }
  });
  it('gives nothing away in the words around a wrong guess', () => {
    expect(setting(first)).not.toMatch(/\b(12|20)\b/);
    expect(spoken(15, choices[3]!)).toBe('3 and 3/4 cubits');
    expect([spoken(1, first), spoken(1, choices[3]!)]).toEqual(['1 cubit', '1/4 cubit']);
    expect(sceneSpoken(15, choices[3]!)).toContain('Standing 3 and 3/4 cubits, fallen 6 and 1/4 cubits');
  });
});

describe('the drawing', () => {
  it('stays inside at every break of every choice', () => {
    for (const [c, at] of all) {
      const d = drawing(at, c);
      expect(outside([d.top, d.tip, d.whole, d.mark, d.standingLabel, d.fallenLabel, d.airLabel, ...d.joints.flat()], { x: 0, y: 0, w: 400, h: 296 }), `${c.bamboo}, ${at}`).toEqual([]);
      expect(outside([d.tip], { x: X, y: 0, w: 290, h: Y })).toEqual([]);
      expect(d.swing + d.turn).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
  it('keeps the fallen part its true length, and puts the tip on the mark only when the guess is right', () => {
    for (const [c, at] of all) {
      const d = drawing(at, c);
      expect(Math.hypot(d.tip[0] - d.top[0], d.tip[1] - d.top[1])).toBeCloseTo(d.top[1] - d.whole[1], 6);
      const hit = Math.hypot(d.tip[0] - d.mark[0], d.tip[1] - d.mark[1]) < 1;
      expect(hit, `${c.bamboo}, ${at}`).toBe(guess(at, c).right);
    }
  });
  it('reads a dragged break back as the step it stands for, and stops at the ends', () => {
    for (const [c, at] of all) expect(breakAt(drawing(at, c).top[1], c)).toBe(at);
    expect([breakAt(900, first), breakAt(-900, first)]).toEqual([1, 31]);
  });
});

describe('the squares', () => {
  it('stay inside their drawing, with real numbers', () => {
    for (const c of choices) for (let i = 0; i < STEPS; i++) {
      const s = squares(c, i);
      expect(outside(corners(s.art), { x: 0, y: 0, w: 320, h: roomFor(c) }), `${c.bamboo}, ${i}`).toEqual([]);
      expect(s.art + s.caption).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('the bent strip and the laid out strip cover the same', () => {
    const area = (svg: string) => [...svg.matchAll(/<rect [^>]*width="([^"]+)" height="([^"]+)" fill="#[ef][^>]*>/g)].reduce((s, [, w, h]) => s + Number(w) * Number(h), 0);
    for (const c of choices) {
      expect(area(squares(c, 0).art)).toBeCloseTo((c.ground * 280 / c.bamboo) ** 2, 6);
      expect(area(squares(c, 1).art)).toBeCloseTo(area(squares(c, 0).art), 6);
    }
  });
  it('entry 148: 256, 32, 8, then 40, 20, 24 and 12', () => {
    const said = [0, 1, 2, 3].map((i) => words(squares(first, i).caption));
    expect(said[0]).toContain('16 × 16 = 256');
    expect(said[1]).toContain('the whole bamboo, 32');
    expect(said[2]).toContain('256 ÷ 32 = 8');
    expect(said[3]).toContain('Fallen: (32 + 8) ÷ 2 = 20');
    expect(said[3]).toContain('Standing: (32 − 8) ÷ 2 = 12');
  });
});
