import { describe, expect, it } from 'vitest';
import { toNumber } from '../maths/fraction.ts';
import { roundOf } from '../maths/circle-and-ball.ts';
import { corners, outside, words } from './drawn.ts';
import { BALL, COUNTS, CUT, FIRST, FLAG, ROLL, ROOM, STEPS, answers, ballDrawing, circleSlices, flagAt, method, rollDrawing, rollGoal, rollGuess, rollSpoken, rowSlices, sliceDrawing, sliceGoal, sliceGuess, sliceSpoken, table, wheels } from './circle-and-ball.ts';

const flags = Array.from({ length: FLAG.max - FLAG.min + 1 }, (_, i) => FLAG.min + i);
const bad = /NaN|undefined|Infinity|null/;
const size = (p: readonly (readonly [number, number])[]) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; return s + x * v - u * y; }, 0)) / 2;
/** Corners of a polyline too, which the shared helper leaves out. */
const all = (svg: string) => [...corners(svg), ...corners(svg.replaceAll('<polyline', '<polygon'))];

describe('the wheel', () => {
  it('entry 202: 22, or closer 21 1239/1250, and only there', () => {
    expect(rollGuess(14, 'before', wheels[0]!)).toMatchObject({ right: false, state: 'idle' });
    expect(rollGuess(22, 'done', wheels[0]!)).toMatchObject({ right: true, state: 'right' });
    expect(words(rollGuess(22, 'done', wheels[0]!).words)).toBe('✓ One turn is about 22: three times the way across, plus a seventh more (everyday rule). Bhāskara’s closer rule gives 21 1239/1250.');
    expect(rollSpoken(14, 'before', wheels[1]!)).toContain('3 and 1/2 across');
    for (const w of wheels) {
      expect(flags.filter((f) => rollGuess(f, 'done', w).right)).toEqual([toNumber(roundOf(w, 'rough'))]);
      expect(rollGuess(FLAG.start, 'done', w).right).toBe(false);
    }
  });
  it('gives nothing away before it is right', () => {
    for (const w of wheels) for (const f of flags) for (const s of ['before', 'rolling', 'done'] as const) {
      const g = rollGuess(f, s, w);
      if (s !== 'done') expect(g.right).toBe(false);
      if (!g.right) expect(words(g.words + rollGoal(w))).not.toMatch(/22|21|11|1239/);
    }
    expect(rollGuess(14, 'done', wheels[0]!).words).toContain('beyond');
    expect(rollGuess(14, 'done', wheels[1]!).words).toContain('before');
  });
  it('stays inside at every flag and every part of the turn', () => {
    for (const w of wheels) for (const f of flags) for (const t of [0, 0.01, 0.3, 0.5, 0.77, 0.999, 1]) {
      const d = rollDrawing(f, t, w);
      expect(outside([...all(d.art), d.handle], ROLL)).toEqual([]);
      expect(d.art).not.toMatch(bad);
    }
  });
  it('stops at the flag only when the guess is right, and a drag is read back', () => {
    for (const w of wheels) for (const f of flags) {
      const d = rollDrawing(f, 1, w);
      expect(Math.abs(d.end - d.flag) < 1).toBe(rollGuess(f, 'done', w).right);
      expect(flagAt(d.handle[0])).toBe(f);
      // The number stands clear of the handle's arrows, which reach 25 to each side.
      expect(Math.abs(Number(new RegExp(`<text x="([\\d.]+)"[^>]*font-size="17"[^>]*>${f}<`).exec(d.art)![1]) - d.handle[0])).toBeGreaterThan(25);
    }
    expect([flagAt(-99), flagAt(999)]).toEqual([FLAG.min, FLAG.max]);
  });
});

describe('the slices', () => {
  it('note 3 to 203 on a circle of 7: 3½ by 11, and only the middle answer is right', () => {
    expect(sliceGuess(8, null)).toMatchObject({ right: false, state: 'idle' });
    expect(answers.map((_, i) => sliceGuess(8, i).right)).toEqual([false, true, false]);
    expect(words(sliceGuess(8, 1).words)).toContain('3 1/2 by 11');
    expect(sliceSpoken(8, 1)).toContain('3 and 1/2 by 11');
    for (const a of [null, 0, 2]) for (const n of COUNTS) expect(sliceGoal + sliceGuess(n, a).words + words(sliceDrawing(n, a))).not.toMatch(/\b11\b|[Hh]alf the way/);
  });
  it('opens on 8 slices, and always has as many in each half', () => {
    expect(COUNTS[FIRST]).toBe(8);
    for (const n of COUNTS) expect(circleSlices([0, 0], n, 1).filter((s) => s.upper)).toHaveLength(n / 2);
  });
  it('moves the same slices: the same area in the circle, in the rows and in the oblong', () => {
    for (const n of COUNTS) {
      const total = (s: ReturnType<typeof circleSlices>) => s.reduce((t, x) => t + size(x.points), 0);
      const circle = total(circleSlices([0, 0], n, 1));
      expect(circle).toBeCloseTo(Math.PI, 1);
      expect(total(rowSlices([0, 0], n, 1))).toBeCloseTo(circle, 9);
    }
  });
  it('fits the rows together: neighbours share a whole edge', () => {
    for (const n of COUNTS) {
      const s = rowSlices([0, 0], n, 1), up = s.filter((x) => x.upper), low = s.filter((x) => !x.upper);
      up.forEach((u, j) => {
        const l = low[j]!, [point, corner] = [u.points[0]!, u.points.at(-1)!];
        const same = (p: readonly [number, number], q: readonly [number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
        expect(same(corner, l.points[0]!)).toBeLessThan(1e-9);
        expect(Math.min(same(point, l.points[1]!), same(point, l.points.at(-1)!))).toBeLessThan(1e-9);
      });
    }
  });
  it('comes closer to the oblong with every step of the slider', () => {
    const miss = COUNTS.map((n) => {
      const p = rowSlices([0, 0], n, 1).flatMap((s) => s.points), wide = Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      return Math.abs(wide - Math.PI);
    });
    expect(miss.at(-1)).toBeLessThan(0.06);
    for (const n of COUNTS) for (const a of [null, 0, 1, 2]) {
      expect(outside(all(sliceDrawing(n, a)), CUT), `${n}, ${a}`).toEqual([]);
      expect(sliceDrawing(n, a) + sliceGuess(n, a).words).not.toMatch(bad);
    }
  });
  it('shows the method inside its drawing, and ends at the numbers of 204 and 205', () => {
    for (const n of COUNTS) for (let i = 0; i < STEPS; i++) {
      const m = method(n, i);
      expect(outside(all(m.art), ROOM), `${n}, step ${i}`).toEqual([]);
      expect(m.art + m.caption).not.toMatch(bad);
    }
    expect(words(method(8, 0).caption)).toContain('each half has 11 of the rim');
    expect(words(method(8, 3).caption)).toMatch(/3 1\/2 × 11 = 38 1\/2 squares.*38 2423\/5000/);
  });
});

describe('the ball', () => {
  it('entries 204 and 205: the numbers in the table', () => {
    expect(table.map((t) => [t.round, t.area, t.net, t.ball].map(toNumber))).toEqual([[21.9912, 38.4846, 153.9384, 179.5948], [22, 38.5, 154, 179 + 2 / 3]]);
  });
  it('stays inside its drawing', () => {
    expect(outside(all(ballDrawing()), BALL)).toEqual([]);
    expect(ballDrawing()).not.toMatch(bad);
  });
});
