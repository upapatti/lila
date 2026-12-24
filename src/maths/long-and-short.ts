/** Lines of verse whose syllables are long or short, entries 113 and 130 to 132. All numbers are exact whole numbers (bigint). */
import { power } from './doubling.ts';
import { run } from './eight-doors.ts';

/** A line, one letter for each syllable: s for short, l for long. */
export type Line = string;

const whole = (n: number) => Number.isSafeInteger(n) && n >= 1;

/** The other sort of syllable at one place. */
export const flip = (line: Line, at: number): Line => [...line].map((s, i) => (i === at ? (s === 'l' ? 's' : 'l') : s)).join('');
export const longs = (line: Line): number => [...line].filter((s) => s === 'l').length;

/** Every line of so many syllables. The first half ends short and the second half long, and without the last syllable the halves are the same. Null above 16 syllables, where the list would be too long. */
export function lines(syllables: number): Line[] | null {
  if (!whole(syllables) || syllables > 16) return null;
  let all: Line[] = [''];
  for (let i = 0; i < syllables; i++) all = [...all.map((l) => `${l}s`), ...all.map((l) => `${l}l`)];
  return all;
}

/** How many lines there are: 2 multiplied together once for each syllable, by the squaring and multiplying of 127 (130). */
export const every = (syllables: number): bigint | null => (whole(syllables) ? power(2, syllables).value.n : null);

/** How many lines have no long syllable, one, two and so on, by the rule of 110 to 112. For six: 1, 6, 15, 20, 15, 6, 1 (113). */
export const byLong = (syllables: number): bigint[] | null => (whole(syllables) ? [1n, ...run(syllables)!.map((s) => s.ways)] : null);

export interface Stanzas {
  /** All four lines alike: as many as there are single lines. */
  alike: bigint;
  /** Its square: lines 1 and 3 alike, and lines 2 and 4 alike. Some of these have all four alike. */
  pairs: bigint;
  /** The square of that: every stanza of four lines. */
  all: bigint;
  /** `pairs` less its root: alternate lines alike, but not all four. */
  alternate: bigint;
  /** `all` less its root: every stanza that is in neither of the first two kinds. */
  unlike: bigint;
  /** Stanzas with no two lines alike. They are only a part of `unlike`. Not in the book. */
  different: bigint;
}

/** The three kinds of stanza, in Bhaskara's order (130 and 131). */
export function stanzas(syllables: number): Stanzas | null {
  const alike = every(syllables);
  if (alike === null) return null;
  const pairs = alike * alike, all = pairs * pairs;
  return { alike, pairs, all, alternate: pairs - alike, unlike: all - pairs, different: alike * (alike - 1n) * (alike - 2n) * (alike - 3n) };
}

export type Kind = 'alike' | 'alternate' | 'unlike';
/** Which of the three kinds a stanza of four lines belongs to. */
export const kindOf = ([a, b, c, d]: readonly [Line, Line, Line, Line]): Kind => (a !== c || b !== d ? 'unlike' : a === b ? 'alike' : 'alternate');
