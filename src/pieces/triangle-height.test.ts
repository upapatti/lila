import { describe, expect, it } from 'vitest';
import { triangleHeight } from '../maths/triangle-height.ts';
import { corners, outside as beyond, words } from './drawn.ts';
import { ROOM, SIZE, STEPS, drawing, footAt, goal, guess, inside, method, outside, place, sceneSpoken } from './triangle-height.ts';

const choices = [...inside, ...outside];
const all = choices.flatMap((c) => Array.from({ length: c.high - c.low + 1 }, (_, i) => [c, c.low + i] as const));
const [a, rough] = inside as [typeof inside[0], typeof inside[0]], [b, apart] = outside as [typeof inside[0], typeof inside[0]];
const apartFrom = (p: readonly [number, number], q: readonly [number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1]);

describe('the guess', () => {
  it('entry 165: opens on 14, 15 and 13 with the pole in the wrong place, and is right at 9', () => {
    expect([a.base, a.left, a.right]).toEqual([14, 15, 13]);
    expect(guess(a.start, a, true)).toMatchObject({ right: false, state: 'idle' });
    expect(words(guess(a.start, a).words)).toBe('The 15 touches the pole at about 14.5, the 13 at about 8.3. They don’t meet.');
    expect(guess(9, a)).toMatchObject({ right: true, state: 'right' });
    expect(words(guess(9, a).words)).toBe('✓ They meet! The parts of the base are 9 and 5. The height is 12 and the area 84.');
  });
  it('entry 166: nowhere over the base, but 6 outside it', () => {
    expect([b.base, b.left, b.right]).toEqual([9, 10, 17]);
    for (let f = 0; f <= 9; f++) expect(guess(f, b).right).toBe(false);
    expect(guess(0, b).words).toContain('The base ends here');
    expect(words(guess(-6, b).words)).toBe('✓ They meet, outside the base! The pole is 6 outside, so that part is −6 and the far part 15. The height is 8 and the area 36.');
    expect(sceneSpoken(-6, b)).toContain('Both rods meet at 8');
  });
  it('ours: a height that is not a fraction, and the rods of 166 leaning apart', () => {
    expect(words(guess(1, rough).words)).toContain('The height is √24, about 4.9, and the area about 14.7.');
    expect(words(guess(15, apart).words)).toContain('15 and 6. The height is 8 and the area 84.');
  });
  it('has one right place for each triangle, and never opens on it', () => {
    for (const c of choices) {
      const right = all.filter(([d, f]) => d === c && guess(f, c).right).map(([, f]) => f);
      expect(right).toHaveLength(1);
      expect(right[0]).not.toBe(c.start);
    }
  });
  it('says when a rod can’t reach, and gives no answer away while the guess is wrong', () => {
    expect(guess(-3, a).words).toContain('The 13 is too short to reach the pole');
    expect(guess(17, a).words).toContain('The 15 is too short to reach the pole');
    for (const [c, f] of all) if (!guess(f, c).right) expect(guess(f, c).words + goal(c)).not.toMatch(/area|height|parts/);
  });
  it('names every place of the pole', () => {
    expect([-6, 0, 4, 9, 11].map((f) => place(f, b))).toEqual(['6 outside the left end', 'at the left end', '4 from the left end', 'at the right end', '2 outside the right end']);
  });
});

describe('the drawing', () => {
  it('stays inside, with real numbers, at every place of every triangle', () => {
    for (const [c, f] of all) {
      const d = drawing(f, c);
      expect(beyond([...corners(d.art), d.handle], SIZE), `${c.base}, ${f}`).toEqual([]);
      expect(d.art + guess(f, c).words).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('keeps the rods their true length, and brings the tips together only when the guess is right', () => {
    for (const [c, f] of all) {
      const d = drawing(f, c), right = guess(f, c).right;
      for (const [i, side] of [c.left, c.right].entries()) expect(Math.abs(apartFrom(d.ends[i]!, d.tips[i]!) - side * d.k)).toBeLessThan(0.3);
      expect(apartFrom(...d.tips) < 1, `${c.base}, ${f}`).toBe(right);
    }
  });
  it('reads a dragged pole back, and stops at the ends', () => {
    for (const [c, f] of all) expect(footAt(drawing(f, c).handle[0], c)).toBe(f);
    expect([footAt(-900, b), footAt(900, b)]).toEqual([b.low, b.high]);
  });
});

describe('the method', () => {
  const said = (c: typeof a) => Array.from({ length: STEPS }, (_, i) => words(method(c, i).caption));
  it('stays inside its drawing, with real numbers', () => {
    for (const c of choices) for (let i = 0; i < STEPS; i++) {
      const m = method(c, i);
      expect(beyond(corners(m.art), ROOM), `${c.base}, step ${i}`).toEqual([]);
      expect(m.art + m.caption).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('entry 165: 56, 4, then 5 and 9, 144 and 12, and 84', () => {
    const s = said(a);
    expect(s[0]).toContain('(15 + 13) × (15 − 13) = 28 × 2 = 56');
    expect(s[1]).toContain('56 ÷ 14 = 4');
    expect(s[2]).toContain('Half of 14 − 4 is 5, beside the 13. Half of 14 + 4 is 9, beside the 15');
    expect(s[3]).toContain('15 × 15 − 9 × 9 = 144, and 13 × 13 − 5 × 5 = 144');
    expect(s[4]).toContain('7 × 12 = 84');
  });
  it('entry 166: 21, then 6 the other way and 15, 64 and 8, and 36', () => {
    const s = said(b);
    expect(s[1]).toContain('189 ÷ 9 = 21');
    expect(s[2]).toContain('half of 12 is 6');
    expect(s[2]).toContain('15 − 6 = 9');
    expect(s[3]).toContain('17 × 17 − 15 × 15 = 64, and 10 × 10 − 6 × 6 = 64');
    expect(s[4]).toContain('half of 120 is 60');
    expect(s[4]).toContain('take away 24. That leaves 36');
  });
  it('the pieces cut from the top are the same shape as the corners they fill', () => {
    const area = (p: string) => { const q = p.split(' ').map((s) => s.split(',').map(Number)); return Math.abs(q.reduce((s, [x, y], i) => { const [u, v] = q[(i + 1) % q.length]!; return s + x! * v! - u! * y!; }, 0)) / 2; };
    for (const c of choices.filter((d) => triangleHeight(d.base, d.left, d.right)!.footIs === 'inside')) {
      const p = [...method(c, 4).art.matchAll(/<polygon points="([^"]*)"/g)].map((m) => area(m[1]!));
      expect(p[1]).toBeCloseTo(p[3]!, 6);
      expect(p[2]).toBeCloseTo(p[4]!, 6);
      expect(p[0]! + p[1]! + p[2]!).toBeCloseTo(p[6]!, 6);
      expect(p[6]! * 2).toBeCloseTo(p[5]!, 6);
    }
  });
});
