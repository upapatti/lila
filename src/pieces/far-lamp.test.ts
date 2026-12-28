import { describe, expect, it } from 'vitest';
import { equal, toNumber } from '../maths/fraction.ts';
import { farLamp } from '../maths/far-lamp.ts';
import { toFingers } from '../maths/lamp.ts';
import { corners, outside, words } from './drawn.ts';
import { AWAY, BOX, CLOSE, FIGURE, SETS, STEPS, type State, UP, cast, closeUp, fits, flameOf, goal, handleAt, measured, method, moveTo, opening, placeAt, scene, solved, spoken, spokenUp, verdict } from './far-lamp.ts';

const span = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sets = span(0, SETS.length - 1);
const every: State[] = sets.flatMap((set) => span(AWAY.min, AWAY.max).flatMap((away) => span(UP.min, UP.max).map((up) => moveTo(opening(set), away, up))));
const said = (s: State) => words(verdict(s).words);
const place = (s: State) => [s.away, s.up / 2];
const label = (s: State) => `set ${s.set}, ${s.away} away, ${s.up / 2} up`;

describe('the guess', () => {
  it('entry 246: shadows of 8 and 12, moved 2 cubits, and a wrong lamp at the start', () => {
    const m = measured(0);
    expect([m.stick, m.first, m.second, m.moved].map((x) => toNumber(x))).toEqual([12, 8, 12, 48]);
    for (const set of sets) expect(fits(opening(set))).toEqual([false, false]);
    // The start is not beside an answer.
    for (const s of every.filter(solved)) expect(Math.abs(s.away - AWAY.start) + Math.abs(s.up - UP.start)).toBeGreaterThan(4);
    expect(said(opening(0))).toBe('This lamp makes shadows of 2 2/5 and 7 1/5 fingers. The measured ones are 8 and 12. Both are too short: the light comes down too steeply.');
    expect(words(verdict(opening(0), true).words)).toBe('This lamp makes shadows of 2 2/5 and 7 1/5 fingers. The measured ones are 8 and 12. Move the lamp to match them both.');
    for (const set of sets) { const v = verdict(opening(set), true); expect(v.state).toBe('idle'); expect(words(v.words)).not.toMatch(/\b(too|not|try)\b/i); }
  });
  it('is right in one place only for each pair, and that is where the rule puts the lamp', () => {
    for (const set of sets) {
      const right = every.filter((s) => s.set === set && verdict(s).right), r = farLamp(measured(set))!;
      expect(right).toHaveLength(1);
      expect(equal(r.first.flame, toFingers(flameOf(right[0]!)))).toBe(true);
      expect(toNumber(r.first.base) - SETS[set]!.first).toBe(right[0]!.away * 24);
      expect(solved(right[0]!)).toBe(true);
    }
    expect(said(every.filter(solved)[1]!)).toContain('The first shadow is 8 again');
    expect(every.filter(solved).map(place)).toEqual([[4, 6.5], [2, 3.5]]);
  });
  it('the first shadow of 8 fits several lamps, which all stand on its dashed line', () => {
    const one = every.filter((s) => s.set === 0 && fits(s)[0]);
    expect(one.map(place)).toEqual([[1, 2], [2, 3.5], [3, 5], [4, 6.5]]);
    for (const s of one) expect((s.up / 2 - 0.5) / s.away).toBe(12 / 8);
    expect(said(one[0]!)).toContain('The first shadow fits');
    expect(said(one[0]!)).toContain('the second is 24, not 12.');
  });
  it('remembers a shadow that has fitted, until other shadows are chosen', () => {
    const s = moveTo(moveTo(opening(0), 1, 4), 3, 5);
    expect([fits(s), s.found]).toEqual([[false, false], [true, false]]);
    expect(scene(s).match(/stroke-dasharray="6 5"/g)).toHaveLength(1);
    expect(scene(opening(0))).not.toContain('stroke-dasharray="6 5"');
    expect(opening(0).found).toEqual([false, false]);
  });
  it('says too long and too short the right way round, and never gives the place away', () => {
    for (const s of every) if (!fits(s).some(Boolean)) {
      const [a, b] = cast(s).map(toNumber), { first, second } = SETS[s.set]!, t = said(s);
      expect(t.includes('Both are too long'), label(s)).toBe(a! > first && b! > second);
      expect(t.includes('Both are too short'), label(s)).toBe(a! < first && b! < second);
      expect(t.includes('cubit')).toBe(false);
    }
    for (const set of sets) expect(goal(opening(set))).not.toMatch(/6½|6¹⁄₂|104|156/);
  });
  it('a dragged lamp is read back as its step, and stops at the ends', () => {
    for (const s of every) expect(placeAt(...(handleAt(s) as [number, number]))).toEqual({ away: s.away, up: s.up });
    expect([placeAt(-900, 9000), placeAt(9000, -900)]).toEqual([{ away: AWAY.max, up: UP.min }, { away: AWAY.min, up: UP.max }]);
  });
});

describe('the drawings', () => {
  it('stay inside with real numbers, at every setting', () => {
    for (const s of every) {
      const all = { ...s, found: [true, true] as const };
      expect(outside(corners(scene(all)), { x: 0, y: 0, w: BOX.w, h: BOX.h }), label(s)).toEqual([]);
      for (const i of [0, 1] as const) expect(outside(corners(closeUp(s, i)), { x: 0, y: 0, w: CLOSE.w, h: CLOSE.h }), label(s)).toEqual([]);
      expect(scene(all) + closeUp(s, 0) + closeUp(s, 1) + said(s) + spoken(s) + goal(s)).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('a dashed line passes through the flame exactly when that shadow fits', () => {
    for (const s of every) for (const i of [0, 1] as const) {
      const only = { ...s, found: [i === 0, i === 1] as const };
      const [x1, y1, x2, y2] = /<line x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)"[^>]*stroke-dasharray="6 5"/.exec(scene(only))!.slice(1).map(Number) as [number, number, number, number];
      const x = BOX.x - s.away * BOX.unit, y = BOX.y - (s.up / 2) * BOX.unit;
      expect(Math.abs(y1 + ((x - x1) * (y2 - y1)) / (x2 - x1) - y) < 0.2, label(s)).toBe(fits(s)[i]);
    }
  });
  it('the method stays inside, and its small figure has the shape of the large one', () => {
    for (const set of sets) for (const i of span(0, STEPS - 1)) for (const still of [true, false]) {
      const m = method(set, i, still);
      expect(outside(corners(m.art), { x: 0, y: 0, w: FIGURE.w, h: FIGURE.h }), `set ${set}, step ${i}`).toEqual([]);
      expect(m.art + m.caption).not.toMatch(/NaN|undefined|Infinity|null/);
      if (i !== 2 && i !== 3) continue;
      const shape = [...m.art.matchAll(/<polygon points="([^"]*)"/g)].map(([, p]) => { const [[, a], [b, c], [d]] = p!.split(' ').map((q) => q.split(',').map(Number)) as [number[], number[], number[]]; return (d! - b!) / (c! - a!); });
      [SETS[set]!.second, SETS[set]!.first, SETS[set]!.second, SETS[set]!.first].forEach((x, j) => expect(shape[j]).toBeCloseTo(x / 12, 1));
    }
  });
});

describe('the method in words', () => {
  const steps = (set: number) => span(0, STEPS - 1).map((i) => words(method(set, i).caption));
  it('entry 246: 52, 4, 104 and 156, then 156 fingers, which is 6 1/2 cubits, both ways', () => {
    const m = steps(0);
    expect(m[0]).toContain('2 cubits, which is 48 fingers');
    expect(m[0]).toContain('the tips are 52 apart');
    expect(m[1]).toContain('12 − 8 = 4 longer');
    expect(m[2]).toContain('8 × 52 ÷ 4 = 104');
    expect(m[2]).toContain('12 × 52 ÷ 4 = 156');
    expect(m[3]).toContain('104 × 12 ÷ 8 = 156 fingers, or 6 1/2 cubits');
    expect(m[3]).toContain('156 × 12 ÷ 12 = 156');
    expect(m[3]).toContain('only because the second shadow is as long as the stick');
  });
  it('ends where the piece ends, on 96 fingers or 4 cubits to stick 1, before the slip is explained', () => {
    expect(steps(0)[4]).toContain('104 − 8 = 96 fingers, or 4 cubits to stick 1. With the flame 6 1/2 cubits up');
    for (const i of span(0, 3)) expect(steps(0)[i]).not.toContain('96');
  });
  it('the slip: 48 gives 96, the way to the stick, and a flame 12 too low', () => {
    expect(steps(0)[5]).toContain('8 × 48 ÷ 4 = 96. That is the distance to stick 1 again, 4 cubits,');
    expect(steps(0)[5]).toContain('96 × 12 ÷ 8 = 144');
  });
  it('our own pair: 56 and 168, with a flame at 84, 48 from the stick', () => {
    expect(steps(1)[2]).toContain('8 × 112 ÷ 16 = 56');
    expect(steps(1)[3]).toContain('= 84 fingers, or 3 1/2 cubits');
    expect(steps(1)[4]).toContain('56 − 8 = 48 fingers, or 2 cubits to stick 1');
    expect(steps(1)[3]).not.toContain('only because');
  });
  it('reads heights aloud with a decimal, and speaks scenes without Unicode fractions', () => {
    expect([spokenUp(3), spokenUp(4)]).toEqual(['1.5 cubits up', '2 cubits up']);
    expect(spoken(opening(0))).toContain('2 and 2/5 fingers and 7 and 1/5 fingers');
    for (const s of every) expect(spoken(s)).not.toMatch(/[⁰-₉¹²³⁄½⅓⅔¼¾]/);
  });
});
