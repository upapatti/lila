import { describe, expect, it } from 'vitest';
import { daily, fewest, progression } from '../maths/doubling.ts';
import { corners, outside, words } from './drawn.ts';
import { DAYS, GUESS, ROOM, SIZE, type Choice, type Press, choices, climbGoal, climbWords, climbed, climbing, gifts, guessGoal, guessStart, guessWords, guessing, judge, method, moneyWords, now, passed, press, presses, thirty } from './doubling.ts';

const [book, triple, own] = choices as [Choice, Choice, Choice];
const guesses = Array.from({ length: GUESS.max - GUESS.min + 1 }, (_, i) => GUESS.min + i);
const every: Choice[] = [book, triple, ...Array.from({ length: DAYS[1] - DAYS[0] + 1 }, (_, i) => ({ ...own, days: DAYS[0] + i }))];
const good = (s: string) => expect(s).not.toMatch(/NaN|undefined|Infinity|null/);
/** Presses from a string of s and m. */
const go = (c: Choice, keys: string) => [...keys].reduce<Press[]>((t, k) => press(t, k === 's' ? 'square' : 'multiply', c.days)!, []);
/** Bhaskara's own way up, without the first note. */
const best = (c: Choice) => progression(c.first, c.by, c.days)!.power.notes.slice(0, -1).reverse().map((n) => n.note[0]).join('');

describe('the guess', () => {
  it('has one right place, not the first one', () => {
    expect(guesses.filter((g) => judge(g).right)).toEqual([9]);
    expect(GUESS.start).not.toBe(9);
    expect(guesses.map(guessWords)).toEqual(['100', '1 thousand', '10 thousand', '100 thousand', '1 million', '10 million', '100 million', '1 billion', '10 billion', '100 billion', '1 trillion']);
  });
  it('entry 128: the printed total and money, only after the guess', () => {
    expect(moneyWords).toBe('104857 nishkas, 9 drammas, 9 paṇas, 2 kākiṇīs and 6 shells');
    expect(words(judge(4).words)).toBe('Far too low. The total passed your guess on day 13. In all he gives 2147483646 shells. As money that is 104857 nishkas, 9 drammas, 9 paṇas, 2 kākiṇīs and 6 shells.');
    for (const g of guesses) expect(guessing(g) + guessGoal + guessStart).not.toMatch(/21474|104857|nishka/);
    expect(thirty(4, 30)).toContain('104857 nishkas,');
  });
  it('finds the day each guess was passed', () => {
    for (const g of guesses) {
      let day = 0, sum = 0;
      while (sum < 10 ** g) sum += 2 ** ++day;
      expect(passed(g)).toBe(day > 30 ? undefined : day);
    }
  });
  it('draws inside, with real numbers', () => {
    for (const g of guesses) {
      for (const s of [guessing(g), ...Array.from({ length: 30 }, (_, i) => thirty(g, i + 1))]) { expect(outside(corners(s), SIZE), String(g)).toEqual([]); good(s); }
      good(judge(g).words);
    }
  });
});

describe('the climb', () => {
  it('reaches 30 in 7 presses, and 7 days in 4, by the notes read backwards', () => {
    expect([best(book), best(triple)]).toEqual(['smsmsms', 'smsm']);
    expect(climbed(book, go(book, best(book)))).toMatchObject({ right: true, done: true });
    expect(words(climbed(book, go(book, best(book))).words)).toContain('30 twos multiplied together make 1073741824. That is the gift of day 30');
    expect(words(climbed(book, go(book, best(book))).words)).toContain('the total: 2147483646');
    expect(words(climbed(triple, go(triple, best(triple))).words)).toContain('the gift of day 8. Take off the first gift, halve the rest, and you have the total: 2186');
    expect(words(climbed(triple, go(triple, best(triple))).words)).toContain('7 threes multiplied together make 2187');
  });
  it('is right by the fewest presses only', () => {
    for (const c of every) {
      const slow = go(c, 'm'.repeat(c.days - 1)), fast = go(c, best(c));
      expect(climbed(c, fast)).toMatchObject({ right: true });
      expect(fast).toHaveLength(fewest(c.days));
      expect(climbed(c, slow)).toMatchObject({ right: false, done: true });
      for (let i = 0; i < slow.length; i++) expect(climbed(c, slow.slice(0, i))).toMatchObject({ right: false, done: false });
    }
  });
  it('what it says about the gifts at the end is true for every number of days', () => {
    for (const c of every) {
      const s = progression(c.first, c.by, c.days)!, all = daily(c.first, c.by, c.days + 1), last = all[c.days - 1]!, next = all[c.days]!;
      expect(s.next).toEqual(next.gift);
      expect((next.gift.n - 2n) / BigInt(c.by - 1)).toBe(last.total.n);
      if (c.by === 2) expect(s.power.value).toEqual(last.gift);
    }
  });
  it('says what each press did', () => {
    expect(words(climbed(book, go(book, 'sm')).words)).toBe('4 × 2 = 8. One more two makes three twos.');
    expect(words(climbed(book, go(book, 'sms')).words)).toBe('8 × 8 = 64. Three twos times three twos makes six twos.');
    expect(words(climbed(book, go(book, 'ssss')).words)).toContain('Squaring again would go past 30.');
    expect(press(go(book, 'ssss'), 'square', 30)).toBeNull();
    expect(now([])).toBe(1);
    expect(presses(go(book, 's'))).toBe('Presses: 1');
    expect(climbWords(triple, go(triple, 's'))).toBe('The number is 9, which is 2 of the 7 threes.');
  });
  it('doesn’t give the method or the total away', () => {
    for (const c of every) for (const keys of ['', 's', 'm', 'sm']) expect(climbGoal(c) + climbed(c, go(c, keys)).words).not.toMatch(/halve|odd|21474|2186/);
  });
  it('draws inside, with real numbers', () => {
    for (const c of every) for (const keys of ['m'.repeat(c.days - 1), best(c)]) for (let i = 0; i <= keys.length; i++) {
      const t = go(c, keys.slice(0, i)), s = climbing(c, t);
      expect(outside(corners(s), SIZE)).toEqual([]);
      good(s + climbed(c, t).words);
      expect(s.match(/<circle/g)).toHaveLength(c.days);
    }
  });
});

describe('the method', () => {
  it('entry 128: notes, climb and sum', () => {
    const m = method(book).map((s) => words(s.caption));
    expect(m[0]).toBe('Start with the 30 days. 30 is even: 30 twos are 15 twos times 15 twos. So halve it, and note square.');
    expect(m[1]).toContain('leaves 14');
    expect(m).toHaveLength(8);
    expect(m[3]).toContain('sets down a single 2. The next says square: 2 × 2 = 4, which is two twos. The next says multiply: 4 × 2 = 8, which is three twos.');
    expect(m[6]).toContain('(32 − 2) ÷ 1 = 30, which is 2 + 4 + 8 + 16');
    expect(m[7]).toContain('1073741824 − 1 = 1073741823');
    expect(m[7]).toContain('The total is 2147483646 shells');
    for (const n of ['1073741824', '32768', '16384', '128', '64']) expect(method(book)[4]!.art).toContain(`>${n}<`);
  });
  it('entry 129: 2186', () => {
    const m = method(triple).map((s) => words(s.caption));
    expect(m[6]).toContain('(54 − 2) ÷ 2 = 26, which is 2 + 6 + 18');
    expect(m[7]).toContain('2187 − 1 = 2186. Divide by 3 − 1, which gives 1093');
    expect(m[7]).toContain('The total is 2186 shells');
  });
  it('draws inside, with real numbers, for every number of days', () => {
    for (const c of every) for (const s of method(c)) { expect(outside(corners(s.art), ROOM), `${c.days}`).toEqual([]); good(s.art + s.caption); }
  });
  it('the pieces in the last bar touch and reach the next gift', () => {
    for (const c of [book, triple]) {
      const bars = [...gifts(c, true).matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="26"/g)].map((r) => r.slice(1).map(Number) as [number, number, number]);
      const low = Math.max(...bars.map((b) => b[1])), last = bars.filter((b) => b[1] === low);
      let x = 62;
      for (const b of last) { expect(b[0]).toBeCloseTo(x, 6); x += b[2]; }
      expect(x).toBeCloseTo(388, 6);
    }
  });
});
