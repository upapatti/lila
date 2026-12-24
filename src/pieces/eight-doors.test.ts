import { describe, expect, it } from 'vitest';
import { corners, outside, words } from './drawn.ts';
import { DOORS, HIGHEST, NOT_WHOLE, PROMPT, type Palace, ROOM, SIZE, START, allShut, answer, choice, door, goal, guess, method, palace, place, questions, status, steps, tap } from './eight-doors.ts';

const after = (q: (typeof questions)[number], ...taps: number[]) => taps.reduce<Palace>((p, d) => tap(q, p, d), allShut);
const said = (q: (typeof questions)[number], ...taps: number[]) => words(status(q, after(q, ...taps)));

describe('the doors', () => {
  it('counts the same doors once, whatever the order', () => {
    expect(after(2, 0, 2).found.size).toBe(1);
    const again = after(2, 0, 2, 0, 2, 2, 0);
    expect([again.open, again.found.size]).toEqual([[2, 0], 1]);
    expect(said(2, 0, 2)).toBe('N and E are open: the first way you have found.');
    expect(said(2, 0, 2, 0, 0)).toBe('N and E are open. You had those two before, so it isn’t a new way. The order you open them in makes no difference.');
  });
  it('shuts the door that has been open longest when one too many is opened', () => {
    const p = after(2, 4, 0, 2);
    expect([p.open, p.shut, p.found.size]).toEqual([[0, 2], 4, 2]);
    expect(said(2, 4, 0, 2)).toBe('Only two may be open, so S has shut. N and E are open: a new way. You have found 2.');
  });
  it('says one and more than one rightly', () => {
    expect(said(2)).toMatch(/^All eight doors are shut\. Tap/);
    expect(said(3, 1)).toBe('NE is open. Open two more.');
    expect(said(3, 1, 0)).toBe('N and NE are open. Open one more.');
    expect(said('any', 3)).toBe('SE is open: the first way you have found.');
    expect(said('any', 3, 2, 2)).toBe('SE is open. You had that one before, so it isn’t a new way.');
    expect(said('any', 0, 1, 2, 3, 4, 5, 6, 7)).toMatch(/^All eight doors are open/);
    expect(said('any', 0, 0)).toMatch(/doesn’t count/);
  });
  it('finds every way in the end, and no more than the answer', () => {
    for (const q of questions) {
      let p = allShut;
      for (let i = 0; i < 60000 && BigInt(p.found.size) < answer(q); i++) p = tap(q, p, Math.floor(Math.random() * DOORS));
      expect(BigInt(p.found.size)).toBe(answer(q));
      expect(status(q, p)).toContain('there are no more');
    }
  });
});

describe('the guess', () => {
  it('knows the numbers printed in entry 114', () => expect(questions.map((q) => Number(answer(q)))).toEqual([28, 56, 255]));
  it('calls only the answer right, and never tells it before', () => {
    for (const q of questions) for (let n = 1; n <= HIGHEST; n++) {
      const g = guess(q, n), right = BigInt(n) === answer(q);
      expect(g.right).toBe(right);
      if (!right && new RegExp(`\\b${answer(q)}\\b`).test(words(g.words))) throw new Error(`${q}, ${n}: ${g.words}`);
      if (!right) expect(g.words).toMatch(BigInt(n) < answer(q) ? /too few/ : /[Tt]oo many/);
    }
    for (const q of questions) {
      expect(guess(q, START).right).toBe(false);
      for (const w of [goal(q), choice(q), PROMPT.words, NOT_WHOLE.words]) expect(w).not.toMatch(new RegExp(`\\b${answer(q)}\\b`));
    }
  });
  it('explains the likely slips', () => {
    expect(words(guess(2, 56).words)).toContain('8 × 7');
    expect(words(guess(3, 336).words)).toContain('8 × 7 × 6');
    expect(words(guess(3, 512).words)).toContain('8 × 8 × 8');
    expect(guess('any', 256).words).toContain('every door shut');
    expect(words(guess(3, 56).words)).toContain('8 × 7 × 6 = 336 counts each set of three doors 6 times');
    expect(words(guess(3, 2).words)).toBe('2 is too few. The first door can be any of 8, the second any of 7, the third any of 6. But 8 × 7 × 6 counts the same three doors more than once.');
  });
});

describe('the drawings', () => {
  it('stay inside, with real numbers', () => {
    for (const p of [allShut, after(2, 0), after(3, 0, 1, 2), after('any', 0, 1, 2, 3, 4, 5, 6, 7)]) expect(outside(corners(palace(p)), SIZE)).toEqual([]);
    expect(outside(door.map((_, d) => place(d)), { x: 24, y: 24, w: 352, h: 252 })).toEqual([]);
    for (const q of questions) for (let i = 0; i < steps(q); i++) {
      const c = corners(method(q, i).art);
      expect(c.length).toBeGreaterThan(20);
      expect(outside(c, ROOM), `${q}, step ${i}`).toEqual([]);
    }
  });
  it('opens as many small doors as the caption counts', () => {
    const { art, caption } = method(3, 2);
    expect(art.match(/ last</g)).toHaveLength(3);
    expect(words(caption)).toContain('28 × 6 = 168. But this counts N, SE and SW three times');
    expect(words(caption)).toContain('168 ÷ 3 = 56');
    expect(art.match(/#e07b39/g)).toHaveLength(6 + 3);
    expect(method('any', 2).art.match(/<rect/g)).toHaveLength(256);
  });
  it('ends every walk on the answer', () => {
    for (const q of questions) expect(words(method(q, steps(q) - 1).caption)).toMatch(new RegExp(`\\b${answer(q)}\\b`));
  });
});
