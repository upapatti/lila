/** Quick chords, entries 213 to 216: a curve to bend through the three chords we know, the pictures of why it is the rule, and an arc to drag. */
import { type Frac, type Num, add, equal, frac, mul, sub, toNumber } from '../maths/fraction.ts';
import { bentChord, byProportion, gap, knownChord, quickChord, trueChord } from '../maths/quick-chords.ts';
import { html as stacked, spoken as spokenNum, text } from './show.ts';

type Point = readonly [number, number];
/** Keeps 42 6/97 on one line. */
const html = (x: Num) => `<span style="white-space:nowrap">${stacked(x)}</span>`;

/** Bhaskara's circle (214): 240 across, with the way round called 18. */
export const ACROSS = 240, ROUND = 18, LAST = 9, FIRST = 4;
/** The chords as entry 214 prints them. */
export const PRINTED = [42, 82, 120, 154, 184, 208, 226, 236, 240] as const;
const ARCS = PRINTED.map((_, i) => i + 1);
/** The chords known without a rule, and the arcs of the problem whose chords are not. */
export const KNOWN = [3, 9, 15] as const, HIDDEN = ARCS.filter((a) => !knownChord(a, ROUND, ACROSS));

const INK = 'var(--ink)', RULE = 'var(--mark)', RULE_INK = 'var(--mark-ink)', TRUE = 'var(--leaf)', PALE = '#86a6d4', ARC = '#3b7a55', ARC_INK = '#275c3d', EDGE = '#8b7a63';
const label = (x: number, y: number, words: string, anchor = 'middle', fill = INK, size = 15) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
const line = ([x1, y1]: Point, [x2, y2]: Point, stroke: string, width: number, more = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"${more}/>`;
const rect = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${look}/>`;
const dot = ([x, y]: Point, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="1.5"/>`;
const round = (x: number) => Math.round(x * 100) / 100;
/** About how wide some words are drawn. */
export const wide = (words: string, size = 15) => words.length * size * 0.56;

/* The chords stand upright on their arcs, and one curve is bent to meet them. */

/** The slider counts fifths. At 5 the bend is 1, and the curve is the rule. */
export const MOST = 12, FITS = 5;
const bendOf = (at: number) => frac(at, 5);
const bent = (arc: Num, at: number) => toNumber(bentChord(arc, bendOf(at), ROUND, ACROSS));
const real = (arc: Num) => trueChord(arc, ROUND, ACROSS);
const tenth = (x: number) => Math.abs(x).toFixed(1);

/** How far the curve is above the post at arc 3, exactly. */
export const over = (at: number): Frac => sub(bentChord(3, bendOf(at), ROUND, ACROSS), ACROSS / 2);
export function missed(at: number): string {
  const by = toNumber(over(at));
  return by === 0 ? 'touches all three' : `about ${tenth(by)} too ${by > 0 ? 'high' : 'low'}`;
}
/** The arc of the nine where the curve is farthest from the true chord. */
export function worst(at: number): { arc: number; by: number } {
  const by = (a: number) => Math.abs(bent(a, at) - real(a));
  const arc = ARCS.reduce((a, b) => (by(b) > by(a) + 1e-9 ? b : a));
  return { arc, by: by(arc) };
}

export const guesses = [{ key: 'fit', name: 'Yes, nearly' }, { key: 'miss', name: 'No, some miss badly' }] as const;
export type Guess = (typeof guesses)[number]['key'];
export const GROWING = 'Here come the seven true chords.';

/** `told`: the hidden chords have been shown, after this guess. */
export function judge(at: number, told: Guess | null, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const by = toNumber(over(at)), w = worst(at);
  if (told && by === 0) return {
    right: true,
    state: 'right',
    words: `✓ Solved! ${told === 'fit' ? 'Yes, they do.' : 'Not so: they do fit.'} All seven reach the curve, to <b>about ${tenth(w.by)}</b> at worst, in a circle ${ACROSS} across. The book prints ${PRINTED.slice(0, -1).join(', ')} and ${PRINTED.at(-1)}.`,
  };
  if (told) return { right: false, state: 'wrong', words: `Now it misses. The worst of the nine is out by about ${tenth(w.by)}, at arc ${w.arc}.` };
  if (by === 0) return { right: true, state: 'right', words: 'It touches all three. Bending brought the sides down and held the top steady. Now make the prediction below.' };
  return { right: false, state: idle ? 'idle' : 'wrong', words: `The curve touches the post at 9. At 3 and 15 it is ${by > 0 ? 'too high. Bend it more.' : 'too low now. Bend it back a little.'}` };
}

/** Screen-reader summary of the bend-the-curve scene. */
export function bendSpoken(at: number, told: Guess | null): string {
  const fit = missed(at), w = worst(at);
  if (told) return `Curve at arcs 3 and 15: ${fit}. All nine chords shown; worst gap is about ${tenth(w.by)} at arc ${w.arc}.`;
  return `Three known posts stand at arcs 3, 9, and 15 (heights 120, 240, and 120). Curve status: ${fit}.`;
}

export const HIGH = 254;
const LEFT = 20, STEP = 20, BASE = 212, UP = 0.76;
const across = (arc: number) => LEFT + arc * STEP;
const up = (v: number) => round(BASE - v * UP);
/** A curve over the whole way round, from nothing to nothing. */
const curve = (of: (arc: Num) => number, y: (v: number) => number, stroke: string, width: number, more = '') => {
  const points: Point[] = [[across(0), y(0)]];
  for (let i = 1; i < 90; i++) points.push([across(i / 5), round(y(of(frac(i, 5))))]);
  points.push([across(ROUND), y(0)]);
  return `<path d="M${points.join('L')}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"${more}/>`;
};
const post = (arc: number, tall: number, width = 9, fill = TRUE) => rect(across(arc) - width / 2, up(tall), width, round(BASE - up(tall)), `fill="${fill}"`);
const known = KNOWN.map((a) => post(a, toNumber(knownChord(a, ROUND, ACROSS)!))).join('');
const floor = (marks: readonly number[]) => line([across(0), BASE], [across(ROUND), BASE], INK, 1.5) + marks.map((a) => label(across(a), BASE + 17, String(a), 'middle', INK, 14)).join('');
const foot = label(200, BASE + 36, 'arc, in parts of the way round', 'middle', INK, 14);
/** A small circle with one chord in it, at a corner of the drawing. */
const small = (cx: number, arc: number, words: string) => {
  const cy = 34, r = 26, at = (part: number): Point => { const a = (part / ROUND) * 2 * Math.PI; return [round(cx - r * Math.cos(a)), round(cy - r * Math.sin(a))]; };
  let art = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fffaf0" stroke="${EDGE}" stroke-width="2"/>`;
  if (arc === 3) for (let i = 1; i < 6; i++) art += line(at(3 * i), at(3 * i + 3), PALE, 1.5);
  return art + line(at(0), at(arc), TRUE, 4, ' stroke-linecap="round"') + label(cx, cy + r + 16, words, 'middle', INK, 13);
};

/** `grown` goes from 0 to 1 while the hidden chords rise. It is null until they are shown. */
export function bending(at: number, grown: number | null): string {
  const fits = at === FITS, by = toNumber(over(at));
  let art = small(40, 3, 'arc 3') + small(360, 9, 'arc 9') + floor([...ARCS, 15, ROUND]) + foot;
  if (grown !== null) art += HIDDEN.map((a) => post(a, real(a) * grown, 7, PALE)).join('');
  art += known;
  if (grown === null) art += HIDDEN.map((a) => label(across(a), BASE - 7, '?', 'middle', INK, 15)).join('');
  art += curve((a) => bent(a, at), up, fits ? ARC : RULE, 3);
  const top = up(ACROSS / 2);
  art += label(across(9), up(ACROSS) - 9, String(ACROSS), 'middle', TRUE);
  if (fits) return art + label(across(3) - 10, top - 5, '120', 'end', TRUE) + label(across(15) + 10, top - 5, '120', 'start', TRUE);
  for (const a of [3, 15]) art += line([across(a), top], [across(a), up(bent(a, at))], RULE_INK, 3);
  const words = `${tenth(by)} too ${by > 0 ? 'high' : 'low'}`;
  // Once the posts between are shown, the words stand only on the empty side.
  return art + (grown === null ? label(across(3) + 9, top + 30, words, 'start', RULE_INK, 14) : '') + label(across(15) - 9, top + 30, words, 'end', RULE_INK, 14);
}

/* Why the bent curve is Bhaskara's rule. The proportion and the added square are in note 2 to 213. The fitting and the pictures are ours. */

export const HOW = 5, HOW_HIGH = 254;
export function how(step: number): { art: string; caption: string } {
  const six = byProportion(3, ROUND, ACROSS), top = byProportion(LAST, ROUND, ACROSS), marks = [0, 3, 9, 15, ROUND], radius = ACROSS / 2;
  const best = toNumber(top.first), first = text(six.first), less = up(radius);
  if (step === 0) {
    const y = (v: number) => BASE - v * 1.6, of = (a: Num) => toNumber(byProportion(a, ROUND, ACROSS).first);
    const spot = (a: number, words: string, x: number, down: number, anchor: string) => dot([across(a), y(of(a))], 5, RULE) + label(x, y(of(a)) + down, words, anchor, RULE_INK);
    return {
      art: floor(marks) + foot + curve(of, y, RULE, 3) + spot(3, `3 × 15 = ${first}`, across(3) + 11, 18, 'start') + spot(9, `9 × 9 = ${text(top.first)}`, across(9), -11, 'middle') + spot(15, `15 × 3 = ${first}`, across(15) - 11, 18, 'end'),
      caption: `<b>Start with the first product.</b> Arc times rest of circle is 0 at both ends and peaks halfway, like a chord. At arc 3 it is ${first}.`,
    };
  }
  const plain = (a: Num) => bent(a, 0), rule = (a: Num) => bent(a, FITS), low = (a: Num) => toNumber(byProportion(a, ROUND, ACROSS).first);
  if (step === 1) return {
    art: floor(marks) + foot + post(LAST, ACROSS) + curve(low, up, '#b98f6f', 2, ' stroke-dasharray="4 4"') + curve(plain, up, RULE, 3) + label(across(9), up(ACROSS) - 9, String(ACROSS), 'middle', TRUE) + label(across(9) + 10, up(best) - 6, text(top.first), 'start', RULE_INK),
    caption: `<b>Match the peak.</b> Halfway, the first product is ${text(top.first)} and the chord is ${ACROSS}. So divide every product by ${text(top.first)} and multiply by ${ACROSS}.`,
  };
  if (step === 2) return {
    art: floor(marks) + foot + known + curve(plain, up, RULE, 3) + [3, 15].map((a) => line([across(a), less], [across(a), up(plain(a))], RULE_INK, 3)).join('') + label(across(9), up(ACROSS) - 9, String(ACROSS), 'middle', TRUE) +
      label(across(3) - 9, up(plain(3)) - 6, text(six.plain), 'end', RULE_INK) + label(across(15) + 9, up(plain(15)) - 6, text(six.plain), 'start', RULE_INK) + label(across(3) + 9, less + 22, String(radius), 'start', TRUE) + label(across(15) - 9, less + 22, String(radius), 'end', TRUE),
    caption: `<b>Spot the overshoot.</b> At arc 3 the curve gives ${html(six.plain)}, but the chord is ${radius}. The sides must come down while the peak stays put.`,
  };
  const part = mul(six.added, frac(1, 4)), need = add(top.first, part);
  if (step === 3) return {
    art: floor(marks) + foot + known + curve(plain, up, '#b98f6f', 2, ' stroke-dasharray="4 4"') + curve(rule, up, ARC, 3) + line([across(3) + 6, BASE - 18], [across(9) - 6, BASE - 18], INK, 2) + label(across(6), BASE - 27, `${text(six.complement)} to halfway`, 'middle', INK, 14) +
      label(across(9), up(ACROSS) - 9, String(ACROSS), 'middle', TRUE) + label(across(3) - 10, less - 5, String(radius), 'end', TRUE) + label(across(15) + 10, less - 5, String(radius), 'start', TRUE),
    caption: `<b>Pull the sides down.</b> Arc 3 needs ${text(need)}, not ${text(top.first)}: <span style="white-space:nowrap">${first} × ${ACROSS} ÷ ${text(need)} = ${radius}</span>. The extra ${text(part)} is a quarter of <span style="white-space:nowrap">6 × 6</span>, vanishing at halfway.`,
  };
  const side = 62, tile = (i: number) => 29 + i * 70, y0 = 84, cut = (side * toNumber(six.first)) / best, left = text(six.added);
  let art = label(200, 40, 'What to divide by, at arc 3', 'middle', INK, 16);
  for (let i = 0; i < 4; i++) art += rect(tile(i), y0, side, side, `fill="#fbe7a8" stroke="${EDGE}" stroke-width="2"`) + label(tile(i) + side / 2, y0 + 37, text(top.first), 'middle', INK, 16);
  art += rect(tile(4), y0, side, side, `fill="#fff" stroke="${EDGE}" stroke-width="2" stroke-dasharray="4 4"`) + rect(tile(4), round(y0 + cut), side, round(side - cut), `fill="#a9d3b8" stroke="${ARC}" stroke-width="2"`);
  art += label(tile(4) + side / 2, y0 + 23, `− ${first}`, 'middle', RULE_INK, 15) + label(tile(4) + side / 2, y0 + 54, left, 'middle', ARC_INK, 15);
  art += label(165, y0 + side + 26, `four ${text(top.first)}s`, 'middle', INK, 15) + label(tile(4) + side / 2, y0 + side + 26, '6 × 6', 'middle', ARC_INK, 15);
  art += label(200, y0 + side + 60, `five ${text(top.first)}s, less the first product`, 'middle', INK, 16);
  return { art, caption: `<b>Clear the quarter.</b> Multiply top and bottom by 4: divide by four ${text(top.first)}s plus the whole square, here ${left} — which is five ${text(top.first)}s minus the first product.` };
}

/** How far out the rule is, over the whole way round. */
export const GAP_HIGH = 200;
export function gaps(): string {
  const low = 92, y = (v: number) => low - v * 0.32, mid = 146, apart = (a: Num) => bent(a, FITS) - real(a), rule = (a: Num) => bent(a, FITS);
  let art = line([across(0), low], [across(ROUND), low], INK, 1.5) + curve(real, y, TRUE, 6) + curve(rule, y, '#f2a36e', 2);
  for (const a of KNOWN) art += line([across(a), low], [across(a), mid], EDGE, 1, ' stroke-dasharray="3 4"') + label(across(a), low + 17, String(a), 'middle', INK, 14) + dot([across(a), round(y(real(a)))], 4, INK);
  art += line([across(0), mid], [across(ROUND), mid], INK, 1.5) + curve(apart, (v) => mid - v * 64, RULE, 3);
  return art + label(200, 50, 'the rule, over', 'middle', RULE_INK, 14) + label(200, 68, 'the true chord', 'middle', TRUE, 14) + label(across(6), mid - 9, 'too short', 'middle', RULE_INK, 14) + label(38, mid - 30, 'too long', 'middle', RULE_INK, 14) + label(200, 190, `the gap, ${64 / 0.32} times taller`, 'middle', INK, 14);
}

/* Any of the nine arcs, on the circle. */

const near = (x: number) => x.toFixed(2);
const wrong = (arc: number) => { const g = gap(arc, ROUND, ACROSS); return g === 0 ? 'exact' : `about ${near(Math.abs(g))} too ${g > 0 ? 'long' : 'short'}`; };
const truth = (arc: number) => { const k = knownChord(arc, ROUND, ACROSS); return k ? text(k) : `about ${near(real(arc))}`; };
export const spoken = (arc: number) => `${arc} of ${ROUND} parts`;

/** Screen-reader summary of the circle-and-bars scene, without Unicode fractions. */
export function arcSpoken(arc: number): string {
  const { chord } = quickChord(arc, ROUND, ACROSS), book = PRINTED[arc - 1]!;
  const k = knownChord(arc, ROUND, ACROSS);
  const trueStr = k ? spokenNum(k) : `about ${near(real(arc))}`;
  return `Arc ${arc} of ${ROUND} on a circle ${ACROSS} across. Rule chord: ${spokenNum(chord)}. True chord: ${trueStr}. Book: ${book}.`;
}

/** What the drawing shows, in words. */
export function said(arc: number): string {
  const { chord } = quickChord(arc, ROUND, ACROSS), book = PRINTED[arc - 1]!;
  const verdict = gap(arc, ROUND, ACROSS) === 0 ? `The true chord is ${truth(arc)} too, and so is the book’s.` : `The true chord is ${truth(arc)}, so the rule is ${wrong(arc)}.`;
  const print = equal(chord, book) ? '' : Math.abs(toNumber(sub(chord, book))) < 0.5 ? ` The book prints ${book}.` : ` The book prints ${book}, though the rule’s number is nearer to ${book - 1}.`;
  return `For arc ${arc} the rule gives <b>${html(chord)}</b>. ${verdict}${print}`;
}

export const ROUND_HIGH = 212, CX = 104, CY = 106, R = 88;
const X = 212, UNIT = 0.74;
/** A point on the circle, so many eighteenths over the top from the left end of the diameter. */
const on = (part: number, r = R): Point => { const a = (part / ROUND) * 2 * Math.PI; return [round(CX - r * Math.cos(a)), round(CY - r * Math.sin(a))]; };

export function arcAt(x: number, y: number): number {
  if (y > CY) return x > CX ? LAST : 1;
  return Math.min(LAST, Math.max(1, Math.round((Math.atan2(CY - y, CX - x) / (2 * Math.PI)) * ROUND)));
}

export function circle(arc: number) {
  const start = on(0), end = on(arc);
  let art = `<circle cx="${CX}" cy="${CY}" r="${R}" fill="#fffaf0" stroke="${EDGE}" stroke-width="3"/>`;
  for (let i = 0; i < ROUND; i++) art += line(on(i, R - 5), on(i, R + 5), EDGE, 2);
  art += line(start, on(LAST), EDGE, 1.5, ' stroke-dasharray="4 5"');
  art += `<path d="M${start}A${R} ${R} 0 0 1 ${end}" fill="none" stroke="${ARC}" stroke-width="7" stroke-linecap="round"/>`;
  art += line(start, end, TRUE, 4, ' stroke-linecap="round"') + dot(start, 5, TRUE);
  art += label(CX, CY + 22, `${ACROSS} across`, 'middle', INK, 14) + label(CX, CY + 50, `arc ${arc} of ${ROUND}`, 'middle', ARC_INK, 16);
  const { chord } = quickChord(arc, ROUND, ACROSS), book = PRINTED[arc - 1]!;
  const rows = [[`Rule: ${text(chord)}`, toNumber(chord), RULE_INK, RULE], [`True: ${truth(arc)}`, real(arc), TRUE, TRUE], [`Book: ${book}`, book, INK, EDGE]] as const;
  rows.forEach(([words, long, ink, fill], i) => { art += label(X, 32 + i * 62, words, 'start', ink, 17) + rect(X, 40 + i * 62, round(long * UNIT), 14, `fill="${fill}"`); });
  return { art, handle: end };
}

/** Entry 213 with this arc. */
export function method(arc: number): string[] {
  const c = quickChord(arc, ROUND, ACROSS);
  return [
    `Call the way round ${ROUND}. The arc is ${arc}, and the rest of the circle is ${ROUND} − ${arc} = ${html(c.rest)}.`,
    `Multiply the two: ${arc} × ${html(c.rest)} = <b>${html(c.first)}</b>. This is the first product.`,
    `Square the way round: ${ROUND} × ${ROUND} = ${html(ROUND * ROUND)}. Take a quarter, ${html(c.quarter)}, and multiply by five: <b>${html(c.five)}</b>.`,
    `Take away the first product: ${html(c.five)} − ${html(c.first)} = <b>${html(c.remainder)}</b>.`,
    `Multiply the first product by four times the diameter, 4 × ${ACROSS} = ${html(c.fourDiameters)}: ${html(c.first)} × ${html(c.fourDiameters)} = ${html(c.taken)}.`,
    `Divide: ${html(c.taken)} ÷ ${html(c.remainder)} = <b>${html(c.chord)}</b>. That is the chord.`,
  ];
}
