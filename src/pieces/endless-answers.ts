/** One answer, then all of them, entries 259 to 263: take some off one side of a true sum and find what must come off the other. Two bars, and what the piece says about them. */
import { type FromOne, type Sum, fromOne, room, sides, slid, takenOff } from '../maths/endless-answers.ts';
import type { Pair } from '../maths/pulveriser.ts';

/** Bhaskara's two sets of numbers: 263, then 259. */
export const choices = [{ dividend: 17, divisor: 15, additive: 5 }, { dividend: 5, divisor: 3, additive: 23 }] as const satisfies readonly Sum[];

export interface Option { name: string; off: Pair }
/** A sum with everything the piece needs. `first` is what the button takes off, before the question. */
export interface Question extends FromOne { sum: Sum; free: Pair; first: Pair | null; options: Option[]; answers: string; /** The slider's last place, in steps up from the smallest pair. */ most: number }
export function question(which: number): Question {
  const sum = choices[which]!, r = fromOne(sum)!, free = room(sum, r.scaled), { dividend: a, divisor: b } = sum;
  const by = (m: number, n: number): Pair => ({ multiplier: m * b, quotient: n * a });
  const base = { ...r, sum, free, most: r.cuts + 4 };
  if (which === 0) return { ...base, first: { multiplier: b, quotient: 0 }, answers: `Take this many off the ${r.scaled.quotient}:`, options: [sum.additive, b, a, 20].map((n) => ({ name: `${n}`, off: { multiplier: b, quotient: n } })) };
  const { multiplier: m, quotient: n } = free;
  return { ...base, first: null, answers: 'Take this many steps:', options: [{ name: `${m} each`, off: by(m, m) }, { name: `${m} and ${n}`, off: by(m, n) }, { name: `${n} each`, off: by(n, n) }] };
}
/** The pair some steps up from the smallest. */
export const pairAt = (q: Question, k: number): Pair => slid(q.sum, q.answer, k);
export const spoken = (p: Pair) => `${p.multiplier} and ${p.quotient}`;

const minus = (x: number) => (x < 0 ? `−${-x}` : `${x}`);
const count = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
/** Keeps a sum on one line. */
const line = (s: string) => `<span class="line">${s}</span>`;
const left = ({ dividend, additive }: Sum, m: number) => `${dividend} × ${minus(m)} + ${additive}`;
const right = ({ divisor }: Sum, n: number) => `${divisor} × ${n}`;
const both = (s: Sum, p: Pair) => `${left(s, p.multiplier)} = ${right(s, p.quotient)}`;
const two = (p: Pair) => `<b>${p.multiplier}</b> and <b>${p.quotient}</b>`;

/** Where the person is: before the first move, asked, or stepping. `pick` is the chosen option, and stays until the slider moves. */
export interface Now { stage: 'start' | 'ask' | 'step'; pick: number; k: number }
export const opening = (q: Question): Now => ({ stage: q.first ? 'start' : 'ask', pick: -1, k: 0 });
export const isRight = (q: Question, pick: number) => {
  const o = q.options[pick];
  if (!o) return false;
  const t = takenOff(q.sum, q.scaled, o.off);
  return t.gap === 0 && t.pair.multiplier >= 0;
};
/** The slider's place after a right answer. */
export const landed = (q: Question, pick: number) => (q.scaled.multiplier - q.options[pick]!.off.multiplier - q.answer.multiplier) / q.sum.divisor;

const offNow = (q: Question, now: Now): Pair => q.options[now.pick]?.off ?? (now.stage === 'ask' && q.first ? q.first : { multiplier: 0, quotient: 0 });
export const pairNow = (q: Question, now: Now): Pair => (now.stage === 'step' ? pairAt(q, now.k) : takenOff(q.sum, q.scaled, offNow(q, now)).pair);

/** The line at the top of the piece: what to do now. */
export function ask(q: Question, { stage }: Now): string {
  const { sum: { dividend: a, divisor: b }, scaled, free } = q;
  if (stage === 'start') return `The two bars are equally long. Take ${b} off the ${scaled.multiplier} and see what happens.`;
  if (stage === 'step' && !q.first) return `${spoken(q.answer)} are the smallest pair. Now go up: both numbers step together, by ${b} and by ${a}.`;
  if (stage === 'step') return `Now both numbers step together, by ${b} and by ${a}. Go down as far as you can, then up.`;
  if (q.first) return `Now the bars are not level. How many must come off the ${scaled.quotient} to make them level again?`;
  return `One step takes ${b} off the ${scaled.multiplier} and ${a} off the ${scaled.quotient}. There is room for ${count[free.multiplier]} ${b}s, but for ${count[free.quotient]} ${a}s. How many steps?`;
}

export function sceneSpoken(q: Question, now: Now): string {
  const p = pairNow(q, now), t = sides(q.sum, p);
  const level = t.left === t.right ? 'Both bars are level.' : `Bottom bar is ${Math.abs(t.right - t.left)} ${t.right > t.left ? 'longer' : 'shorter'}.`;
  return `Top bar ${left(q.sum, p.multiplier)} equals ${t.left}. Bottom bar ${right(q.sum, p.quotient)} equals ${t.right}. ${level}`;
}

/** What the piece says about the last move. */
export function verdict(q: Question, now: Now): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const { sum, scaled, unit, answer, free, cuts } = q, { dividend: a, divisor: b } = sum, p = pairNow(q, now), t = sides(sum, p);
  const from = `${two(scaled)} are ${sum.additive} times the pair in ${line(both({ ...sum, additive: 1 }, unit))}.`;
  if (now.stage === 'start') return { right: false, state: 'idle', words: from };
  if (now.pick < 0 && now.stage === 'ask') return q.first
    ? { right: false, state: 'idle', words: `The top bar lost ${b} lots of ${a}, which is ${a * b}. The bottom bar is made of ${b}s.` }
    : { right: false, state: 'idle', words: `New sum: ${a} times a number, plus ${sum.additive}, must divide by ${b}. <b>${scaled.multiplier}</b> works, and gives <b>${scaled.quotient}</b>.` };
  if (now.pick >= 0) {
    const { off } = q.options[now.pick]!, { lost, gap } = takenOff(sum, scaled, off);
    if (!q.first) {
      if (p.multiplier < 0) return { right: false, state: 'wrong', words: `Level, but ${count[free.quotient]} ${b}s are ${off.multiplier}, and the ${scaled.multiplier} hasn’t got that many. It would end below zero, at ${minus(p.multiplier)}.` };
      if (gap) return { right: false, state: 'wrong', words: `That leaves ${two(p)}. But ${line(`${left(sum, p.multiplier)} = ${t.left}`)}, and ${line(`${right(sum, p.quotient)} = ${t.right}`)}. The bottom bar took more steps, so it is ${-gap} too short.` };
      return { right: true, state: 'right', words: `✓ Right: ${two(p)}. ${line(both(sum, p))}, both ${t.left}. The ${scaled.quotient} had room for ${free.quotient - cuts} more steps, but the ${scaled.multiplier} did not. Both must take the same number.` };
    }
    if (gap > 0) return { right: false, state: 'wrong', words: `Too little. ${off.quotient} lots of ${b} are ${lost.right}, but the top bar lost ${lost.left}. The bottom bar is still ${gap} too long.` };
    if (gap < 0) return { right: false, state: 'wrong', words: `Too much. ${off.quotient} lots of ${b} are ${lost.right}, but the top bar lost only ${lost.left}. Now the bottom bar is ${-gap} too short.` };
    return { right: true, state: 'right', words: `✓ Level again! The top bar lost ${b} lots of ${a}. The bottom bar lost ${a} lots of ${b}. Both are ${a * b}. So ${two(p)} work too: ${line(both(sum, p))}.` };
  }
  const said = `${line(both(sum, p))}, both ${t.left}.`;
  if (now.k === 0) {
    const spare = room(sum, answer).quotient;
    return { right: true, state: 'right', words: `✓ ${two(p)} are the smallest pair. ${said} ${spare ? `The ${p.multiplier} has no room for another ${b}, so the ${p.quotient} must stop too.` : `There is no room for another ${b} or ${a}. Next, try 5 and 3 in Change the puzzle.`}` };
  }
  if (now.k === q.most) return { right: false, state: 'idle', words: `${said} Only the slider stops here. The next pairs are ${spoken(pairAt(q, now.k + 1))}, then ${spoken(pairAt(q, now.k + 2))}, and so on for ever.` };
  return { right: false, state: 'idle', words: `${two(p)} work: ${said} A step is ${b} lots of ${a} on top and ${a} lots of ${b} below. Both are ${a * b}, so the bars stay level.` };
}

/** What the bars are made of. */
export const key = ({ sum }: Question) => `One cell is ${sum.dividend} on top and ${sum.divisor} below. The dark ${sum.additive === 5 ? 'strip is the 5, drawn wider than it is' : `block is the ${sum.additive}`}.`;

const INK = '#33221a', TOP = '#e9bd7c', TOP2 = '#dfa95f', BOTTOM = '#c4cf9f', BOTTOM2 = '#aebd82', EXTRA = '#a85f0c', LEVEL = '#4d6b1f', CUT = '#a5341b';
export const SIZE = { x: 0, y: 0, w: 360, h: 150 };
const X = 14, WIDE = 332, HIGH = 38, ROW = { top: 26, bottom: 80 } as const, LINE = { top: 17, bottom: 138 } as const;
/** The number added is never drawn narrower than this, or it couldn't be seen. */
const SEEN = 5;

const n = (x: number) => Number(x.toFixed(2));
const words = (x: number, y: number, s: string, fill = INK, anchor = 'start', size = 15) => `<text x="${n(x)}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${s}</text>`;
type Row = 'top' | 'bottom';

/** How long the two bars are, and how much fits across the drawing. While the bars move, these are between two states. */
export interface Lengths { top: number; bottom: number; full: number }
export function lengths(q: Question, now: Now): Lengths {
  const t = sides(q.sum, pairNow(q, now)), one = q.sum.dividend * q.sum.divisor;
  return { top: t.left, bottom: t.right, full: Math.max(sides(q.sum, q.scaled).left + one, t.left) };
}
export const between = (a: Lengths, b: Lengths, part: number): Lengths =>
  ({ top: a.top + (b.top - a.top) * part, bottom: a.bottom + (b.bottom - a.bottom) * part, full: a.full + (b.full - a.full) * part });

interface Bar { row: Row; at: (length: number) => number; length: number; cell: number; extra: number; /** Where the first step mark stands, and how long a step is. */ base: number; step: number; /** What has been taken off is drawn pale up to here. */ was: number }
function bar({ row, at, length, cell, extra, base, step, was }: Bar): string {
  const y = ROW[row], end = at(length), [plain, dark] = row === 'top' ? [TOP, TOP2] : [BOTTOM, BOTTOM2];
  let art = '', from = base;
  if (was > length) art += `<rect x="${n(end)}" y="${y}" width="${n(at(was) - end)}" height="${HIGH}" fill="#fff" fill-opacity=".55" stroke="${CUT}" stroke-width="1.3" stroke-dasharray="4 3"/>`;
  art += `<rect x="${X}" y="${y}" width="${n(end - X)}" height="${HIGH}" fill="${plain}"/>`;
  for (let i = 0; from < length; i++, from += step) if (i % 2 === 0) art += `<rect x="${n(at(from))}" y="${y}" width="${n(at(Math.min(from + step, length)) - at(from))}" height="${HIGH}" fill="${dark}"/>`;
  const last = Math.max(length, was);
  if (at(cell) - X >= 3) for (let v = extra + cell; v < last - 0.01; v += cell) art += `<line x1="${n(at(v))}" x2="${n(at(v))}" y1="${y}" y2="${y + HIGH}" stroke="${v < length ? '#7a5a44' : CUT}" stroke-width=".7" opacity="${v < length ? 0.7 : 0.35}"/>`;
  for (let v = base; v < last - 0.01; v += step) if (v > 0) art += `<line x1="${n(at(v))}" x2="${n(at(v))}" y1="${y}" y2="${y + HIGH}" stroke="${v <= length ? INK : CUT}" stroke-width="1.6"/>`;
  if (extra) art += `<rect x="${X}" y="${y}" width="${n(Math.min(Math.max(at(extra) - X, SEEN), end - X))}" height="${HIGH}" fill="${EXTRA}"/>`;
  return `${art}<rect x="${X}" y="${y}" width="${n(end - X)}" height="${HIGH}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
}

/** The red words beside each sum: what came off, what is wrong, or how many steps there are. */
export function notes(q: Question, now: Now): Record<Row, string> {
  const { sum: { dividend: a, divisor: b }, cuts } = q, off = offNow(q, now), t = takenOff(q.sum, q.scaled, off);
  if (now.stage === 'start' || (now.stage === 'ask' && !q.first && now.pick < 0)) return { top: '', bottom: '' };
  if (now.pick >= 0 || now.stage === 'ask') {
    const top = q.first ? `${b} lots of ${a} off` : `${off.multiplier / b} steps off`;
    return { top, bottom: t.gap ? `${Math.abs(t.gap)} too ${t.gap > 0 ? 'long' : 'short'}` : q.first ? `${a} lots of ${b} off` : `${off.quotient / a} steps off` };
  }
  if (now.k === 0) return { top: `no room for another ${b}`, bottom: q.free.quotient > cuts ? `room for ${q.free.quotient - cuts} more ${a}s` : `no room for another ${a}` };
  const up = `${now.k} step${now.k === 1 ? '' : 's'} up from`;
  return { top: `${up} ${q.answer.multiplier}`, bottom: `${up} ${q.answer.quotient}` };
}

/** The two bars. `at` gives lengths on the way while they move. The words are always those of `now`. */
export function drawing(q: Question, now: Now, at: Lengths = lengths(q, now)): string {
  const { sum, answer, scaled } = q, p = pairNow(q, now), t = sides(sum, p), note = notes(q, now), start = sides(sum, scaled).left;
  const x = (length: number) => X + (WIDE * length) / at.full, step = sum.dividend * sum.divisor, base = sides(sum, answer).left % step;
  // Before the steps are met, the bars show no blocks.
  const from = now.stage === 'step' || !q.first ? base : Infinity;
  let art = bar({ row: 'top', at: x, length: at.top, cell: sum.dividend, extra: sum.additive, base: from, step, was: start })
    + bar({ row: 'bottom', at: x, length: at.bottom, cell: sum.divisor, extra: 0, base: from, step, was: start });
  const a = x(at.top), b = x(at.bottom), foot = ROW.bottom + HIGH;
  if (Math.abs(a - b) > 1) art += `<rect x="${n(Math.min(a, b))}" y="${ROW.bottom}" width="${n(Math.abs(a - b))}" height="${HIGH}" fill="${b > a ? '#e9a793' : '#f7ddd3'}" stroke="${CUT}" stroke-width="1.5"/><line x1="${n(a)}" x2="${n(a)}" y1="${ROW.top - 4}" y2="${foot + 4}" stroke="${CUT}" stroke-width="2.5" stroke-dasharray="5 4"/>`;
  else art += `<line x1="${n(a)}" x2="${n(a)}" y1="${ROW.top - 4}" y2="${foot + 4}" stroke="${LEVEL}" stroke-width="4"/>`;
  return `${art}${words(X, LINE.top, `${left(sum, p.multiplier)} = ${t.left}`)}${words(X, LINE.bottom, `${right(sum, p.quotient)} = ${t.right}`)}`
    + (note.top && words(X + WIDE, LINE.top, note.top, CUT, 'end', 14)) + (note.bottom && words(X + WIDE, LINE.bottom, note.bottom, CUT, 'end', 14));
}

export interface Step { caption: string; art: string }
/** Bhaskara's steps (263, with 258 for going down and 262 for going up), with their reasons. */
export function method(q: Question): Step[] {
  const { sum, unit, scaled, cuts, answer, free } = q, { dividend: a, divisor: b, additive: c } = sum;
  const one = { ...sum, additive: 1 }, small = sides(one, unit).left, start = sides(sum, scaled).left, area = a * b;
  const alone = (v: number) => X + (WIDE * v) / small, many = (v: number) => X + (WIDE * v) / start;
  const plain = { base: Infinity, step: area, was: 0 };
  const sums = (above: string, below: string) => words(X, LINE.top, above) + words(X, LINE.bottom, below);
  let copies = '';
  for (let i = 0; i < c; i++) {
    const x = many(i * small), w = many(small) - X;
    copies += `<rect x="${n(x)}" y="${ROW.top}" width="${n(w)}" height="${HIGH}" fill="${TOP}"/><rect x="${n(x)}" y="${ROW.top}" width="${n(Math.max(w / small, 4))}" height="${HIGH}" fill="${EXTRA}"/><rect x="${n(x)}" y="${ROW.top}" width="${n(w)}" height="${HIGH}" fill="none" stroke="${INK}"/><rect x="${n(x)}" y="${ROW.bottom}" width="${n(w)}" height="${HIGH}" fill="${BOTTOM}" stroke="${INK}"/>`;
  }
  // One step, as a block of dots: rows for the top bar, columns for the bottom bar.
  const gap = Math.min(24, 112 / b, 150 / a), x0 = 24, y0 = 75 - (gap * b) / 2;
  let dots = `<rect x="${n(x0 - 4)}" y="${n(y0 - 4)}" width="${n(gap * a + 8)}" height="${n(gap * b + 8)}" rx="5" fill="#fff" stroke="${INK}"/>`;
  dots += `<rect x="${n(x0)}" y="${n(y0)}" width="${n(gap * a)}" height="${n(gap)}" fill="${TOP2}"/><rect x="${n(x0)}" y="${n(y0)}" width="${n(gap)}" height="${n(gap * b)}" fill="${BOTTOM2}" fill-opacity=".8"/>`;
  for (let r = 0; r < b; r++) for (let col = 0; col < a; col++) dots += `<circle cx="${n(x0 + (col + 0.5) * gap)}" cy="${n(y0 + (r + 0.5) * gap)}" r="${n(gap * 0.28)}" fill="${INK}"/>`;
  dots += words(200, 55, `${b} rows of ${a}`, '#8a5208') + words(200, 80, `${a} columns of ${b}`, LEVEL) + words(200, 105, `${area} either way`);
  // All the pairs in reach, each marked where its bars end.
  const top = 3, first = 0, full = sides(sum, pairAt(q, first + top + 1)).left, all = (v: number) => X + (WIDE * v) / full;
  let marks = '';
  for (let k = first; k <= first + top; k++) {
    const p = pairAt(q, k), x = all(sides(sum, p).left);
    marks += `<line x1="${n(x)}" x2="${n(x)}" y1="${ROW.top - 4}" y2="${ROW.bottom + HIGH + 4}" stroke="${LEVEL}" stroke-width="4"/>${words(x, LINE.top, `${p.multiplier}`, INK, 'middle')}${words(x, LINE.bottom, `${p.quotient}`, INK, 'middle')}`;
  }
  const end = { length: full, base: sides(sum, answer).left % area, step: area, was: 0 };
  return [
    {
      caption: `Solve it once, with only 1 to add. Here ${a} is the <b>dividend</b> and ${b} the <b>divisor</b>. The number to multiply by, ${unit.multiplier}, is the <b>multiplier</b>. The result of the division, ${unit.quotient}, is the <b>quotient</b>.${q.first ? ' The dark strip, the 1, is drawn too wide.' : ''}`,
      art: sums(`${left(one, unit.multiplier)} = ${small}`, `${right(one, unit.quotient)} = ${small}`) + bar({ row: 'top', at: alone, length: small, cell: a, extra: 1, ...plain }) + bar({ row: 'bottom', at: alone, length: small, cell: b, extra: 0, ...plain }),
    },
    {
      caption: `To add ${c}, lay ${c} copies end to end. Each copy is level, so the whole is level. The ${c} ones, dark and drawn wider than they are, make the ${c}. The multiplier is ${line(`${c} × ${unit.multiplier} = <b>${scaled.multiplier}</b>`)}, and the quotient ${line(`${c} × ${unit.quotient} = <b>${scaled.quotient}</b>`)}.`,
      art: sums(`${left(sum, scaled.multiplier)} = ${start}`, `${right(sum, scaled.quotient)} = ${start}`) + copies,
    },
    {
      caption: `Step down: ${b} off the multiplier, ${a} off the quotient. The bars lose ${b} rows of ${a} and ${a} columns of ${b}: the same block, so they stay level. ${free.multiplier === free.quotient ? `Both have room for ${count[cuts]} steps.` : `The multiplier has room for only ${count[cuts]}, so take ${count[cuts]}.`} That leaves ${two(answer)}.`,
      art: dots,
    },
    {
      caption: `Going up is the same step, added. Nothing runs out, so there is no last pair: ${[1, 2, 3].map((k) => spoken(pairAt(q, first + k))).join(', then ')}, and so on for ever.`,
      art: bar({ row: 'top', at: all, cell: a, extra: c, ...end }) + bar({ row: 'bottom', at: all, cell: b, extra: 0, ...end }) + marks,
    },
  ];
}
