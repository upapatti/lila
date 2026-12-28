import { describe, expect, it } from 'vitest';
import { corners, outside, words } from './drawn.ts';
import { type Now, SIZE, ask, between, choices, drawing, isRight, landed, lengths, method, notes, opening, pairAt, pairNow, question, sceneSpoken, spoken, verdict } from './endless-answers.ts';
import { sides } from '../maths/endless-answers.ts';

const first = question(0), second = question(1), all = choices.map((_, i) => question(i));
const step = (k: number): Now => ({ stage: 'step', pick: -1, k });
const guess = (pick: number): Now => ({ stage: 'ask', pick, k: 0 });
const said = (q: typeof first, now: Now) => words(verdict(q, now).words);
/** Every state a person can reach. */
const every = (q: typeof first): Now[] => [
  opening(q), guess(-1), ...q.options.map((_, i): Now => (isRight(q, i) ? { stage: 'step', pick: i, k: landed(q, i) } : guess(i))),
  ...Array.from({ length: q.most + 1 }, (_, k) => step(k)),
];

describe('the first move and the question (263)', () => {
  it('opens on a true pair, five times the answer for 1', () => {
    expect(pairNow(first, opening(first))).toEqual({ multiplier: 35, quotient: 40 });
    expect(said(first, opening(first))).toBe('35 and 40 are 5 times the pair in 17 × 7 + 1 = 15 × 8.');
    expect(ask(first, opening(first))).toBe('The two bars are equally long. Take 15 off the 35 and see what happens.');
  });
  it('says how far off each answer is, and only 17 is right', () => {
    expect(first.options.map((o) => o.name)).toEqual(['5', '15', '17', '20']);
    expect(first.options.map((_, i) => isRight(first, i))).toEqual([false, false, true, false]);
    expect(said(first, guess(0))).toContain('5 lots of 15 are 75, but the top bar lost 255. The bottom bar is still 180 too long.');
    expect(said(first, guess(1))).toContain('still 30 too long');
    expect(said(first, guess(3))).toContain('45 too short');
    expect(landed(first, 2)).toBe(1);
    expect(verdict(first, opening(first))).toMatchObject({ right: false, state: 'idle' });
    expect(sceneSpoken(first, opening(first))).toContain('Both bars are level');
    expect(said(first, { stage: 'step', pick: 2, k: 1 })).toBe('✓ Level again! The top bar lost 15 lots of 17. The bottom bar lost 17 lots of 15. Both are 255. So 20 and 23 work too: 17 × 20 + 5 = 15 × 23.');
  });
  it('does not give the answer away before the guess', () => {
    for (const now of [opening(first), guess(-1)]) expect(`${ask(first, now)} ${said(first, now)} ${notes(first, now).bottom} ${words(drawing(first, now))}`).not.toMatch(/17 lots|\b23\b/);
  });
});

describe('the number of steps (259)', () => {
  it('takes seven from both, not nine', () => {
    expect(second.options.map((o) => o.name)).toEqual(['7 each', '7 and 9', '9 each']);
    expect(second.options.map((_, i) => isRight(second, i))).toEqual([true, false, false]);
    expect(landed(second, 0)).toBe(0);
    expect(ask(second, opening(second))).toContain('room for seven 3s, but for nine 5s');
    expect(said(second, guess(1))).toBe('That leaves 2 and 1. But 5 × 2 + 23 = 33, and 3 × 1 = 3. The bottom bar took more steps, so it is 30 too short.');
    expect(said(second, guess(2))).toBe('Level, but nine 3s are 27, and the 23 hasn’t got that many. It would end below zero, at −4.');
    expect(said(second, { stage: 'step', pick: 0, k: 0 })).toBe('✓ Right: 2 and 11. 5 × 2 + 23 = 3 × 11, both 33. The 46 had room for 2 more steps, but the 23 did not. Both must take the same number.');
    expect(notes(second, step(0))).toEqual({ top: 'no room for another 3', bottom: 'room for 2 more 5s' });
  });
});

describe('both together (262)', () => {
  it('goes from the smallest pair up, and every pair is true', () => {
    expect(Array.from({ length: 5 }, (_, k) => spoken(pairAt(first, k)))).toEqual(['5 and 6', '20 and 23', '35 and 40', '50 and 57', '65 and 74']);
    for (const q of all) for (let k = 0; k <= q.most; k++) {
      const t = sides(q.sum, pairAt(q, k)), v = verdict(q, step(k));
      expect(t.left).toBe(t.right);
      expect(v.right).toBe(k === 0);
      expect(words(v.words)).toContain(`both ${t.left}.`);
    }
    expect(said(first, step(0))).toBe('✓ 5 and 6 are the smallest pair. 17 × 5 + 5 = 15 × 6, both 90. There is no room for another 15 or 17. Next, try 5 and 3 in Change the puzzle.');
    expect(said(first, step(first.most))).toContain('The next pairs are 110 and 125, then 125 and 142');
  });
});

describe('the drawing', () => {
  const sound = (art: string) => { expect(art).not.toMatch(/NaN|Infinity|undefined/); expect(outside(corners(art), SIZE)).toEqual([]); };
  it('stays inside the box in every state, and on the way between any two', () => {
    for (const q of all) for (const a of every(q)) {
      sound(drawing(q, a));
      for (const b of every(q)) for (const part of [0, 0.3, 0.9]) sound(drawing(q, a, between(lengths(q, b), lengths(q, a), part)));
    }
  });
  it('makes a miss plain to see', () => {
    for (const q of all) q.options.forEach((_, i) => {
      const l = lengths(q, guess(i));
      if (l.top !== l.bottom) expect((332 * Math.abs(l.top - l.bottom)) / l.full).toBeGreaterThan(10);
    });
  });
});

it('explains the method in four short steps', () => {
  for (const q of all) {
    const steps = method(q);
    expect(steps).toHaveLength(4);
    for (const s of steps) {
      expect(s.art + s.caption).not.toMatch(/NaN|Infinity|undefined/);
      expect(outside(corners(s.art), SIZE)).toEqual([]);
      expect(words(s.caption).split(' ').filter((w) => /[\w]/.test(w)).length).toBeLessThanOrEqual(45);
    }
  }
  const [a, b] = all.map((q) => method(q).map((s) => words(s.caption)));
  expect(a![2]).toContain('Both have room for two steps. That leaves 5 and 6.');
  expect(b![2]).toContain('The multiplier has room for only seven, so take seven. That leaves 2 and 11.');
  expect(a![3]).toContain('20 and 23, then 35 and 40, then 50 and 57');
  expect(method(first)[2]!.art.match(/<circle/g)).toHaveLength(255);
});
