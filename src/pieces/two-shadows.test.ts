import { describe, expect, it } from 'vitest';
import { equal, frac, toNumber } from '../maths/fraction.ts';
import { twoShadows } from '../maths/two-shadows.ts';
import { corners, outside, words } from './drawn.ts';
import { BOX, FIGURE, FLAME, GAUGE, GUESSES, NUMBER, SETS, SHORT, STAND, STEPS, type Stand, type State, against12, ask, gapOf, goal, handleAt, manyOf, method, numberOf, opening, placeAt, scene, shadowsOf, side, solved, spoken, spokenShadows, spokenStand, stand, standGoal, standVerdict, standing, stickOf, verdict } from './two-shadows.ts';

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sets = range(0, SETS.length - 1);
const every: State[] = sets.flatMap((set) => range(SHORT.min, SHORT.max).map((at) => ({ set, at })));
const said = (s: State) => words(verdict(s).words);
const name = (s: State) => `set ${s.set}, short ${s.at / 2}`;
const gap = (s: State) => Math.hypot(s.at / 2 + SETS[s.set]!.shadows, 12) - Math.hypot(s.at / 2, 12);

describe('the guess', () => {
  it('is right in one place only for each pair, and that is where the rule puts the shadows', () => {
    for (const set of sets) {
      const right = every.filter((s) => s.set === set && verdict(s).right), f = twoShadows({ stick: 12, ...SETS[set]! })!.found!;
      expect(right).toHaveLength(1);
      expect(equal(f.short, frac(right[0]!.at, 2))).toBe(true);
      expect(solved(right[0]!)).toBe(true);
    }
    expect(every.filter(solved).map((s) => shadowsOf(s))).toEqual(['3¹⁄₂ and 22¹⁄₂ fingers', '5 and 16 fingers']);
    expect(said({ set: 0, at: 7 })).toContain('Right: the shadows are 3 1/2 and 22 1/2. The slanting lines are 12 1/2 and 25 1/2, and differ by exactly 13.');
  });
  it('starts wrong, and not beside the answer', () => {
    for (const set of sets) {
      const { at } = every.find((s) => s.set === set && solved(s))!;
      expect(side(opening(set))).toBe(1);
      expect(SHORT.start - at).toBeGreaterThan(5);
    }
    expect(verdict(opening(0), true)).toMatchObject({ right: false, state: 'idle' });
    expect(said(opening(0))).toBe('The slanting lines differ by about 15.8. That is too much. Slide left, nearer the stick. Farther out the lines lie flatter, and their difference comes closer to that of the shadows, 19.');
  });
  it('says too much and too little the right way round, and never shows a near miss as the number wanted', () => {
    for (const s of every) if (!solved(s)) {
      const now = gap(s), aim = SETS[s.set]!.slants;
      expect(said(s).includes('too much'), name(s)).toBe(now > aim);
      expect(said(s).includes('too little'), name(s)).toBe(now < aim);
      // The way to slide is the way to the answer.
      const right = every.find((x) => x.set === s.set && solved(x))!;
      expect(said(s).includes('Slide left'), name(s)).toBe(right.at < s.at);
      expect(said(s).includes('Slide right'), name(s)).toBe(right.at > s.at);
      expect(gapOf(s), name(s)).toMatch(/^about \d+\.\d$/);
      expect(Math.abs(Number(gapOf(s).slice(6)) - now)).toBeLessThan(0.0501);
      expect(Math.abs(Number(gapOf(s).slice(6)) - aim)).toBeGreaterThan(0.15);
    }
  });
  it('every length shown is the true one, exact or rounded once, for both lines and their difference', () => {
    // Twice each line is the root of a whole number, here to 30 decimals.
    const E = 10n ** 30n, root = (x: bigint) => { let lo = 0n, hi = x + 1n; while (hi - lo > 1n) { const m = (lo + hi) / 2n; if (m * m <= x) lo = m; else hi = m; } return lo; };
    const twice = (shadow2: number) => root(BigInt(shadow2 * shadow2 + 24 * 24) * E * E);
    const shown = (double: bigint, whole: boolean) => {
      if (whole) return double / E % 2n ? `${double / E / 2n}¹⁄₂`.replace(/^0/, '') : String(double / E / 2n);
      const tenths = (double * 5n + E / 2n) / E;
      return `about ${tenths / 10n}.${tenths % 10n}`;
    };
    for (const s of every) {
      const long = twice(s.at + 2 * SETS[s.set]!.shadows), short = twice(s.at), [a, b] = [long, short].map((x) => x % E === 0n) as [boolean, boolean];
      const labels = [...scene(s).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
      expect(labels.slice(2, 4), name(s)).toEqual([shown(long, a), shown(short, b)]);
      expect(gapOf(s), name(s)).toBe(shown(long - short, a && b));
      expect(labels, name(s)).toContain(gapOf(s));
      expect(words(verdict(s).words).replace(/ 1\/2/g, '¹⁄₂'), name(s)).toContain(gapOf(s));
    }
  });
  it('both flames hang equally high, each in line with the top of the stick and the tip of its shadow', () => {
    for (const s of every) {
      const flames = [...scene(s).matchAll(/<circle cx="([^"]*)" cy="([^"]*)" r="11"/g)].map((m) => [Number(m[1]), Number(m[2])] as const), tip = [s.at / 2 + SETS[s.set]!.shadows, s.at / 2];
      expect(flames).toHaveLength(2);
      flames.forEach(([x, y], i) => {
        expect(y).toBe(BOX.y - 120 - FLAME);
        expect((BOX.x - x) / FLAME, name(s)).toBeCloseTo(tip[i]! / 12, 2);
      });
    }
  });
  it('a dragged pair is read back as its step, and stops at the ends', () => {
    for (const s of every) expect(placeAt(handleAt(s)[0], s.set)).toBe(s.at);
    for (const set of sets) expect([placeAt(-900, set), placeAt(9000, set)]).toEqual([SHORT.min, SHORT.max]);
  });
  it('is said without small fractions to a screen reader', () => {
    for (const s of every) expect(spoken(s) + spokenShadows(s)).not.toMatch(/[⁄<>]|NaN|undefined|null/);
    expect(spokenShadows({ set: 0, at: 7 })).toBe('3 1/2 and 22 1/2 fingers');
    expect(spokenShadows({ set: 0, at: 1 })).toBe('1/2 and 19 1/2 fingers');
    expect(goal(opening(1))).toContain('differ by 7 fingers');
  });
});

describe('the drawings', () => {
  it('stay inside with real numbers, at every setting', () => {
    for (const s of every) {
      expect(outside(corners(scene(s)), { x: 0, y: 0, w: BOX.w, h: BOX.h }), name(s)).toEqual([]);
      expect(scene(s) + said(s)).not.toMatch(/NaN|undefined|Infinity|null/);
      const now = GAUGE.x + (GAUGE.below + gap(s) - SETS[s.set]!.slants) * GAUGE.unit;
      expect(now, name(s)).toBeGreaterThan(GAUGE.x);
      expect(now, name(s)).toBeLessThan(GAUGE.x + (GAUGE.below + GAUGE.above) * GAUGE.unit);
    }
  });
  it('the gold part of the long line is the difference, to scale', () => {
    for (const s of every) {
      const [, x1, y1, x2, y2] = /<line x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)" stroke="#ffd95e" stroke-width="6"/.exec(scene(s))!.map(Number) as [number, number, number, number, number];
      expect(Math.hypot(x2 - x1, y2 - y1) / BOX.unit, name(s)).toBeCloseTo(gap(s), 1);
    }
  });
  it('the method stays inside', () => {
    for (const set of sets) for (const i of range(0, STEPS - 1)) {
      const m = method(set, i);
      expect(outside(corners(m.art), { x: 0, y: 0, w: FIGURE.w, h: FIGURE.h }), `set ${set}, step ${i + 1}`).toEqual([]);
      // Room for the letters that hang below the line.
      expect(Math.max(...[...m.art.matchAll(/<text x="[^"]*" y="([^"]*)"/g)].map((x) => Number(x[1])))).toBeLessThanOrEqual(FIGURE.h - 6);
      expect(m.art + m.caption).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('the grey parts of the two cut squares are equal, and what is left makes three tiles', () => {
    for (const set of sets) {
      const { shadows: D, slants: H } = SETS[set]!, rects = [...method(set, 1).art.matchAll(/<rect x="([^"]*)" y="([^"]*)" width="([^"]*)" height="([^"]*)" fill="([^"]*)"/g)].map((m) => ({ area: Number(m[3]) * Number(m[4]), grey: m[5] === '#ececf0', x: Number(m[1]) }));
      const grey = rects.filter((q) => q.grey), unit = (330 / (3 * (D + H))) ** 2;
      expect(grey).toHaveLength(4);
      for (const q of grey) expect(q.area / unit).toBeCloseTo(2 * D * H, -1);
      // The words below them don't touch the squares.
      expect(Math.max(...[...method(set, 1).art.matchAll(/<rect x="[^"]*" y="([^"]*)" width="[^"]*" height="([^"]*)"/g)].map((m) => Number(m[1]) + Number(m[2])))).toBeLessThan(221 - 14);
      // The first seven belong to the line, the others to its shadow.
      const total = (part: typeof rects) => part.filter((q) => !q.grey).reduce((a, q) => a + q.area, 0) / unit;
      expect((total(rects.slice(0, 7)) - total(rects.slice(7))) / (3 * (D * D - H * H))).toBeCloseTo(1, 1);
    }
  });
  it('the tiles in the method are one short of a square, and those of the answer make 576', () => {
    for (const set of sets) {
      const r = twoShadows({ stick: 12, ...SETS[set]! })!, between = toNumber(r.between), root = toNumber(r.found!.root);
      const count = (i: number) => method(set, i).art.split(`>${between}<`).length - 1;
      expect(count(2)).toBe(0 + 3 + 8);
      expect(count(3)).toBe(root ** 2 - 1);
      expect(count(3) * between).toBe(576);
    }
  });
});

const stands: Stand[] = sets.flatMap((set) => range(NUMBER[set]!.min, NUMBER[set]!.max).map((at) => ({ set, at, guess: 0, slid: true })));
describe('the stick of its own', () => {
  const called = (s: Stand) => `set ${s.set}, ${numberOf(s)}`, told = (s: Stand) => words(standVerdict(s).words);
  /** The true lengths, worked out here from the number. */
  const true4 = (s: Stand) => { const { shadows: D, slants: H } = SETS[s.set]!, n = s.at / 10; return { long: (n * H + D) / 2, short: (n * H - D) / 2, a: (n * D + H) / 2, b: (n * D - H) / 2 }; };
  it('is 12 in one place only, where the rule has its root: 2, and 3 for the second pair', () => {
    const right = stands.filter((s) => standVerdict(s).right);
    expect(right.map(numberOf)).toEqual(['2', '3']);
    expect(right.map(stickOf)).toEqual(['12', '12']);
    expect(standVerdict(standing(0))).toMatchObject({ right: false, state: 'idle' });
    expect(standVerdict(right[0]!)).toMatchObject({ right: true, state: 'right' });
    expect(told(right[0]!)).toBe('✓ Right: only 2 gives a stick of 12. So the shadows together are 2 × 13 = 26. They differ by 19, so they are 3 1/2 and 22 1/2.');
    expect(told(right[1]!)).toContain('3 × 7 = 21. They differ by 11, so they are 5 and 16.');
  });
  it('starts too short and not beside the answer, with every shadow above nothing', () => {
    for (const set of sets) {
      expect(against12(standing(set))).toBe(-1);
      expect(stands.find((s) => s.set === set && against12(s) === 0)!.at - NUMBER[set]!.start).toBeGreaterThan(3);
    }
    for (const s of stands) expect(true4(s).short, called(s)).toBeGreaterThan(0);
  });
  it('shows the true stick, about, and says which way to slide', () => {
    for (const s of stands) {
      const { long, short, a, b } = true4(s), stick = Math.sqrt(a * a - long * long);
      expect(Math.sqrt(b * b - short * short)).toBeCloseTo(stick, 6);
      expect(stand(s)).toContain(`stick ${stickOf(s)}<`);
      if (against12(s) === 0) continue;
      expect(stickOf(s), called(s)).toBe(`about ${stick.toFixed(1)}`);
      expect(Math.abs(stick - 12), called(s)).toBeGreaterThan(0.4);
      expect(told(s).includes('too short. Slide right'), called(s)).toBe(stick < 12);
      expect(told(s).includes('too tall. Slide left'), called(s)).toBe(stick > 12);
    }
  });
  it('the gold and the purple bar keep their length, to scale, at every number', () => {
    for (const s of stands) {
      const long = [...stand(s).matchAll(/<line x1="([^"]*)" y1="([^"]*)" x2="([^"]*)" y2="([^"]*)" stroke="[^"]*" stroke-width="7"/g)].map((m) => m.slice(1).map(Number) as [number, number, number, number]).map(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1) / STAND.units[s.set]!);
      expect(long).toHaveLength(2);
      expect(long[0]!, called(s)).toBeCloseTo(SETS[s.set]!.slants, 1);
      expect(long[1]!, called(s)).toBeCloseTo(SETS[s.set]!.shadows, 1);
    }
  });
  it('is drawn inside with real numbers, and said in words', () => {
    for (const s of stands) {
      expect(outside(corners(stand(s)), { x: 0, y: 0, w: STAND.w, h: STAND.h }), called(s)).toEqual([]);
      expect(stand(s) + told(s) + spokenStand(s) + standGoal(s) + ask(s) + manyOf(s)).not.toMatch(/NaN|undefined|Infinity|null/);
      expect(spokenStand(s)).not.toMatch(/[⁄<>]/);
      expect(spokenStand(s)).toContain(`they differ by ${SETS[s.set]!.shadows}. Both slanting lines together are as many ${SETS[s.set]!.shadows}s`);
    }
  });
  it('any one guess gets the reason, and before it nothing is given away', () => {
    for (const set of sets) {
      expect(told(standing(set))).toContain('One try, right or wrong');
      GUESSES.forEach((_, i) => {
        const v = standVerdict(standing(set, i));
        expect(v.right).toBe(i === 0);
        expect(v.words).toContain(`For every ${SETS[set]!.slants} that the shadows gain, the lines gain ${SETS[set]!.shadows}`);
      });
    }
  });
});

describe('the method in words', () => {
  const steps = (set: number) => range(0, STEPS - 1).map((i) => words(method(set, i).caption));
  it('entry 239: 576, 192, 3, 4, 2, 26, then 26 less 19 and 26 with 19', () => {
    const m = steps(0);
    expect(m[0]).toContain('19 × both shadows = 13 × both lines');
    for (const x of ['some 19s and 13.', 'as many 13s and 19.', 'cancel']) expect(m[1]).toContain(x);
    for (const x of ['Each 19² − 13² is a tile of 192', '13² − 19², so they take one tile back']) expect(m[2]).toContain(x);
    for (const x of ['24² = 576', '576 ÷ 192 = 3', 'missing one: 4', '√4 = 2']) expect(m[3]).toContain(x);
    for (const x of ['2 × 13 = 26', '(26 − 19) ÷ 2 = 3 1/2', '(26 + 19) ÷ 2 = 22 1/2', '12 1/2 and 25 1/2']) expect(m[4]).toContain(x);
  });
  it('the pair in note 4 to 238: 72, 8, 9, 3, 21, then 5 and 16', () => {
    const m = steps(1);
    expect(m[2]).toContain('Each 11² − 7² is a tile of 72');
    for (const x of ['576 ÷ 72 = 8', 'missing one: 9', '√9 = 3']) expect(m[3]).toContain(x);
    for (const x of ['3 × 7 = 21', '(21 − 11) ÷ 2 = 5', '(21 + 11) ÷ 2 = 16', '13 and 20']) expect(m[4]).toContain(x);
  });
  it('is short, and gives no answer before the last step', () => {
    for (const set of sets) {
      for (const x of steps(set)) expect(x.match(/[\p{L}\d]+/gu)!.length).toBeLessThanOrEqual(50);
      for (const i of range(0, 2)) expect(steps(set)[i]).not.toMatch(/26|22|3 1\/2|21/);
    }
  });
});
