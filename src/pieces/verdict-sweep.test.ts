/** Every verdict in the site at every setting. A hint must point towards the answer, the opening line must judge nobody, and no fraction may be a glyph that a screen reader garbles. */
import { describe, expect, it } from 'vitest';
import { type Num, frac, toNumber } from '../maths/fraction.ts';
import { pulveriser } from '../maths/pulveriser.ts';
import * as ape from './ape-and-tree.ts';
import * as arrangements from './arrangements.ts';
import * as bamboo from './broken-bamboo.ts';
import * as parts from './by-parts.ts';
import * as chord from './chord-and-arrow.ts';
import * as circle from './circle-and-ball.ts';
import * as cistern from './cistern.ts';
import * as strings from './crossing-strings.ts';
import * as field from './cut-the-field.ts';
import * as digging from './digging.ts';
import * as digits from './digit-sum.ts';
import * as doubling from './doubling.ts';
import * as doors from './eight-doors.ts';
import * as endless from './endless-answers.ts';
import * as far from './far-lamp.ts';
import * as rods from './four-rods.ts';
import * as geese from './geese-and-arrows.ts';
import * as gems from './gems.ts';
import * as gold from './gold.ts';
import * as grain from './grain.ts';
import * as gifts from './growing-gifts.ts';
import * as lamp from './lamp.ts';
import * as syllables from './long-and-short.ts';
import * as lotus from './lotus.ts';
import * as needle from './needle.ts';
import * as peacock from './peacock-and-snake.ts';
import * as polygons from './polygons.ts';
import * as pulv from './pulveriser.ts';
import * as chords from './quick-chords.ts';
import * as three from './rule-of-three.ts';
import { spoken, spokenOf } from './show.ts';
import * as pairs from './square-pairs.ts';
import * as cubes from './squares-and-cubes.ts';
import * as stacked from './stacked-sums.ts';
import * as sums from './sum-and-difference.ts';
import * as legs from './sum-of-legs.ts';
import * as swarm from './swarm.ts';
import * as height from './triangle-height.ts';
import * as triangle from './triangle.ts';
import * as diagonals from './two-diagonals.ts';
import * as shadows from './two-shadows.ts';
import * as whole from './whole-triangles.ts';
import * as back from './working-backwards.ts';
import * as zero from './zero.ts';

interface Told { right: boolean; words: string; state?: 'idle' | 'wrong' | 'right' }

const GLYPH = /[\u2044\u00BC-\u00BE\u2150-\u215E\u2070-\u209C]/;
const JUDGES = /too |not yet/i;
const upTo = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const n = (x: Num) => toNumber(x);

/** One control of one puzzle. `up` is the hint that more is needed, and `down` that less is. */
interface Row<T> {
  fn: string;
  at: readonly T[];
  say: (at: T, idle: boolean) => Told;
  /** What the hint is about. Usually the slider's place. */
  key: (at: T) => number;
  /** The answer in the same measure, worked out here from the rule. Without it, the places the piece itself calls right. */
  target?: number;
  up?: RegExp;
  down?: RegExp;
  /** Wrong guesses that teach something else than a direction. */
  other?: RegExp;
  /** Where it opens, when the piece has an opening line. */
  start?: T;
}
interface Swept { fn: string; faults: string[]; ups: number; downs: number; hints: [boolean, boolean] }

function sweep<T>({ fn, at, say, key, target, up, down, other, start }: Row<T>): Swept {
  const faults: string[] = [], fault = (t: T, what: string) => faults.push(`${fn} at ${JSON.stringify(t)}: ${what}`);
  const right = target === undefined ? at.filter((t) => say(t, false).right).map(key) : [target];
  if (!right.length) faults.push(`${fn}: no setting is right, so give the row a target`);
  const low = Math.min(...right) - 1e-9, high = Math.max(...right) + 1e-9;
  let ups = 0, downs = 0;
  for (const t of at) for (const idle of start === undefined ? [false] : [false, true]) {
    const told = say(t, idle), k = key(t), more = !!up?.test(told.words), less = !!down?.test(told.words);
    if (GLYPH.test(told.words)) fault(t, `fraction glyph in “${told.words}”`);
    if (told.state === 'idle' && JUDGES.test(told.words)) fault(t, `the opening line judges: “${told.words}”`);
    if (told.right) {
      if (target !== undefined && Math.abs(k - target) > 1e-9) fault(t, 'is called right, but isn’t the answer');
      continue;
    }
    if (more) ups++;
    if (less) downs++;
    if (more && less) fault(t, `points both ways: “${told.words}”`);
    if (more && k >= low) fault(t, `asks for more, but the answer is ${right.join(' or ')}: “${told.words}”`);
    if (less && k <= high) fault(t, `asks for less, but the answer is ${right.join(' or ')}: “${told.words}”`);
    if (told.state === 'wrong' && !more && !less && !other?.test(told.words)) fault(t, `gives no direction: “${told.words}”`);
  }
  if (start !== undefined && say(start, true).state !== 'idle') fault(start, 'opens with a verdict instead of a neutral line');
  return { fn, faults, ups, downs, hints: [!!up, !!down] };
}

const TIMES = [cistern.BOOK, [frac(1), frac(1), frac(1), frac(1)], [frac(1, 6), frac(1, 6), frac(1, 6), frac(1, 6)], [frac(1), frac(1, 3), frac(1, 4), frac(1, 4)]];
/** Bhaskara's questions, and our big one. */
const QUESTIONS: pulv.Question[] = [{ a: 221, b: 195, c: 65 }, { a: 100, b: 63, c: 90 }, { a: 100, b: 63, c: -90 }, { a: 60, b: 13, c: 16 }, { a: 60, b: 13, c: -16 }, pulv.BIG];
const HEIGHTS = [...height.inside, ...height.outside];
const CUTS = upTo(1, 9).flatMap((p) => upTo(1, 9).map((q) => [p, q] as const));

const directional = (): Swept[] => [
  ...ape.places.map((c) => sweep({ fn: 'ape-and-tree.guess', at: upTo(0, ape.MOST), say: (t, idle) => ape.guess(t, c, idle), key: (t) => t * ape.STEP, target: (c.tree * c.pond) / (2 * c.tree + c.pond), up: /higher leap/, down: /lower leap/, start: c.first })),
  ...arrangements.sets.map(({ tiles }) => {
    const right = arrangements.judge(tiles, 0), at = [...upTo(1, 400), ...upTo(1, 200).map((i) => i * 50 + 7)];
    return sweep({ fn: 'arrangements.judge', at, say: (t) => arrangements.judge(tiles, t), key: (t) => t, target: right.right ? 0 : Number(permutationSum(tiles)), up: /too small/, down: /too large/, other: /for one column|all the digits/ });
  }),
  ...bamboo.choices.map((c) => sweep({ fn: 'broken-bamboo.guess', at: upTo(1, bamboo.last(c)), say: (t, idle) => bamboo.guess(t, c, idle), key: (t) => t / c.parts, target: (c.bamboo ** 2 - c.ground ** 2) / (2 * c.bamboo), up: /break higher/, down: /break lower/, start: c.start })),
  ...parts.products.flatMap((c) => upTo(1, c.strips - 1).map((first) => sweep({ fn: 'by-parts.productGuess', at: upTo(1, 80).map((i) => i * 41), say: (t) => parts.productGuess(first, t, c), key: (t) => t, target: c.by * c.strips, up: /too small/, down: /too large/, other: /only one piece|stands for 10 strips/ }))),
  ...chord.questions.map((q) => sweep({
    fn: 'chord-and-arrow.guess', at: upTo(q.low, q.high), say: (t, idle) => chord.guess(t, q, idle), key: (t) => t / q.parts, start: q.start,
    ...(q.find === 'arrow' ? { target: (q.circle! - Math.sqrt(q.circle! ** 2 - q.string! ** 2)) / 2, up: /larger arrow/, down: /smaller arrow/ }
      : q.find === 'string' ? { target: 2 * Math.sqrt(q.arrow! * (q.circle! - q.arrow!)), up: /string longer/, down: /string shorter/ }
        : { target: q.string! ** 2 / 4 / q.arrow! + q.arrow!, up: /bigger circle/, down: /smaller circle/ }),
  })),
  ...circle.wheels.map((across) => sweep({ fn: 'circle-and-ball.rollGuess', at: upTo(circle.FLAG.min, circle.FLAG.max), say: (t) => circle.rollGuess(t, 'done', across), key: (t) => t, target: (n(across) * 22) / 7, up: /flag right/, down: /flag left/ })),
  ...TIMES.map((times) => sweep({ fn: 'cistern.judge', at: upTo(cistern.GUESS.min, cistern.GUESS.max), say: (t) => cistern.judge(t, times), key: (t) => n(cistern.guessAt(t)), target: 1 / times.reduce((s, t) => s + 1 / n(t), 0), up: /Too short/, down: /Too long/ })),
  ...strings.pairs.map((p) => sweep({ fn: 'crossing-strings.guess', at: upTo(1, strings.last(p)), say: (t, idle) => strings.guess(t, p, idle), key: (t) => t / p.parts, target: (p.left * p.right) / (p.left + p.right), up: /Too low/, down: /Too high/, start: p.start })),
  ...field.choices.map((c) => sweep({ fn: 'cut-the-field.guess', at: upTo(c.low, c.high), say: (t, idle) => field.guess(t, c, idle), key: (t) => t, target: Math.sqrt(25 ** 2 - (c.given / 2) ** 2), up: /pulling out/, down: /pushing in/, start: c.start })),
  sweep({ fn: 'digit-sum.judge', at: upTo(0, digits.options.length - 1), say: (t) => digits.judge(t), key: (t) => t, target: 1, up: /More than that/, down: /Not so many/ }),
  sweep({ fn: 'doubling.judge', at: upTo(doubling.GUESS.min, doubling.GUESS.max), say: (t) => doubling.judge(t), key: (t) => t, target: String(2n ** 31n - 2n).length - 1, up: /too low/i, down: /too high/i }),
  ...doors.questions.map((q) => sweep({ fn: 'eight-doors.guess', at: upTo(1, 400), say: (t) => doors.guess(q, t), key: (t) => t, target: { 2: 28, 3: 56, any: 255 }[q], up: /too few/i, down: /too many/i })),
  ...geese.problems.flatMap((p) => (p.wants ?? [2]).map((want) => sweep({ fn: 'geese-and-arrows.guess', at: upTo(p.low, p.high), say: (t, idle) => geese.guess(p, t, want, idle), key: (t) => t, up: /Too few/, down: /Too many/, start: geese.startFor(p, want) }))),
  ...gold.puzzles.mix.map((p) => sweep({ fn: 'gold.judge', at: upTo(gold.RANGE.mix.min, gold.RANGE.mix.max), say: (t) => gold.judge(p, [t]), key: (t) => t / 2, target: n(gold.answerOf(p)[0]!), up: /is too low/, down: /is too high/ })),
  ...gold.puzzles.fineness.map((p) => sweep({ fn: 'gold.judge', at: upTo(gold.RANGE.fineness.min, gold.RANGE.fineness.max), say: (t) => gold.judge(p, [t]), key: (t) => t, target: n(gold.answerOf(p)[0]!), up: /māṣas are finer than/, down: /māṣas are less fine than/ })),
  // Too much of the less fine gold: the finer one needs a larger share.
  ...gold.puzzles.weights.map((p) => sweep({ fn: 'gold.judge', at: upTo(1, 12).flatMap((a) => upTo(1, 12).map((b) => [a, b] as const)), say: (t) => gold.judge(p, t), key: ([low, high]) => high / low, target: p.hide === 'weights' ? (p.mixed - p.low) / (p.high - p.mixed) : NaN, up: /too much of the less fine gold/, down: /too much of the finer gold/ })),
  sweep({ fn: 'grain.poured', at: upTo(grain.GUESS.min, grain.GUESS.max).map(grain.amountAt), say: (t) => grain.poured(t), key: (t) => t, target: 600, up: /Pour more/, down: /Pour less/ }),
  ...gifts.choices.map((c) => sweep({ fn: 'growing-gifts.judge', at: upTo(0, gifts.last(c.days)), say: (t) => gifts.judge(c, t), key: (t) => t, target: c.days - 1, up: /Too low/, down: /Too high/ })),
  ...gifts.questions.map((q) => sweep({ fn: 'growing-gifts.told', at: upTo(q.min, q.max), say: (t, idle) => gifts.told(q, t, idle), key: (t) => t, target: { first: 6, increase: 22, days: 18 }[q.kind], up: /too few/, down: /too many/, start: q.start })),
  ...upTo(lamp.DISTANCE.min, lamp.DISTANCE.max).map((distance) => sweep({ fn: 'lamp.verdict', at: upTo(lamp.QUARTERS.min, lamp.QUARTERS.max), say: (t) => lamp.verdict({ ...lamp.opening('flame'), lit: true, distance, flame: frac(t, lamp.QUARTERS.parts) }), key: (t) => t / lamp.QUARTERS.parts, target: 0.5 + (0.5 * distance * 24) / lamp.GIVEN, up: /Raise the flame/, down: /Lower the flame/, other: /level with the stick/ })),
  ...syllables.questions.map((q) => sweep({ fn: 'long-and-short.guess', at: upTo(1, 200), say: (t) => syllables.guess(q, t), key: (t) => t, target: { any: 64, three: 20 }[q], up: /too few/i, down: /too many/i })),
  ...lotus.lakes.map((c) => sweep({ fn: 'lotus.guess', at: upTo(lotus.LEAST, lotus.MOST), say: (t, idle) => lotus.guess(t, c, idle), key: (t) => t / 4, target: (n(c.side) ** 2 - n(c.above) ** 2) / (2 * n(c.above)), up: /Try deeper/, down: /Try shallower/, start: c.first })),
  sweep({ fn: 'needle.guess', at: upTo(needle.slide.low, needle.slide.high), say: (t) => needle.guess(t), key: (t) => t, target: needle.FITS, up: /now below the top/, down: /above the top/, start: needle.slide.start }),
  ...peacock.pillars.flatMap((pillar) => peacock.snakes.map((snake) => sweep({ fn: 'peacock-and-snake.guess', at: upTo(0, 2 * snake), say: (t, idle) => peacock.guess(pillar, snake, frac(t, 2), idle), key: (t) => t / 2, target: (snake ** 2 - pillar ** 2) / (2 * snake), up: /farther from the hole/, down: /nearer the hole/, start: 2 * (snake - 1) }))),
  ...polygons.shapes.map((shape) => sweep({ fn: 'polygons.guess', at: upTo(polygons.LOW / polygons.STEP, polygons.HIGH / polygons.STEP).map((i) => i * polygons.STEP), say: (t, idle) => polygons.guess(shape, t, idle), key: (t) => t, target: Math.round((2000 * Math.sin(Math.PI / shape)) / 10) * 10, up: /Too short/, down: /Too long/, start: polygons.START })),
  ...QUESTIONS.map((q) => sweep({ fn: 'pulveriser.guess', at: upTo(0, 260), say: (t, idle) => pulv.guess(q, t, idle), key: (t) => t, up: /bigger multiplier/, other: /Try another multiplier/, start: 1 })),
  sweep({ fn: 'quick-chords.judge', at: upTo(0, chords.MOST), say: (t, idle) => chords.judge(t, null, idle), key: (t) => t, target: chords.FITS, up: /Bend it more/, down: /Bend it back/ }),
  sweep({ fn: 'rule-of-three.guess', at: upTo(1, three.MOST), say: (t, idle) => three.guess(t, idle), key: (t) => t, up: /buy more/, down: /buy less/, start: three.FIRST }),
  sweep({ fn: 'rule-of-three.loanVerdict', at: upTo(three.LOAN_SLIDER.min, three.LOAN_SLIDER.max), say: (t, idle) => three.loanVerdict(t, idle), key: (t) => t, up: /larger loan/, down: /smaller loan/, start: three.LOAN_SLIDER.first }),
  sweep({ fn: 'rule-of-three.sharesVerdict', at: upTo(three.SHARES_SLIDER.min, three.SHARES_SLIDER.max), say: (t, idle) => three.sharesVerdict(t, idle), key: (t) => n(three.sharesSplit(t)[0]!), up: /Raise trader 1/, down: /Lower trader 1/, start: three.SHARES_SLIDER.first }),
  ...cubes.sizes.map((c) => sweep({ fn: 'squares-and-cubes.guess', at: upTo(cubes.frames[c]!.min, cubes.frames[c]!.max), say: (t, idle) => cubes.guess(c, t, idle), key: (t) => t, target: (c * (c + 1)) / 2, up: /too small/i, down: /too large/i })),
  // The slider pushes the stairs together, so the gap shrinks as it grows.
  ...stacked.sizes.map((c) => sweep({ fn: 'stacked-sums.guess', at: upTo(-stacked.FAR, -stacked.OVER), say: (t, idle) => stacked.guess(c, -t, idle), key: (t) => t, target: 0, up: /empty gap/, down: /Too far/, start: -stacked.START })),
  ...stacked.sizes.map((c) => sweep({ fn: 'stacked-sums.blockGuess', at: upTo(1, stacked.MOST), say: (t, idle) => stacked.blockGuess(c, t, idle), key: (t) => t, target: 6, up: /Not full yet/, start: 1 })),
  // Both halves of the strip give the same pair, so the hint is about how far apart the parts are.
  ...sums.strips.map((c) => sweep({ fn: 'sum-and-difference.stripGuess', at: upTo(1, sums.lastCut(c)), say: (t, idle) => sums.stripGuess(t, c, idle), key: (t) => Math.abs((2 * t) / c.parts - c.total), target: c.apart, up: /Too close|not apart at all/, down: /Too far apart/, start: c.start })),
  ...sums.corners.map((c) => sweep({ fn: 'sum-and-difference.cornerGuess', at: upTo(c.low, c.high), say: (t, idle) => sums.cornerGuess(t, c, idle), key: (t) => t / c.parts, target: (c.squares - c.apart ** 2) / (2 * c.apart), up: /Too few tiles.*Try larger/, down: /Too many tiles.*Try smaller/, start: c.start })),
  ...legs.choices.map((c) => sweep({ fn: 'sum-of-legs.guess', at: upTo(1, legs.last(c)), say: (t, idle) => legs.guess(t, c, idle), key: (t) => t ** 2 + (c.known === 'sum' ? c.given - t : c.given + t) ** 2, target: c.diagonal ** 2, up: /too close|still sticks out/, down: /too far apart/, start: c.start })),
  ...[1, 2, 3, 4].map((want) => sweep({ fn: 'swarm.guess', at: upTo(1, swarm.MOST), say: (t, idle) => swarm.guess(t, want, idle).verdict, key: (t) => t, target: 15 * want, up: /bigger swarm/, down: /smaller swarm/, start: want === 2 ? 45 : 7 })),
  ...(['lotuses', 'purse'] as const).flatMap((which) => {
    const { notch, first, wants } = swarm.contrastProblems[which];
    return wants.map((want, i) => sweep({ fn: 'swarm.contrastGuess', at: [...upTo(1, swarm.CONTRAST_NOTCHES).map((t) => t * notch), ...swarm.contrastOdd], say: (t, idle) => swarm.contrastGuess(which, t, want, idle), key: (t) => t, up: /bigger (heap|purse)/, down: /smaller (heap|purse)/, other: /Even this tiny guess/, ...(i ? {} : { start: first * notch }) }));
  }),
  ...upTo(1, 8).flatMap((side) => upTo(1, 8).map((upright) => sweep({ fn: 'triangle.guess', at: upTo(5, 120), say: (t, idle) => triangle.guess(t, side, upright, idle), key: (t) => t, target: Math.round(10 * Math.hypot(side, upright)), up: /rope longer|longer rope/, down: /rope shorter|shorter rope/, start: 5 }))),
  sweep({ fn: 'two-diagonals.guess', at: upTo(diagonals.loose.low, diagonals.loose.high), say: (t, idle) => diagonals.guess(t, idle), key: (t) => t, up: /short of the far corner/, down: /past the far corner/, start: diagonals.loose.start }),
  ...shadows.SETS.map((_, set) => sweep({ fn: 'two-shadows.verdict', at: upTo(shadows.SHORT.min, shadows.SHORT.max), say: (t, idle) => shadows.verdict({ set, at: t }, idle), key: (t) => t, up: /Slide <b>right/, down: /Slide <b>left/, start: shadows.SHORT.start })),
  ...shadows.SETS.map((_, set) => sweep({ fn: 'two-shadows.standVerdict', at: upTo(shadows.NUMBER[set]!.min, shadows.NUMBER[set]!.max), say: (t) => shadows.standVerdict({ set, at: t, guess: 0, slid: true }), key: (t) => t, up: /Slide <b>right/, down: /Slide <b>left/ })),
  ...whole.goals.map((g) => sweep({
    fn: 'whole-triangles.guess', at: CUTS, say: ([p, q], idle) => whole.guess(p, q, g, new Set(), idle), other: /no triangle/, start: whole.FIRST,
    key: ([p, q]) => (g.length === 'hypotenuse' ? p * p + q * q : Math.abs(p * p - q * q)), target: g.wanted, up: /too short\. (Try larger picks|Move the picks farther apart)/, down: /too long\. (Try smaller picks|Bring the picks closer)/,
  })),
  sweep({ fn: 'zero.judge', at: upTo(zero.TRY.min, zero.TRY.max), say: (t) => zero.judge(t), key: (t) => t, target: 14, up: /too small/, down: /too large/ }),
];

/** All the numbers the tiles make, added up. */
function permutationSum(tiles: readonly number[]): number {
  const made = new Set<string>(), go = (left: readonly number[], word: string): void => { if (!left.length) made.add(word); left.forEach((t, i) => go(left.filter((_, j) => j !== i), word + t)); };
  go(tiles, '');
  return [...made].reduce((s, m) => s + Number(m), 0);
}

const LAMPS = far.SETS.flatMap((_, set) => upTo(far.AWAY.min, far.AWAY.max).flatMap((away) => upTo(far.UP.min, far.UP.max).map((up) => far.moveTo(far.opening(set), away, up))));
const LIT = (['shadow', 'flame'] as const).flatMap((ask) => [false, true].flatMap((lit) => upTo(lamp.DISTANCE.min, lamp.DISTANCE.max).flatMap((distance) => upTo(lamp.QUARTERS.min, lamp.QUARTERS.max).flatMap((q) =>
  (ask === 'shadow' ? [2, 24, 48, ...(lit ? [null] : [])] : [lamp.GIVEN]).map((mark): lamp.State => ({ ask, lit, distance, flame: frac(q, lamp.QUARTERS.parts), mark }))))));
const NOWS = [0, 1].map((w) => endless.question(w)).flatMap((q) => [endless.opening(q), ...upTo(-1, q.options.length - 1).map((pick): endless.Now => ({ stage: 'ask', pick, k: 0 })), ...upTo(0, q.most).map((k): endless.Now => ({ stage: 'step', pick: -1, k }))].map((now) => [q, now] as const));
const STAGES = ['start', 'given', 'aside', 'back'] as const;
const GEMS = gems.sets.flatMap((stocks) => STAGES.flatMap((stage) => [[1, 1, 1, 1], [24, 16, 1, 96], [3, 7, 1, 20]].flatMap((price) => [stocks].map((s) => [s, stage, price] as const))));
const CLIMBS = doubling.choices.flatMap((c) => {
  const trails: doubling.Press[][] = [[]];
  for (const note of ['square', 'times', 'square', 'times', 'times', 'times', 'square', 'times', 'times', 'times', 'times', 'times'] as doubling.Press['note'][]) { const next = doubling.press(trails.at(-1)!, note, c.days); if (next) trails.push(next); }
  return trails.map((t) => [c, t] as const);
});
const BEADS: [readonly number[], digits.Sum][] = [[digits.START[13], 13], [digits.START[14], 14]];
const STANDS = shadows.SETS.flatMap((_, set) => upTo(shadows.NUMBER[set]!.min, shadows.NUMBER[set]!.max).flatMap((at) => [null, 0, 1].flatMap((guess) => (guess === null ? [false] : [false, true]).map((slid): shadows.Stand => ({ set, at, guess, slid })))));

/** Verdicts without a direction: a choice among answers, or a goal that can be met in many ways. */
const plain: Record<string, () => Told[]> = {
  'by-parts.productGuess': () => parts.products.flatMap((c) => upTo(1, c.strips - 1).map((first) => parts.productGuess(first, null, c))),
  'by-parts.squareGuess': () => parts.squares.flatMap((c) => upTo(1, 9).map((t) => parts.squareGuess(t, c))),
  'circle-and-ball.rollGuess': () => circle.wheels.flatMap((w) => (['before', 'rolling'] as const).map((s) => circle.rollGuess(14, s, w))),
  'circle-and-ball.sliceGuess': () => circle.COUNTS.flatMap((c) => [null, 0, 1, 2].map((a) => circle.sliceGuess(c, a))),
  'crossing-strings.answer': () => [null, 'down', 'level', 'up'].flatMap((p) => upTo(strings.NEAR, strings.FAR).flatMap((g) => [strings.NEAR, strings.FAR].map((f) => strings.answer(p as strings.Pick | null, g, f)))),
  'digging.guess': () => upTo(digging.BOTTOM.min, digging.BOTTOM.max).flatMap((at) => [null, 0, 1, 2].flatMap((a) => [false, true].map((k) => digging.guess(at, a, k)))),
  'doubling.climbed': () => CLIMBS.map(([c, t]) => doubling.climbed(c, t)),
  'endless-answers.verdict': () => NOWS.map(([q, now]) => endless.verdict(q, now)),
  'far-lamp.verdict': () => LAMPS.flatMap((s) => [false, true].map((idle) => far.verdict(s, idle))),
  'four-rods.guess': () => rods.choices.flatMap((c) => upTo(c.low, c.high).flatMap((at) => [at, c.start].flatMap((best) => [false, true].map((idle) => rods.guess(at, best, c, idle))))),
  'gems.guess': () => GEMS.flatMap(([s, stage, price]) => [{}, { tried: true }, { valid: false }].map((o) => gems.guess(s, stage, price, o))),
  'grain.chosen': () => upTo(0, grain.choices.length - 1).flatMap((c) => [[], grain.LEANS].map((tried) => grain.chosen(c, tried))),
  'grain.changed': () => upTo(grain.ROUND.min, grain.ROUND.max).flatMap((at) => grain.grains.map((g) => grain.changed(grain.roundAt(at), g))),
  'lamp.verdict': () => LIT.map((s) => lamp.verdict(s)),
  'needle.judge': () => needle.heights.map((h) => needle.judge(h)),
  'needle.follows': () => upTo(needle.slide.low, needle.slide.high).map((t) => needle.follows(t)),
  'quick-chords.judge': () => upTo(0, chords.MOST).flatMap((t) => chords.guesses.map((g) => chords.judge(t, g.key))),
  'rule-of-three.answer': () => [null, ...three.picks.map((p) => p.key)].flatMap((p) => upTo(three.SMALL, three.LARGE).flatMap((s) => [false, true].map((tried) => three.answer(p, s, tried)))),
  'square-pairs.huntGuess': () => pairs.hunts.flatMap((h) => upTo(1, pairs.LAST).flatMap((t) => [false, true].flatMap((solved) => [false, true].map((idle) => pairs.huntGuess(t, h, solved, idle))))),
  'square-pairs.bendGuess': () => (['flat', 'bent', 'guessed'] as const).flatMap((stage) => upTo(pairs.LONG.least, pairs.LONG.most).flatMap((t) => [0, 1].map((a) => pairs.bendGuess(stage, t, a)))),
  'square-pairs.outcome': () => ([1, 2, 3] as const).flatMap((r) => pairs.picks.flatMap((p) => [false, true].map((again) => pairs.outcome(r, p, 2, again)))),
  'triangle-height.guess': () => HEIGHTS.flatMap((c) => upTo(c.low, c.high).map((t) => height.guess(t, c)).concat(height.guess(c.start, c, true))),
  'two-diagonals.follows': () => upTo(diagonals.firsts.low, diagonals.firsts.high).map((t) => diagonals.follows(t)),
  'two-shadows.standVerdict': () => STANDS.map((s) => shadows.standVerdict(s)),
  'whole-triangles.fitGuess': () => whole.fits.flatMap((f) => upTo(1, whole.MOST).flatMap((t) => [false, true].map((idle) => whole.fitGuess(t, f, new Set([t]), idle)))),
  'working-backwards.judge': () => back.chains.flatMap((c) => c.steps.flatMap((s, i) => back.choices(s, i).map(({ step }) => back.judge(s, step, frac(36))))),
  'zero.told': () => [null, 0, 1, 2].flatMap((g) => upTo(0, zero.LARGEST).map((t) => zero.told(g, t))),
};

/** What a screen reader hears: names of controls and descriptions of drawings. */
const aloud: Record<string, () => string[]> = {
  'ape-and-tree.cubitsSpoken': () => FRACTIONS.map((x) => ape.cubitsSpoken(x)),
  'ape-and-tree.sceneSpoken': () => ape.places.flatMap((c) => upTo(0, ape.MOST).map((t) => ape.sceneSpoken(t, c))),
  'arrangements.inWords': () => arrangements.sets.flatMap(({ tiles }) => [false, true].map((solved) => arrangements.inWords(tiles, new Set([tiles.join('')]), solved))),
  'broken-bamboo.spoken': () => bamboo.choices.flatMap((c) => upTo(1, bamboo.last(c)).map((t) => bamboo.spoken(t, c))),
  'broken-bamboo.sceneSpoken': () => bamboo.choices.flatMap((c) => upTo(1, bamboo.last(c)).map((t) => bamboo.sceneSpoken(t, c))),
  'chord-and-arrow.sceneSpoken': () => chord.questions.flatMap((q) => upTo(q.low, q.high).map((t) => chord.sceneSpoken(t, q))),
  'circle-and-ball.rollSpoken': () => circle.wheels.flatMap((w) => (['before', 'rolling', 'done'] as const).map((s) => circle.rollSpoken(14, s, w))),
  'circle-and-ball.sliceSpoken': () => circle.COUNTS.flatMap((c) => [null, 0, 1, 2].map((a) => circle.sliceSpoken(c, a))),
  'cistern.spokenScene': () => TIMES.flatMap((t) => [null, 0.4, 1].flatMap((gone) => upTo(1, 30).map((at) => cistern.spokenScene(t, [true, false, true, true], gone, cistern.guessAt(at))))),
  'crossing-strings.cubitsSpoken': () => FRACTIONS.map((x) => strings.cubitsSpoken(x)),
  'crossing-strings.apartSpoken': () => upTo(strings.NEAR, strings.FAR).flatMap((g) => [false, true].map((w) => strings.apartSpoken(g, strings.FAR, w))),
  'crossing-strings.heightsSpoken': () => strings.pairs.flatMap((p) => upTo(1, strings.last(p)).map((t) => strings.heightsSpoken(t, p))),
  'cut-the-field.sceneSpoken': () => field.choices.flatMap((c) => upTo(c.low, c.high).map((t) => field.sceneSpoken(t, c))),
  'digging.spokenScene': () => upTo(digging.BOTTOM.min, digging.BOTTOM.max).flatMap((t) => [false, true].map((k) => digging.spokenScene(t, k))),
  'digit-sum.inWords': () => BEADS.flatMap(([g, s]) => [false, true].map((stopped) => digits.inWords(g, s, stopped))),
  'digit-sum.spoken': () => BEADS.flatMap(([g, s]) => upTo(0, 3).map((i) => digits.spoken(g, i, s))),
  'endless-answers.spoken': () => [endless.spoken({ multiplier: 5, quotient: 6 })],
  'endless-answers.sceneSpoken': () => NOWS.map(([q, now]) => endless.sceneSpoken(q, now)),
  'far-lamp.spokenCubits': () => FRACTIONS.map((x) => far.spokenCubits(x)),
  'far-lamp.spoken': () => LAMPS.map((s) => far.spoken(s)),
  'far-lamp.spokenUp': () => upTo(far.UP.min, far.UP.max).map((t) => far.spokenUp(t)),
  'four-rods.sceneSpoken': () => rods.choices.flatMap((c) => upTo(c.low, c.high).map((t) => rods.sceneSpoken(t, c.start, c))),
  'geese-and-arrows.spoken': () => geese.problems.flatMap((p) => upTo(p.low, p.high).map((t) => geese.spoken(p, t))),
  'geese-and-arrows.spokenScene': () => geese.problems.flatMap((p) => upTo(p.low, p.high).map((t) => geese.spokenScene(p, t))),
  'gems.spoken': () => GEMS.map(([s, stage, price]) => gems.spoken(s, stage, price)),
  'gold.spoken': () => gold.HIDES.flatMap((h) => gold.puzzles[h].flatMap((p) => upTo(gold.RANGE[h].min, gold.RANGE[h].max).flatMap((t) => (['held', 'free'] as const).map((s) => gold.spoken(p, [t, t], s))))),
  'grain.sceneSpoken': () => (['open', 'lean'] as const).flatMap((stage) => grain.grains.flatMap((g) => upTo(grain.ROUND.min, grain.ROUND.max).flatMap((at) => [false, true].map((k) => grain.sceneSpoken(stage, grain.roundAt(at), g, k ? 300 : null, k, { wall: 1, inner: 0.5, outer: 0 }, k))))),
  'growing-gifts.spokenLevel': () => gifts.choices.flatMap((c) => upTo(0, gifts.last(c.days)).map((t) => gifts.spokenLevel(c, t))),
  'growing-gifts.spokenBack': () => gifts.questions.flatMap((q) => upTo(q.min, q.max).map((t) => gifts.spokenBack(q, t))),
  'lamp.cubitsSpoken': () => FRACTIONS.map((x) => lamp.cubitsSpoken(x)),
  'lamp.fingersSpoken': () => FRACTIONS.map((x) => lamp.fingersSpoken(x)),
  'lamp.spoken': () => LIT.map((s) => lamp.spoken(s)),
  'lamp.spokenCubits': () => upTo(1, 16).map((t) => lamp.spokenCubits(t, 4)),
  'lotus.depthSpoken': () => upTo(lotus.LEAST, lotus.MOST).map((t) => lotus.depthSpoken(t)),
  'lotus.sceneSpoken': () => lotus.lakes.flatMap((c) => upTo(lotus.LEAST, lotus.MOST).map((t) => lotus.sceneSpoken(t, c))),
  'needle.sceneSpoken': () => (['slide', 'small', 'grown'] as const).flatMap((s) => upTo(needle.slide.low, needle.slide.high).map((t) => needle.sceneSpoken(needle.baseOf(t), s))),
  'peacock-and-snake.cubitsSpoken': () => FRACTIONS.map((x) => peacock.cubitsSpoken(x)),
  'peacock-and-snake.sceneSpoken': () => peacock.pillars.flatMap((p) => peacock.snakes.flatMap((s) => upTo(0, 2 * s).map((t) => peacock.sceneSpoken(p, s, frac(t, 2))))),
  'polygons.sceneSpoken': () => polygons.shapes.flatMap((s) => upTo(60, 180).map((t) => polygons.sceneSpoken(s, t * 10))),
  'pulveriser.plotSpoken': () => QUESTIONS.flatMap((q) => upTo(0, 20).map((t) => pulv.plotSpoken(q, t))),
  'pulveriser.inWords': () => QUESTIONS.flatMap((q) => { const r = pulveriser(q.a, q.b, q.c); return pulv.method(q, r).map((s) => pulv.inWords(q, r, s)); }),
  'quick-chords.bendSpoken': () => upTo(0, chords.MOST).flatMap((t) => [null, ...chords.guesses.map((g) => g.key)].map((g) => chords.bendSpoken(t, g))),
  'quick-chords.spoken': () => upTo(1, chords.LAST).map((t) => chords.spoken(t)),
  'quick-chords.arcSpoken': () => upTo(1, chords.LAST).map((t) => chords.arcSpoken(t)),
  'rule-of-three.boughtSpoken': () => upTo(1, three.MOST).map((t) => three.boughtSpoken(t)),
  'rule-of-three.saffronSpoken': () => upTo(1, three.MOST).map((t) => three.saffronSpoken(t)),
  'rule-of-three.grainSpoken': () => upTo(three.SMALL, three.LARGE).map((t) => three.grainSpoken(t)),
  'rule-of-three.loanSpoken': () => upTo(three.LOAN_SLIDER.min, three.LOAN_SLIDER.max).map((t) => three.loanSpoken(t)),
  'rule-of-three.sharesSpoken': () => upTo(three.SHARES_SLIDER.min, three.SHARES_SLIDER.max).map((t) => three.sharesSpoken(t)),
  'show.spoken': () => FRACTIONS.map((x) => spoken(x)),
  'show.spokenOf': () => directionalWords().map((w) => spokenOf(w)),
  'square-pairs.huntSpoken': () => pairs.hunts.flatMap((h) => upTo(1, pairs.LAST).map((t) => pairs.huntSpoken(t, h))),
  'squares-and-cubes.spokenFrame': () => cubes.sizes.flatMap((c) => upTo(cubes.frames[c]!.min, cubes.frames[c]!.max).map((t) => cubes.spokenFrame(c, t))),
  'stacked-sums.spokenStairs': () => upTo(stacked.OVER, stacked.FAR).map((g) => stacked.spokenStairs(9, g)),
  'stacked-sums.spokenBlock': () => upTo(1, stacked.MOST).map((c) => stacked.spokenBlock(5, c)),
  'sum-of-legs.spoken': () => legs.choices.flatMap((c) => upTo(1, legs.last(c)).map((t) => legs.spoken(t, c))),
  'sum-of-legs.sceneSpoken': () => legs.choices.flatMap((c) => upTo(1, legs.last(c)).map((t) => legs.sceneSpoken(t, c))),
  'swarm.swarmSpoken': () => upTo(1, swarm.MOST).map((t) => swarm.swarmSpoken(t)),
  'swarm.contrastSpoken': () => (['lotuses', 'purse'] as const).flatMap((w) => [1, 7, 60, 180, 540].map((t) => swarm.contrastSpoken(w, t))),
  'triangle-height.sceneSpoken': () => HEIGHTS.flatMap((c) => upTo(c.low, c.high).map((t) => height.sceneSpoken(t, c))),
  'triangle.sceneSpoken': () => upTo(5, 120).map((t) => triangle.sceneSpoken(t, 3, 4)),
  'two-diagonals.sceneSpoken': () => [...upTo(60, 100).map((t) => diagonals.sceneSpoken(0, t)), ...upTo(18, 90).map((t) => diagonals.sceneSpoken(1, t))],
  'two-shadows.spoken': () => [0, 1].flatMap((set) => upTo(1, 24).map((at) => shadows.spoken({ set, at }))),
  'two-shadows.spokenShadows': () => [0, 1].flatMap((set) => upTo(1, 24).map((at) => shadows.spokenShadows({ set, at }))),
  'two-shadows.spokenStand': () => STANDS.map((s) => shadows.spokenStand(s)),
  'whole-triangles.spokenPicks': () => whole.goals.flatMap((g) => CUTS.map(([p, q]) => whole.spokenPicks(p, q, g))),
  'whole-triangles.spokenFit': () => whole.fits.flatMap((f) => upTo(1, whole.MOST).map((t) => whole.spokenFit(t, f))),
  'working-backwards.inWords': () => back.chains.map((c) => back.inWords(c, [frac(2), frac(7, 3)], 1)),
  // The page strips the drawn fractions out of this one before it is read aloud.
  'zero.inWords': () => upTo(zero.TRY.min, zero.TRY.max).flatMap((t) => upTo(0, zero.LARGEST).map((z) => spokenOf(zero.inWords(t, z)))),
};
const FRACTIONS = [frac(0), frac(1), frac(1, 2), frac(3, 4), frac(20, 3), frac(-7, 2), frac(123, 456)];
const directionalWords = () => geese.problems.flatMap((p) => upTo(p.low, p.high).map((t) => geese.guess(p, t).words));

const swept = directional(), few = (faults: readonly string[]) => [...new Set(faults)].slice(0, 12);

describe('verdicts', () => {
  it('point towards the answer, open without judging, and hold no fraction glyphs', () => {
    expect(few(swept.flatMap((s) => s.faults))).toEqual([]);
  });
  it('use every hint the table lists, so that a rewording can’t slip past it', () => {
    const unused = [...new Set(swept.map((s) => s.fn))].flatMap((fn) => {
      const all = swept.filter((s) => s.fn === fn);
      return [
        ...(all.some((s) => s.hints[0]) && !all.some((s) => s.ups) ? [`${fn}: never asks for more`] : []),
        ...(all.some((s) => s.hints[1]) && !all.some((s) => s.downs) ? [`${fn}: never asks for less`] : []),
      ];
    });
    expect(unused).toEqual([]);
  });
  it('far lamp: say truly which shadow is too long or too short', () => {
    const wrong = LAMPS.flatMap((s) => {
      // The flame is up/2 cubits high and the stick half a cubit, or 12 fingers.
      const { first, second, moved } = far.SETS[s.set]!, cast = (away: number) => (24 * away) / (s.up - 1);
      const [a, b] = [Math.sign(cast(s.away) - first), Math.sign(cast(s.away + moved) - second)], { words } = far.verdict(s), size = (x: number) => (x > 0 ? 'long' : 'short');
      if (!a || !b) return [];
      const want = a === b ? `Both are too ${size(a)}: the light comes ${a > 0 ? 'in too flat' : 'down too steeply'}` : `The first is too ${size(a)} and the second too ${size(b)}`;
      return words.includes(want) ? [] : [`${JSON.stringify(s)}: “${words}” should say “${want}”`];
    });
    expect(few(wrong)).toEqual([]);
  });
  it.each(Object.keys(plain))('%s: neutral before a guess, and no fraction glyphs', (fn) => {
    const all = plain[fn]!();
    expect(all.length).toBeGreaterThan(0);
    expect(few(all.filter((t) => GLYPH.test(t.words)).map((t) => t.words))).toEqual([]);
    expect(few(all.filter((t) => t.state === 'idle' && JUDGES.test(t.words)).map((t) => t.words))).toEqual([]);
  });
});

describe('what a screen reader hears', () => {
  it.each(Object.keys(aloud))('%s has no fraction glyphs', (fn) => {
    const all = aloud[fn]!();
    expect(all.length).toBeGreaterThan(0);
    expect(few(all.filter((s) => GLYPH.test(s)))).toEqual([]);
  });
});

describe('the table', () => {
  const files = Object.entries(import.meta.glob<string>(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true })).map(([f, src]) => [f.slice(2, -3), src] as const);
  const found = (re: RegExp) => files.flatMap(([module, src]) => [...src.matchAll(re)].map((m) => `${module}.${m[1]}`)).sort();
  it('has every exported verdict', () => {
    const known = new Set([...swept.map((s) => s.fn), ...Object.keys(plain)]);
    expect(found(/^export function (\w+)\(.*\): (?:\{ right: boolean|Said\b|Guess\b)/gm)).toEqual([...known].sort());
  });
  it('has every exported function that speaks', () => {
    expect(found(/^export (?:function|const) (\w*[sS]poken\w*|inWords)\b/gm)).toEqual(Object.keys(aloud).sort());
  });
});
