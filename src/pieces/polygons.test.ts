import { describe, expect, it } from 'vitest';
import { corners, outside, words } from './drawn.ts';
import { C, FIRST, HIGH, LOW, R, ROOM, SIZE, START, STEP, STEPS, TIMES, drawing, goal, guess, lengthAt, method, name, sceneSpoken, shapes } from './polygons.ts';

const lengths = Array.from({ length: (HIGH - LOW) / STEP + 1 }, (_, i) => LOW + i * STEP);
const all = shapes.flatMap((n) => lengths.map((l) => [n, l] as const));
const said = (n: number, i: number) => words(method(n, i).caption);

describe('the guess', () => {
  it('opens on six sticks of the wrong length in the circle of entry 212', () => {
    expect(goal(FIRST)).toContain('The circle is 2000 across. Lay six equal sticks round inside it to make a hexagon');
    expect(guess(FIRST, START).words).toBe('Too short. Six sticks of 800 stop short of the start by about 1345, measured along the rim.');
  });
  it('has one right length for each shape, and never starts on it', () => {
    expect(shapes.map((n) => lengths.filter((l) => guess(n, l).right))).toEqual([[1730], [1410], [1180], [1000], [870], [770], [680]]);
    for (const n of shapes) expect(guess(n, START).right).toBe(false);
  });
  it('closes exactly only for the hexagon', () => {
    expect(guess(FIRST, START, true)).toMatchObject({ right: false, state: 'idle' });
    for (const [n, l] of all) expect(guess(n, l).words.includes('close exactly'), `${n}, ${l}`).toBe(n === 6 && l === 1000);
    expect(guess(7, 870)).toMatchObject({ right: true, state: 'right' });
    expect(words(guess(7, 870).words)).toBe('✓ Yes, to the nearest ten it is 870. Seven sticks of 870 still pass the start by about 17, measured along the rim. Bhāskara gives a finer number. Does his close?');
    expect(sceneSpoken(6, 1000)).toContain('close around the circle');
  });
  it('counts the turns when the sticks are far too long', () => {
    expect(guess(6, 1800).words).toContain('more than twice round');
    expect(guess(9, 1800).words).toContain('more than three times round');
  });
  it('gives no answer away', () => {
    for (const [n, l] of all) if (!guess(n, l).right) expect(guess(n, l).words + goal(n)).not.toMatch(/nearest|half|exact/);
  });
});

describe('the drawing', () => {
  it('stays inside, with real numbers, for every shape and length', () => {
    for (const [n, l] of all) {
      const d = drawing(n, l);
      expect(outside([...corners(d.art), d.handle], SIZE), `${n}, ${l}`).toEqual([]);
      expect(d.art + guess(n, l).words).not.toMatch(/NaN|undefined|Infinity|null/);
      expect(d.art.includes('data-gap')).toBe(!(n === 6 && l === 1000) && !/round/.test(guess(n, l).words));
    }
  });
  it('shows the same distance as the words, and leaves a visible gap one step from the right length', () => {
    for (const [n, l] of all) {
      const far = /about (\d+)/.exec(guess(n, l).words)?.[1];
      if (far) expect(drawing(n, l).art).toContain(`about ${far}<`);
      if (!guess(n, l).right && !/round/.test(guess(n, l).words)) expect(Number(far) * (R / 1000), `${n}, ${l}`).toBeGreaterThan(2);
    }
  });
  it('reads a dragged stick back, and stops at the ends', () => {
    for (const l of lengths) expect(lengthAt(...drawing(6, l).handle)).toBe(l);
    expect([lengthAt(C[0] + 5, C[1] - R), lengthAt(C[0] - 5, C[1] - R), lengthAt(C[0] - 5, C[1] + R), lengthAt(C[0] + 1, C[1] + R)]).toEqual([LOW, LOW, HIGH, HIGH]);
  });
});

describe('the method', () => {
  it('stays inside its drawing, with real numbers', () => {
    for (const n of shapes) for (let i = 0; i < STEPS; i++) {
      const m = method(n, i);
      expect(outside(corners(m.art), ROOM), `${name(n)}, step ${i}`).toEqual([]);
      expect(m.art + m.caption).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('entries 209 to 212: the numbers of the rule and the answers', () => {
    const answers = ['1732 1/20', '1414 13/60', '1175 17/30', '1000', '867 7/12', '765 11/30', '683 17/20'];
    shapes.forEach((n, i) => expect(said(n, 0)).toContain(`= ${answers[i]}.`));
    expect(said(7, 0)).toContain('2000 × 52055 ÷ 120000 = 867 7/12');
  });
  it('shows a gap only for seven and nine, and says how large', () => {
    expect(shapes.filter((n) => method(n, 1).art.includes('data-gap'))).toEqual([7, 9]);
    expect(said(7, 1)).toContain('stop short of the start by about 1.4. If the circle were 2 metres across, that would be 1.4 millimetres. The true number is about 52066.05, so 52055 is about 11 too small.');
    expect(said(9, 1)).toContain('about 1.8. If the circle were 2 metres across, that would be 1.8 millimetres. The true number is about 41042.42, so 41031 is about 11 too small.');
    expect(said(4, 1)).toContain('pass the start by about 0.02');
    expect(said(5, 1)).toContain('stop short of the start by about 0.02');
    expect(said(6, 1)).toContain('1000 is the exact side');
  });
  it('draws the gap in the window at the magnification it names', () => {
    const [, a, b] = /<line x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"[^>]*data-gap/.exec(method(7, 1).art)!;
    const small = Number(/r="(\d+)"/.exec(method(7, 1).art)![1]);
    expect((Number(b) - Number(a)) / (1.4312 * (small / 1000))).toBeCloseTo(TIMES, 0);
  });
  it('gives the reasons with their near values', () => {
    const near = [[3, '1732.05'], [4, '1414.21'], [5, '1175.57'], [7, '867.77'], [8, '765.37'], [9, '684.04']] as const;
    for (const [n, side] of near) expect(said(n, 2)).toContain(`about ${side}.`);
    for (const n of shapes) expect(said(n, 2).includes('This is Gaṇeśa’s reason'), name(n)).toBe([3, 4, 8].includes(n));
    expect(said(6, 2)).toContain('1000, exactly');
  });
});
