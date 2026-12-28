import { describe, expect, it } from 'vitest';
import { corners, outside, words } from './drawn.ts';
import { FIELD, LEVEL_ROOM, LEVEL_STEPS, SIDE, SIZE, STEPS, choices, drawing, goal, guess, halfAt, level, method, miss, moveOf, other, placed, roomOf, sceneSpoken, tileArt, type Choice, type Picture } from './cut-the-field.ts';

const [thirty, fourteen] = choices as [Choice, Choice];
const range = (c: Choice) => Array.from({ length: c.high - c.low + 1 }, (_, i) => c.low + i);
const said = (at: number, c = thirty) => words(guess(at, c).words);
type P = readonly [number, number];
const size = (p: readonly P[]) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; return s + x * v - u * y; }, 0)) / 2;
/** How many pieces lie over a point. */
const over = (pic: Picture, [x, y]: P) => pic.tiles.filter((t) => { const p = placed(t); const side = p.map(([a, b], i) => { const [u, v] = p[(i + 1) % p.length]!; return (u - a) * (y - b) - (v - b) * (x - a); }); return side.every((s) => s > 0) || side.every((s) => s < 0); }).length;

describe('the pull', () => {
  it('entry 176: one right place each, 40 and 48, and never at the start', () => {
    expect(range(thirty).filter((at) => guess(at, thirty).right)).toEqual([20]);
    expect(range(fourteen).filter((at) => guess(at, fourteen).right)).toEqual([24]);
    for (const c of choices) expect(miss(c.start, c)).not.toBe(0);
    expect(said(20)).toContain('The other diagonal is 40.');
    expect(said(24, fourteen)).toContain('The other diagonal is 48.');
  });
  it('gives no answer away, neither the diagonal nor the area', () => {
    for (const c of choices) for (const at of range(c)) {
      expect(goal(c) + said(at, c)).not.toMatch(/600|336/);
      if (miss(at, c)) expect(goal(c) + said(at, c)).not.toMatch(c === thirty ? /\b40\b/ : /\b48\b/);
    }
  });
  it('says how a wrong guess is wrong, with neutral idle state and spoken summary', () => {
    expect(guess(13, thirty, true)).toMatchObject({ right: false, state: 'idle' });
    expect(said(13)).toBe('With 26, the corner is about 19.8 from each end of the 30. The sides are 25, so they run past it. Try pulling out.');
    expect(said(21)).toBe('With 42, the corner is about 25.8 from each end of the 30. The sides are only 25, so they don’t reach it. Try pushing in.');
    expect(guess(20, thirty)).toMatchObject({ right: true, state: 'right' });
    expect(sceneSpoken(20, thirty)).toContain('all four sides meet exactly');
    expect(other(13)).toBe('26');
  });
  it('draws inside, with sides of 25, and shows every miss', () => {
    for (const c of choices) for (const at of range(c)) {
      const d = drawing(at, c);
      expect(outside([...corners(d.art), d.handle], SIZE), `${c.given}, ${at}`).toEqual([]);
      const gap = Math.hypot(d.ends[0]![0] - d.corner[0], d.ends[0]![1] - d.corner[1]);
      if (miss(at, c)) expect(gap).toBeGreaterThan(4.5); else expect(gap).toBeLessThan(1e-9);
      expect(halfAt(d.handle[0], c)).toBe(at);
    }
    expect([halfAt(-50, thirty), halfAt(900, thirty)]).toEqual([thirty.low, thirty.high]);
  });
});

describe('the pieces', () => {
  const all = [...choices.flatMap((c) => Array.from({ length: STEPS }, (_, i) => ({ p: method(c, i), room: roomOf(c), name: `${c.given}, ${i}` }))), ...Array.from({ length: LEVEL_STEPS }, (_, i) => ({ p: level(i), room: LEVEL_ROOM, name: `level ${i}` }))];
  it('stay inside, with real numbers', () => {
    for (const { p, room, name } of all) {
      expect(outside([...corners(p.under + p.over), ...p.tiles.flatMap(placed)], room), name).toEqual([]);
      expect(p.caption + p.tiles.map(tileArt).join('')).not.toMatch(/NaN|undefined|null/);
    }
  });
  it('fill the same ground before and after, and never lie on each other', () => {
    for (const { p, room, name } of all) for (let x = 1.37; x < room.w; x += 5.1) for (let y = 1.91; y < room.h; y += 4.7) expect(over(p, [x, y]), name).toBeLessThan(2);
  });
  it('entry 176: slide without turning into an oblong of the area found', () => {
    for (const [c, half, area] of [[thirty, 20, 600], [fourteen, 24, 336]] as const) {
      const p = method(c, STEPS - 1), spots = p.tiles.flatMap(placed), xs = spots.map(([x]) => x), ys = spots.map(([, y]) => y), k = 5.5;
      expect(p.tiles.every((t) => t.turn === 0)).toBe(true);
      expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(half * k); expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(c.given * k);
      expect(p.tiles.reduce((s, t) => s + size(placed(t)), 0)).toBeCloseTo(area * k * k);
      expect(words(p.caption)).toContain(`${half} × ${c.given} = ${area}`);
    }
    expect(moveOf(method(thirty, 0).tiles[2]!)).toBe('translate(0px,0px) rotate(0deg)');
  });
  it('entry 176: the captions have the book’s numbers', () => {
    expect(words(method(thirty, 2).caption)).toContain('4 × 625 − 900 = 1600');
    expect(words(method(fourteen, 2).caption)).toContain('4 × 625 − 196 = 2304');
    expect(words(method(fourteen, 1).caption)).toContain('25 × 25 − 7 × 7 = 576');
    expect(SIDE).toBe(25);
  });
  it('entry 177: three parts, then an oblong 16 1/2 wide, then the old rule', () => {
    expect(words(level(0).caption)).not.toMatch(/198|\b72\b|\b96\b/);
    expect(words(level(1).caption)).toContain('30 + 72 + 96 = 198');
    const p = level(2), spots = p.tiles.flatMap(placed), xs = spots.map(([x]) => x), ys = spots.map(([, y]) => y), k = 10.4;
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(16.5 * k); expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(FIELD.height * k);
    for (const i of [0, 2]) expect(level(i).tiles.reduce((s, t) => s + size(placed(t)), 0)).toBeCloseTo(198 * k * k);
  });
});
