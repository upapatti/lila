import { describe, expect, it } from 'vitest';
import { kindOf, lines, longs, stanzas } from '../maths/long-and-short.ts';
import { corners, outside, words } from './drawn.ts';
import { HIGHEST, KINDS, type Made, NOT_WHOLE, PROMPT, SIZE, STANZA, START, SYLLABLES, answer, choice, goal, grid, guess, look, method, opening, questions, stanza, status, steps, tally, tap } from './long-and-short.ts';

const after = (...taps: number[]) => taps.reduce<Made>(tap, opening);
/** Every rhythm, changing one syllable at a time. */
const everything = () => { let m = opening; for (let i = 1; i < 2 ** SYLLABLES; i++) m = tap(m, Math.log2(i & -i)); return m; };

describe('the line', () => {
  it('keeps every rhythm once', () => {
    const m = after(0, 0, 0);
    expect([m.now, m.found.length, m.fresh]).toEqual(['llssls', 2, false]);
    expect(everything().found.toSorted()).toEqual(lines(SYLLABLES)!.toSorted());
  });
  it('says what is there', () => {
    const said = (q: (typeof questions)[number], m: Made) => words(status(q, m));
    expect(said('any', opening)).toBe('Two long and four short. That is one rhythm already.');
    expect(said('any', after(1))).toBe('One long and five short. A new rhythm. You have found 2.');
    expect(said('any', after(1, 1))).toBe('Two long and four short. This one is in its column already.');
    expect(said('any', after(1, 4))).toBe('All six are short. A new rhythm. You have found 3.');
    expect(said('any', after(0, 2, 3, 5))).toBe('All six are long. A new rhythm. You have found 5.');
    expect(said('three', opening)).toBe('Two long and four short. Make one more long.');
    expect(said('three', after(0, 2))).toBe('Four long and two short. Make one of the long ones short.');
    expect(said('three', after(0))).toBe('Three long and three short. A new rhythm. You have found 1 with three long.');
    expect(said('any', everything())).toMatch(/found all 64, and there are no more/);
    expect(said('three', { ...everything(), now: 'ssslll' })).toMatch(/found all 20, and/);
  });
});

describe('the guess', () => {
  it('knows the numbers printed in entry 113', () => expect(questions.map((q) => Number(answer(q)))).toEqual([64, 20]));
  it('calls only the answer right, and never tells it before', () => {
    for (const q of questions) {
      const told = new RegExp(`\\b${answer(q)}\\b`);
      for (let n = 1; n <= HIGHEST; n++) {
        const g = guess(q, n), right = BigInt(n) === answer(q);
        if (g.right !== right || (!right && told.test(words(g.words)))) throw new Error(`${q}, ${n}: ${g.words}`);
        if (!right) expect(g.words).toMatch(BigInt(n) < answer(q) ? /too few/i : /too many/i);
      }
      expect(guess(q, START).right).toBe(false);
      for (const w of [goal(q), choice(q), PROMPT.words, NOT_WHOLE.words, status(q, opening), tally(q, opening).replace(/="[^"]*"/g, '')]) expect(w).not.toMatch(told);
    }
  });
  it('explains the likely slips', () => {
    expect(guess('any', 32).words).toContain('a line of 5 syllables');
    expect(guess('any', 128).words).toContain('a line of 7 syllables');
    expect(guess('any', 2).words).toContain('a line of one syllable');
    expect(guess('any', 63).words).toContain('Only one too few');
    expect(guess('any', 36).words).toContain('6 × 6');
    expect(words(guess('three', 120).words)).toContain('6 × 5 × 4');
    expect(guess('three', 15).words).toContain('with two long, and also with four long');
    expect(guess('three', 10).words).toContain('when the first syllable is one of them');
    expect(lines(SYLLABLES)!.filter((l) => longs(l) === 3 && l.startsWith('l'))).toHaveLength(10);
    expect(guess('three', 32).words).toContain('half of all the rhythms');
    expect(words(guess('three', 20).words)).toContain('6 × 5 × 4 = 120 picks the long ones in order. The same three can be picked in 6 orders, so divide: 120 ÷ 6 = 20');
  });
});

describe('the drawings', () => {
  it('stay inside, with real numbers', () => {
    for (const q of questions) {
      for (const m of [opening, after(0), after(0, 2, 4), everything()]) expect(outside(corners(tally(q, m)), SIZE)).toEqual([]);
      for (let i = 0; i < steps(q); i++) {
        const c = corners(method(q, i).art);
        expect(c.length).toBeGreaterThan(8);
        expect(outside(c, SIZE), `${q}, step ${i}`).toEqual([]);
      }
    }
    for (let i = 0; i < KINDS; i++) expect(outside(corners(stanza(i).art), STANZA)).toEqual([]);
  });
  it('draws as many rhythms as the captions count', () => {
    const drawn = (svg: string) => svg.match(/fill="#(2d2216|d9731f)"\/>/g)!.length;
    expect([0, 1, 2, 3].map((i) => drawn(method('any', i).art))).toEqual([2 * 1, 4 * 2, 8 * 3, 64 * 6]);
    // The lines of the example come on top, one for each long syllable that could be the last.
    expect([0, 1, 2].map((i) => drawn(method('three', i).art))).toEqual([6 * 6, (15 + 2) * 6, (20 + 3) * 6]);
    expect(drawn(method('three', 3).art)).toBe(64 * 6);
  });
  it('ends every walk on the answer', () => {
    expect(words(method('any', steps('any') - 1).caption)).toContain('32 for five and 64 for six');
    expect(words(method('three', 2).caption)).toContain('15 × 4 = 60');
    expect(words(method('three', 2).caption)).toContain('60 ÷ 3 = 20');
    expect(words(method('three', 3).caption)).toContain('15, 6, 1.');
    expect(words(method('three', 3).caption)).toContain('1 + 6 + 15 + 20 + 15 + 6 + 1 = 64');
  });
});

describe('the stanza', () => {
  it('lists all 16 stanzas of one syllable a line, each kind in its place', () => {
    const all = grid.flat(), at = (k: string) => grid.flatMap((row, r) => row.flatMap((four, c) => (kindOf(four) === k ? [`${r}${c}`] : [])));
    expect(new Set(all.map((f) => f.join(''))).size).toBe(16);
    expect(all.every((f) => f.length === 4 && f.every((l) => l === 's' || l === 'l'))).toBe(true);
    expect(grid.map((row) => row[0]!.slice(0, 2).join(''))).toEqual(['ss', 'sl', 'ls', 'll']);
    expect(at('alike')).toEqual(['00', '33']);
    expect(at('alternate')).toEqual(['11', '22']);
    expect(at('unlike')).toHaveLength(12);
    // The example on the page: the top right corner has lines 1 and 2 alike, and is unlike.
    expect(grid[0]![3]!.join('')).toBe('ssll');
    const s = stanzas(1)!;
    expect([s.alike, s.alternate, s.unlike, s.pairs, s.all]).toEqual([2n, 2n, 12n, 4n, 16n]);
  });
  it('marks at each step what is counted and what is taken out', () => {
    const marks = (i: number) => (['counted', 'out', 'waiting'] as const).map((k) => grid.flat().filter((f) => look(f, i) === k).length);
    expect([0, 1, 2].map(marks)).toEqual([[2, 0, 14], [2, 2, 12], [12, 4, 0]]);
    expect([0, 1, 2].map((i) => />([^<]*)<\/text>$/.exec(stanza(i).art)![1])).toEqual(['2', '4 − 2 = 2', '16 − 4 = 12']);
  });
  it('says the numbers printed in entry 132 and its note', () => {
    const said = [0, 1, 2].map((i) => words(stanza(i).caption));
    expect(said[0]).toMatch(/ 256\.$/);
    expect(said[1]).toContain('256 × 256 = 65536, and 65536 − 256 = 65280.');
    expect(said[2]).toContain('65536 × 65536 = 4294967296, and 4294967296 − 65536 = 4294901760.');
  });
});
