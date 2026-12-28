import { describe, expect, it } from 'vitest';
import { equal, frac, sign, sub, toNumber } from '../maths/fraction.ts';
import { together } from '../maths/cistern.ts';
import { corners, outside, words } from './drawn.ts';
import { BOOK, GUESS, ROOM, SIZE, STEPS, TANK, TIMES, averageAt, drawing, goal, guessAt, heightOf, inDays, inHours, isRight, judge, levelOf, method, opening, plain, said, spokenScene, startFor, timeOf } from './cistern.ts';

const settings = Array.from({ length: GUESS.max - GUESS.min + 1 }, (_, i) => GUESS.min + i);
const position = (n: number, d: number) => settings.find((at) => equal(guessAt(at), frac(n, d)))!;
const every = TIMES.flatMap((a) => TIMES.flatMap((b) => TIMES.flatMap((c) => TIMES.map((d) => [a, b, c, d]))));
const sets = Array.from({ length: 16 }, (_, i) => [1, 2, 4, 8].map((bit) => (i & bit) > 0));
const told = (n: number, d: number, times = BOOK) => words(judge(position(n, d), times).words);

describe('the guess', () => {
  it('entry 95: 1/12 of a day is right, and says why', () => expect(told(1, 12)).toBe('✓ Solved! Just full, after  1/12 of a day. In a whole day the four would fill 1 + 2 + 3 + 6 = 12 cisterns, so one cistern takes 1 ÷ 12 =  1/12 of a day.'));
  it('runs from a short time to a whole day', () => {
    expect([guessAt(GUESS.min), guessAt(GUESS.max)]).toEqual([frac(1, 30), frac(1)]);
    for (const at of settings.slice(1)) expect(sign(sub(guessAt(at), guessAt(at - 1)))).toBe(1);
  });
  it('has exactly one right place for every choice of times, and never starts there', () => {
    for (const times of every) {
      expect(settings.filter((at) => judge(at, times).right)).toHaveLength(1);
      expect(isRight(guessAt(startFor(times)), times)).toBe(false);
    }
  });
  it('answers the average with its own words', () => {
    expect(told(1, 2)).toBe('Too long.  1/2 of a day is the average of the four times, but the fourth fountain alone needs only  1/6 of a day. How many cisterns would each fountain fill in a whole day?');
    for (const times of every) expect(judge(averageAt(times), times)).toMatchObject({ right: false, words: expect.stringContaining('the average of the four times') });
  });
  it('says too long or too short, and the picture agrees', () => {
    expect(told(1, 6)).toContain('Too long. After  1/6 of a day the cistern has run over. The fourth fountain alone needs just that long, and more fountains can only be quicker.');
    expect(told(1, 1)).toBe('Too long. After 1 day the cistern has run over. The fourth fountain alone needs only  1/6 of a day, and more fountains can only be quicker.');
    expect(told(1, 11)).toContain('Too long. After  1/11 of a day the cistern has run over. How many');
    expect(told(1, 13)).toContain('Too short');
    for (const times of every) for (const at of settings) {
      const { right, words: w } = judge(at, times), over = sign(sub(levelOf(at, times), 1));
      expect(right ? 0 : w.startsWith('Too long') ? 1 : -1).toBe(over);
    }
  });
  it('gives nothing away while it is wrong', () => {
    for (const at of settings) if (!isRight(guessAt(at), BOOK)) expect(told(Number(guessAt(at).n), Number(guessAt(at).d))).not.toMatch(/\b12\b/);
    expect(goal + opening + said(BOOK, [true, true, true, true], false)).not.toMatch(/\d/);
  });
});

describe('the fountains', () => {
  it('says what one, two and three do, and keeps all four a secret', () => {
    const say = (open: boolean[], solved = false) => words(said(BOOK, open, solved));
    expect(say([true, false, false, false])).toBe('The first fountain alone fills the cistern in 1 day.');
    expect(say([true, true, false, false])).toBe('The first and second fountains together fill the cistern in  1/3 of a day. That is less than any of them takes alone.');
    expect(say([true, true, true, false])).toContain('The first, second and third fountains together fill the cistern in  1/6 of a day');
    expect(say([true, true, true, true])).toContain('covered');
    expect(say([true, true, true, true], true)).toContain('All four together fill the cistern in  1/12 of a day');
    expect(timeOf(BOOK, [false, false, false, false])).toBeNull();
  });
  it('writes one day without a fraction', () => expect([inDays(1), inDays(frac(2, 3), plain), plain(3)]).toEqual(['1 day', '2/3 of a day', '3']));
});

describe('modern time', () => {
  it('gives hours and minutes, and says about when it is rounded', () => {
    expect([1, frac(1, 12), frac(1, 5), frac(1, 7), frac(1, 24), frac(1, 25), frac(1, 30)].map((t) => inHours(t))).toEqual(['24 hours', '2 hours', '4 hours 48 minutes', 'about 3 hours 26 minutes', '1 hour', 'about 58 minutes', '48 minutes']);
    for (const at of settings) expect(inHours(guessAt(at)).startsWith('about')).toBe(1440 % (31 - at) !== 0);
  });
});

describe('the drawing', () => {
  it('stays inside, with real numbers, at every setting', () => {
    const some = [BOOK, Array(4).fill(TIMES[0]), Array(4).fill(TIMES.at(-1)), Array(4).fill(TIMES[1])];
    expect(drawing({ times: BOOK, open: [true, true, true, true], gone: 1 / 12, guess: frac(1, 12) })).not.toContain('a day<');
    for (const times of every) {
      const art = drawing({ times, open: [true, true, true, true], gone: 1, guess: 1, speeds: true }), q = together(times)!;
      expect(outside(corners(art), SIZE)).toEqual([]);
      for (const n of q.quotients) expect(art).toContain(`>${n.n} a day<`);
      expect(art).toContain(`= ${q.sum.n} cisterns a day`);
    }
    for (const times of some) for (const open of sets) for (const at of settings) for (const gone of [null, 0, toNumber(guessAt(at)), 1]) {
      const art = drawing({ times, open, gone, guess: guessAt(at) });
      expect(outside(corners(art), SIZE)).toEqual([]);
      expect(art).not.toMatch(/NaN|undefined|Infinity|null|="-/);
    }
  });
  it('is full only when it is full', () => {
    expect([heightOf(0), heightOf(1), heightOf(3)]).toEqual([0, TANK.h, TANK.h]);
    expect(heightOf(0.99)).toBeLessThanOrEqual(TANK.h - 6);
    const spills = (at: number) => drawing({ times: BOOK, open: [true, true, true, true], gone: toNumber(guessAt(at)), guess: guessAt(at) }).includes('x="6" y="179"');
    expect([spills(position(1, 12)), spills(position(1, 11)), spills(position(1, 13))]).toEqual([false, true, false]);
  });
});

describe('the method', () => {
  it('stays inside its drawing for every choice of times', () => {
    for (const times of every) for (let i = 0; i < STEPS; i++) {
      const m = method(times, i);
      expect(outside(corners(m.art), ROOM), `${times.map((t) => `${t.n}/${t.d}`)}, step ${i}`).toEqual([]);
      expect(m.art + m.caption).not.toMatch(/NaN|undefined|Infinity|null|="-/);
    }
  });
  it('entry 94, on the numbers of 95: divide, add, divide 1 by the sum', () => {
    const s = [0, 1, 2].map((i) => words(method(BOOK, i).caption));
    expect(s[0]).toContain('1, 2, 3 and 6');
    expect(s[1]).toContain('1 + 2 + 3 + 6 = 12 cisterns');
    expect(s[1]).toContain('Adding the times gives 2 days');
    expect(words(method(Array(4).fill(TIMES.at(-1)), 1).caption)).toContain('gives  2/3 of a day');
    expect(s[2]).toContain('1 ÷ 12 =  1/12 of a day');
    expect(spokenScene(BOOK, [true, false, false, false], 0, frac(1, 12))).not.toMatch(/[⁰-₉¹²³⁄½⅓⅔¼¾]/);
  });
  it('draws as many small cisterns as it says', () => {
    for (const times of every) {
      const q = together(times)!, art = method(times, 1).art;
      expect([...art.matchAll(/<rect /g)]).toHaveLength(toNumber(q.sum));
    }
  });
});
