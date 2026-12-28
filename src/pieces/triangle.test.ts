import { describe, expect, it } from 'vitest';
import { X, Y, drawing, figure, frame, guess, legAt, sceneSpoken, tenths } from './triangle.ts';
import { corners, outside, words } from './drawn.ts';

const legs = (max: number) => Array.from({ length: max * max }, (_, i) => [1 + (i % max), 1 + Math.floor(i / max)] as const);

describe('the rope', () => {
  it('entry 136: fits 3 and 4 at 5', () => {
    expect(guess(70, 3, 4, true)).toMatchObject({ right: false, state: 'idle' });
    expect(guess(50, 3, 4)).toEqual({ right: true, state: 'right', words: '✓ Solved! The rope fits exactly: the hypotenuse is 5. Open Show why it works below.' });
    expect(guess(49, 3, 4).words).toContain('Too short');
    expect(guess(51, 3, 4).words).toContain('Too long');
    expect(sceneSpoken(70, 3, 4)).toBe('Right triangle with base 3 and height 4. Rope length set to 7.');
  });
  it('has exactly one right place, within reach of the slider, for every triangle', () => {
    for (const max of [8, 20]) for (const [a, b] of legs(max)) {
      const right = Array.from({ length: max * 15 - 4 }, (_, i) => i + 5).filter((t) => guess(t, a, b).right);
      expect(right, `${a}, ${b}`).toHaveLength(1);
    }
  });
  it('writes tenths', () => expect([70, 75, 5].map(tenths)).toEqual(['7', '7.5', '0.5']));
});

describe('the drawing', () => {
  it('keeps the triangle inside for every pair of legs', () => {
    for (const [a, b] of [[3, 4], [15, 20]] as const) {
      const { max, unit, rope } = frame(a, b);
      expect([a, b].every((leg) => leg <= max)).toBe(true);
      for (const [s, u] of legs(max)) for (const t of [5, rope]) {
        const d = drawing(t, s, u, unit);
        expect(outside([d.right, d.top, d.sideLabel, d.uprightLabel], { x: 0, y: 0, w: 400, h: 296 })).toEqual([]);
        expect(d.end.every(Number.isFinite)).toBe(true);
      }
    }
  });
  it('reads a dragged corner back as the leg it stands for', () => {
    for (const { max, unit } of [frame(3, 4), frame(15, 20)]) for (const [s, u] of legs(max)) {
      const d = drawing(50, s, u, unit);
      expect([legAt.side(d.right[0], unit), legAt.upright(d.top[1], unit)]).toEqual([s, u]);
    }
    expect([legAt.side(X, 30), legAt.upright(Y, 30)]).toEqual([0, 0]);
  });
});

describe('the figure that slides', () => {
  it('stays inside its drawing from start to end', () => {
    for (const [a, b] of legs(20)) for (const done of [0, 0.35, 1]) {
      const f = figure(a, b, done);
      expect(outside(corners(f.art), { x: 0, y: 0, w: 320, h: 300 }), `${a}, ${b}, ${done}`).toEqual([]);
      expect(f.caption + f.art).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('Vija-ganita 146 to 147, 15 and 20: a gap of 5, and 225 and 400 make 625', () => {
    expect(words(figure(15, 20, 0).caption)).toContain('a small square, 5 wide');
    expect(words(figure(15, 20, 1).caption)).toContain('225 and 400, together 625. So the hypotenuse is the square root of 625, which is 25');
  });
  it('says so when the legs are equal and there is no gap', () => expect(figure(3, 3, 0).caption).toContain('no centre square'));
});
