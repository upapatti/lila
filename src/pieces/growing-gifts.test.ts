import { describe, expect, it } from 'vitest';
import { frac } from '../maths/fraction.ts';
import { corners, outside, words } from './drawn.ts';
import { BACK, LIMITS, type Numbers, SIZE, backDrawing, backSteps, choices, drawing, goal, guessWords, judge, last, lineWords, opening, questions, settingAt, steps, told, waiting } from './growing-gifts.ts';

const broken = /NaN|undefined|Infinity|null/;
const singular = /(^|[^\d/⁄] ?)\b1 (more )?(coins|yojanas|days|times)\b|([02-9]|\d\d) (more )?(coin|yojana)\b/;
const small: Numbers = { first: 1, increase: 1, days: 2 };
const edges: Numbers[] = [small, ...LIMITS.first.flatMap((first) => LIMITS.increase.flatMap((increase) => [...LIMITS.days, 3].map((days) => ({ first, increase, days })))), ...choices];
const all = (c: Numbers) => Array.from({ length: last(c.days) + 1 }, (_, i) => i);

describe('levelling the stairs', () => {
  it('entry 120: 39 levels them, and the whole is 585', () => {
    const c = choices[0]!, at = all(c).filter((i) => judge(c, i).right);
    expect(at).toEqual([14]);
    expect(words(lineWords(c, 14))).toBe('39 coins a day');
    expect(words(judge(c, 14).words)).toBe('Level. Day 15 fills the gap of day 1, day 14 that of day 2, and so on. The whole is 15 × 39 = 585 coins.');
    expect(drawing(c, 14).art).toContain('day 8, the middle: 39');
    expect(words(steps(c).join(' '))).toMatch(/5 × \(15 − 1\) \+ 4 = 74.*\(74 \+ 4\) ÷ 2 = 39.*39 × 15 = 585/);
  });
  it('entry 121: no middle day, the line is halfway between days 4 and 5, and the whole is 196', () => {
    const c = choices[1]!;
    expect(all(c).filter((i) => judge(c, i).right)).toEqual([7]);
    expect(words(judge(c, 7).words)).toContain('The whole is 8 × 24 1/2 = 196 coins.');
    expect(drawing(c, 7).art).toContain('no middle day: half of 22 + 27');
    expect(words(steps(c).join(' '))).toMatch(/= 42.*24 1\/2.*\(22 \+ 27\) ÷ 2.*= 196/);
  });
  it('names only the pairs there are', () => {
    const say = (days: number) => words(judge({ first: 5, increase: 2, days }, days - 1).words).split(' The whole')[0];
    expect([2, 3, 4, 5, 6].map(say)).toEqual(['Level. Day 2 fills the gap of day 1.', 'Level. Day 3 fills the gap of day 1.', 'Level. Day 4 fills the gap of day 1, and day 3 that of day 2.',
      'Level. Day 5 fills the gap of day 1, and day 4 that of day 2.', 'Level. Day 6 fills the gap of day 1, day 5 that of day 2, and so on.']);
  });
  it('says how far off a wrong line is', () => {
    expect(words(judge(choices[0]!, 6).words)).toContain('300 coins are still above');
    expect(words(judge(choices[0]!, 22).words)).toContain('room for 300 more');
    expect(words(judge(small, 0).words)).toContain('1 coin is still above');
  });
  it('gives nothing away before the guess', () => {
    for (const c of choices) {
      for (const i of all(c)) expect(waiting(c, i)).not.toMatch(/\d/);
      expect(goal(c)).not.toMatch(/585|39|74|196/);
      expect(judge(c, opening(c.days)).right).toBe(false);
    }
  });
  it('has one right place for every number that can be typed, and never opens there', () => {
    for (let days = LIMITS.days[0]; days <= LIMITS.days[1]; days++) for (const first of [1, 7, 30]) for (const increase of [1, 6, 20]) {
      const c = { first, increase, days };
      expect(all(c).filter((i) => judge(c, i).right)).toEqual([days - 1]);
      expect(opening(days)).toBeLessThan(days - 1);
    }
  });
  it('stays inside the drawing at every setting, before and after the pieces move', () => {
    for (const c of edges) for (const i of all(c)) {
      const d = drawing(c, i);
      expect(d.art).not.toMatch(broken);
      expect(outside([...corners(d.art), d.handle, ...d.moves.map((m) => [m.x, m.y] as const)], SIZE)).toEqual([]);
      expect(settingAt(c, d.handle[1])).toBe(i);
      // The number of the line stands clear of the handle's arrows, which reach 25 up and down, and of the awning.
      const at = Number(/<text x="21.0" y="([\d.]+)"/.exec(d.art)![1]), top = at - 11;
      expect(at < d.handle[1] - 25 || top > d.handle[1] + 25).toBe(true);
      expect(top).toBeGreaterThan(21);
    }
  });
});

describe('the stairs read backwards', () => {
  const right = questions.map((q) => Array.from({ length: q.max - q.min + 1 }, (_, i) => q.min + i).filter((i) => told(q, i).right));
  it('entries 123, 124 and 126: 6, 22/7 and 18', () => {
    expect(right).toEqual([[6], [22], [18]]);
    expect(words(guessWords(questions[1]!, 22))).toBe('3 1/7 yojanas more');
    expect(words(backSteps(questions[0]!).join(' '))).toMatch(/= 15.*= 9.*= 6/);
    expect(words(backSteps(questions[1]!).join(' '))).toMatch(/= 11 3\/7.*= 9 3\/7.*÷ 3 = 3 1\/7/);
    expect(words(backSteps(questions[2]!).join(' '))).toMatch(/= 1440.*= 1444.*38.*= 36.*= 18 days/);
  });
  it('says how far off a guess is, and gives nothing away in the question', () => {
    expect(words(told(questions[0]!, 3).words)).toBe('These stairs hold 84 coins. That is 21 too few.');
    expect(words(told(questions[1]!, 23).words)).toBe('This march covers 83 yojanas. That is 3 too many.');
    expect(questions.map((q) => q.goal).join()).not.toMatch(/\b(6|18|22)\b/);
    for (const q of questions) expect(told(q, q.start).right).toBe(false);
    expect(words(told(questions[0]!, 3, true).words)).toBe('These stairs hold 84 coins. The goal is 105.');
    for (const q of questions) { const g = told(q, q.start, true); expect(g.state).toBe('idle'); expect(words(g.words)).not.toMatch(/\b(too|not|try)\b/i); }
  });
  it('stays inside the drawing at every setting', () => {
    for (const q of questions) for (let i = q.min; i <= q.max; i++) {
      expect(backDrawing(q, i)).not.toMatch(broken);
      expect(outside(corners(backDrawing(q, i)), BACK)).toEqual([]);
      expect(words(told(q, i).words + guessWords(q, i))).not.toMatch(broken);
    }
  });
});

it('writes one coin and many', () => {
  for (const c of edges) for (const i of all(c)) for (const s of [goal(c), judge(c, i).words, lineWords(c, i), waiting(c, i), ...steps(c)]) expect(words(s)).not.toMatch(singular);
  for (const q of questions) for (let i = q.min; i <= q.max; i++) expect(words(`${told(q, i).words} ${guessWords(q, i)}`)).not.toMatch(singular);
  expect(words(lineWords({ first: 1, increase: 1, days: 3 }, 1))).toBe('1 1/2 coins a day');
  expect(frac(22, 7)).toEqual({ n: 22n, d: 7n });
});
