/** The line of six syllables of entry 113, to tap out and to count, and the stanza of four lines of entries 130 to 132. */
import { run } from '../maths/eight-doors.ts';
import { type Line, byLong, every, flip, kindOf, lines, longs, stanzas } from '../maths/long-and-short.ts';

export const SYLLABLES = 6;
/** Any number of long syllables, or exactly three. */
export type Question = 'any' | 'three';
export const questions: readonly Question[] = ['any', 'three'];
export const FIRST: Question = 'any';
/** The first guess on screen. It is wrong for both questions. */
export const START = 9;
export const HIGHEST = 9999;
const THREE = 3;

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const word = (n: number) => COUNT[n]!;
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;

export const choice = (q: Question) => (q === 'any' ? 'Any number long' : 'Exactly three long');
export const goal = (q: Question) => (q === 'any'
  ? 'Tap syllables to change them. How many rhythms can a line of six have?'
  : 'Make three syllables long. How many rhythms have exactly three long?');
export const answer = (q: Question): bigint => (q === 'any' ? every(SYLLABLES)! : byLong(SYLLABLES)![THREE]!);

/** The line as it stands, and every rhythm made so far, in the order they were found. */
export interface Made { now: Line; found: readonly Line[]; fresh: boolean }
const SHORT: Line = 's'.repeat(SYLLABLES);
/** A pattern of our own, with both sorts of syllable. */
const OPENING: Line = 'slssls';
export const opening: Made = { now: OPENING, found: [OPENING], fresh: false };
export function tap(m: Made, at: number): Made {
  const now = flip(m.now, at), fresh = !m.found.includes(now);
  return { now, fresh, found: fresh ? [...m.found, now] : m.found };
}
export const syllable = (line: Line, at: number) => (line[at] === 'l' ? 'long' : 'short');

const counted = (q: Question, found: readonly Line[]) => (q === 'any' ? found.length : found.filter((l) => longs(l) === THREE).length);

export function status(q: Question, m: Made): string {
  const k = longs(m.now), n = counted(q, m.found), all = BigInt(n) === answer(q);
  const now = k === 0 ? 'All six are short' : k === SYLLABLES ? 'All six are long' : `${cap(word(k))} long and ${word(SYLLABLES - k)} short`;
  if (q === 'three' && k !== THREE) return `<b>${now}.</b> Make ${word(Math.abs(THREE - k))} ${k < THREE ? 'more long' : 'of the long ones short'}.`;
  if (all) return `<b>${now}.</b> You have found all ${n}, and there are no more.`;
  if (m.found.length === 1) return `<b>${now}.</b> That is one rhythm already.`;
  if (!m.fresh) return `<b>${now}.</b> This one is in its column already.`;
  return `<b>${now}.</b> A new rhythm. You have found ${n}${q === 'three' ? ' with three long' : ''}.`;
}

export const PROMPT = { right: false, state: 'idle' as const, words: 'Type your guess and press Check. You don’t have to find them all first.' };
export const NOT_WHOLE = { right: false, state: 'wrong' as const, words: `Type a whole number from 1 to ${HIGHEST}.` };

export function guess(q: Question, n: number): { right: boolean; state: 'wrong' | 'right'; words: string } {
  const right = answer(q), g = BigInt(n);
  if (q === 'any') {
    if (g === right) return { right: true, state: 'right', words: `✓ Solved! Yes, <b>${right}</b>. Each syllable is long or short, so each one doubles the number: ${Array.from({ length: SYLLABLES }, (_, i) => every(i + 1)).join(', ')}.` };
    const other = Array.from({ length: 12 }, (_, i) => i + 1).find((k) => every(k) === g);
    if (other) return { right: false, state: 'wrong', words: `Too ${g < right ? 'few' : 'many'}. ${n} is the number for a line of ${other === 1 ? 'one syllable' : `${other} syllables`}. This line has six.` };
    if (n === SYLLABLES + 1) return { right: false, state: 'wrong', words: `Too few. ${n} counts how many are long, from none to six. It matters which ones are long, too.` };
    if (n === 2 * SYLLABLES) return { right: false, state: 'wrong', words: `Too few. ${n} is 2 for each syllable, added up. But either sort of first syllable can go with either sort of second.` };
    if (n === SYLLABLES ** 2) return { right: false, state: 'wrong', words: `Too few. ${n} is 6 × 6, but each syllable has only two choices.` };
    if (g === right - 1n) return { right: false, state: 'wrong', words: 'Only one too few. Did you leave out the line with all six short, or all six long?' };
    return { right: false, state: 'wrong', words: g < right ? `${n} is too few. Look at the first two syllables alone. How many rhythms do they have? And the first three?` : `${n} is too many. A line of one syllable has only 2 rhythms. How many are there with a second syllable?` };
  }
  const steps = run(SYLLABLES, THREE)!, line = sum(steps.map((s) => s.left).join(' × ')), ordered = steps.reduce((p, s) => p * s.left, 1), orders = BigInt(ordered) / right;
  if (g === right) return { right: true, state: 'right', words: `✓ Solved! Yes, <b>${right}</b>. ${line} = ${ordered} picks the long ones in order. The same three can be picked in ${orders} orders, so divide: ${sum(`${ordered} ÷ ${orders} = ${right}`)}.` };
  if (n === ordered) return { right: false, state: 'wrong', words: `Too many. ${n} is ${line}, which picks the long ones one after another. The same three, picked in another order, give the same rhythm.` };
  const same = byLong(SYLLABLES)!.map((w, k) => (w === g ? k : -1)).filter((k) => k >= 0);
  if (same.length) return { right: false, state: 'wrong', words: `Too few. ${n} is the number with ${same.map(word).join(' long, and also with ')} long.` };
  if (g * 2n === right) return { right: false, state: 'wrong', words: `Too few. ${n} is the number with three long when the first syllable is one of them. It can also be short.` };
  if (g * 2n === every(SYLLABLES)) return { right: false, state: 'wrong', words: `Too many. ${n} is half of all the rhythms. Three is half of six, but many rhythms have more long than short, or fewer.` };
  return { right: false, state: 'wrong', words: g < right ? `${n} is too few. Leave the first syllable long, and see how many ways there are to place the other two.` : `${n} is too many. Did you count the same three long syllables more than once, picked in another order?` };
}

const INK = '#2d2216', RED = '#8c3320', NEW = '#d9731f', BLUE = '#1b6480', PALE = '#ead9b4', LEAF = '#f6e6c0', FAINT = '#7a6647';
const label = (x: number, y: number, words: string, fill = INK, size = 14, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${words}</text>`;
const n2 = (x: number) => Number(x.toFixed(2));

/** A line as strokes, a long stroke for a long syllable. `x` and `y` are its top left corner, `step` the room for a syllable. */
function strokes(line: Line, x: number, y: number, step: number, h: number, fill: string | ((i: number) => string) = INK): string {
  return [...line].map((s, i) => {
    const w = step * (s === 'l' ? 0.78 : 0.3);
    return `<rect x="${n2(x + step * i + (step - w) / 2)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${n2(Math.min(h, w) * 0.3)}" fill="${typeof fill === 'string' ? fill : fill(i)}"/>`;
  }).join('');
}

export const SIZE = { x: 0, y: 0, w: 400, h: 236 };
const BASE = 188, HIGH = 8.5, WIDE = 55, TILE = 49;
const columnAt = (k: number) => 7.5 + k * WIDE;

/** The seven columns, one for each number of long syllables, with some of the rhythms in them. */
function columns(found: readonly Line[], now?: Line, fresh = false, lit?: number): string {
  let art = '';
  for (let k = 0; k <= SYLLABLES; k++) {
    const x = columnAt(k);
    art += `<rect x="${x + 1.5}" y="${BASE + 1}" width="${WIDE - 3}" height="22" rx="4" fill="${lit === k ? RED : PALE}"/>` + label(x + WIDE / 2, BASE + 17, String(k), lit === k ? '#fff' : INK, 15);
    found.filter((l) => longs(l) === k).forEach((l, i) => {
      const y = BASE - (i + 1) * HIGH, on = l === now;
      const tile = (on ? `<rect x="${x + 1.5}" y="${n2(y - 0.8)}" width="${WIDE - 3}" height="${HIGH}" rx="2" fill="#ffc77d" stroke="${RED}" stroke-width="0.8"/>` : '') + strokes(l, x + (WIDE - TILE) / 2, y + 1.4, TILE / SYLLABLES, 4.4);
      art += on && fresh ? `<g class="fresh">${tile}</g>` : tile;
    });
  }
  return art + label(200, 229, 'number of long syllables in the line', FAINT);
}

/** What people have found so far. */
export function tally(q: Question, m: Made): string {
  const n = counted(q, m.found);
  // The first two columns stay low, so the count has room above them.
  return columns(m.found, m.now, m.fresh, q === 'three' ? THREE : undefined)
    + label(62, 44, String(n), INK, 34) + label(62, 66, q === 'any' ? `rhythm${n === 1 ? '' : 's'} found` : 'with three', INK) + (q === 'three' ? label(62, 83, 'long found', INK) : '')
    + (m.found.length < 3 ? label(266, 84, 'Each new rhythm lands in a', FAINT) + label(266, 103, 'column, by how many are long.', FAINT) : '');
}

/** The lines whose doubling is drawn. The two between three and six are only said. */
const DOUBLED = [1, 2, 3, 6] as const;
export const steps = (q: Question) => (q === 'any' ? DOUBLED.length : 4);

function doubled(n: (typeof DOUBLED)[number]): string {
  const all = lines(n)!, half = all.length / 2, across = n === 6 ? 2 : 1, rows = half / across;
  const step = { 1: 80, 2: 56, 3: 44, 6: 14 }[n], high = n === 6 ? 10.4 : 32, thick = n === 6 ? 5.4 : 15, top = 118 - (rows * high) / 2;
  const art = all.map((l, i) => {
    const side = i < half ? 0 : 1, j = i % half, cell = 196 / across;
    const x = side * 204 + Math.floor(j / rows) * cell + (cell - step * n) / 2, y = top + (j % rows) * high + (high - thick) / 2;
    return strokes(l, x, y, step, thick, (s) => (s === n - 1 ? NEW : INK));
  }).join('');
  return `<rect x="0" y="0" width="196" height="206" rx="8" fill="${LEAF}"/><rect x="204" y="0" width="196" height="206" rx="8" fill="${LEAF}"/>` + label(98, 21, n === 1 ? 'short' : 'last one short', RED) + label(302, 21, n === 1 ? 'long' : 'last one long', RED)
    + art + label(200, 229, `${half} + ${half} = ${all.length}`, INK, 17);
}

/** The long syllables of the example, in the order they are picked: the second, the fourth and the fifth. */
const PICKED = [1, 3, 4] as const;
const PLACE = ['1st', '2nd', '3rd', '4th', '5th', '6th'];

/** Bhaskara's two rows, with the results as far as step `done`. */
function rows(done: number): string {
  let art = `<rect x="${39 + (done - 1) * 60}" y="1" width="46" height="66" rx="6" fill="#ffe0a8"/>` + label(8, 18, '×', INK, 15, 'start') + label(8, 38, '÷', INK, 15, 'start') + label(8, 62, '=', RED, 15, 'start') + `<line x1="8" y1="45" x2="392" y2="45" stroke="${FAINT}"/>`;
  for (const s of run(SYLLABLES)!) {
    const x = 62 + (s.chosen - 1) * 60, on = s.chosen <= done;
    art += label(x, 18, String(s.left), on ? INK : FAINT, 15) + label(x, 38, String(s.chosen), on ? INK : FAINT, 15) + (on ? label(x, 62, String(s.ways), RED, 16) : '');
  }
  return art;
}

function picked(j: number): string {
  const all = lines(SYLLABLES)!.filter((l) => longs(l) === j).reverse(), across = j === 1 ? 3 : 5, cell = 400 / across, set = PICKED.slice(0, j);
  const line = [...SHORT].map((s, i) => (set.includes(i as 1) ? 'l' : s)).join(''), room = 300 / j;
  const same = j === 1 ? label(200, 104, 'Any of the six can be the long one:', INK) : label(4, 90, 'last one', INK, 14, 'start') + label(4, 107, 'picked:', INK, 14, 'start')
    + set.map((at, i) => strokes(line, 84 + room * (i + 0.5) - 45, 82, 15, 7, (s) => (s === at ? NEW : INK)) + label(84 + room * (i + 0.5), 110, PLACE[at]!, '#a34d0c')).join('');
  return rows(j) + same + `<rect x="0" y="122" width="400" height="112" rx="8" fill="${LEAF}"/>`
    + all.map((l, i) => strokes(l, (i % across) * cell + (cell - 69) / 2, 178 - (Math.ceil(all.length / across) * 26) / 2 + Math.floor(i / across) * 26 + 10, 11.5, 6)).join('');
}

export function method(q: Question, i: number): { art: string; caption: string } {
  if (q === 'any') {
    const n = DOUBLED[i]!, half = every(n)! / 2n;
    const caption = [
      'Take a line of one syllable. It is short or it is long, so there are <b>2</b> rhythms.',
      `Add a second syllable. Either of the 2 rhythms can go on with a short one or with a long one. So write them down twice: ${sum(`${half} + ${half} = <b>${every(n)}</b>`)}.`,
      `Add a third. Each of the ${half} can end short or long, so the number doubles again: ${sum(`${half} + ${half} = <b>${every(n)}</b>`)}. No rhythm comes up twice, because the two sides end differently.`,
      `Every further syllable doubles the number again: ${every(4)} for four, ${every(5)} for five and <b>${every(6)}</b> for six. Here they all are. The first five syllables are the same on both sides, and only the last one differs.`,
    ][i]!;
    return { art: doubled(n), caption };
  }
  const r = run(SYLLABLES)!, s = r[i]!, before = r[i - 1]?.ways;
  if (i === 3) {
    const all = byLong(SYLLABLES)!;
    return {
      art: columns(lines(SYLLABLES)!, undefined, false, THREE) + all.map((w, k) => label(columnAt(k) + WIDE / 2, BASE - Number(w) * HIGH - 4.5, String(w), RED, 15)).join(''),
      caption: `The rule goes on to the end of the row: ${r.slice(3).map((x) => x.ways).join(', ')}. It leaves out the rhythm with no long syllable, so count that one too. Now every rhythm has its column: ${sum(all.slice(0, 4).join(' + '))} ${sum(`+ ${all.slice(4).join(' + ')} = <b>${every(SYLLABLES)}</b>`)}. Six doublings give the same.`,
    };
  }
  return { art: picked(s.chosen), caption: [
    `Counting by long syllables is choosing which ones are long. Write 6 down to 1, and under it 1 up to 6. One long syllable can stand in any of 6 places: ${sum(`6 ÷ 1 = <b>${s.ways}</b>`)}.`,
    `Make another of the other ${s.left} long: ${sum(`${before} × ${s.left} = ${s.counted}`)}. But this counts every rhythm twice, because either of its long syllables can be the last one picked. So divide by 2: ${sum(`${s.counted} ÷ 2 = <b>${s.ways}</b>`)}.`,
    `Make one of the other ${s.left} long as well: ${sum(`${before} × ${s.left} = ${s.counted}`)}. This counts every rhythm three times, because any of its three long syllables can be the last one picked. So divide by 3: ${sum(`${s.counted} ÷ 3 = <b>${s.ways}</b>`)}.`,
  ][i]! };
}

/** Syllables in a line of the anushtubh (132). */
export const EIGHT = 8;
export const KINDS = 3;
export const STANZA = { x: 0, y: 0, w: 400, h: 246 };
/** Two lines of one syllable each: the sides of the grid. */
const PAIRS = lines(2)!.toSorted().reverse();
/** All 16 stanzas of one syllable a line, row by row. A row has lines 1 and 2 in common, a column lines 3 and 4. */
export const grid = PAIRS.map((down) => PAIRS.map((across) => [...down, ...across] as [Line, Line, Line, Line]));
/** At each step, the kind that is counted and the kinds that are taken out. */
const order = ['alike', 'alternate', 'unlike'] as const;
export type Look = 'counted' | 'out' | 'waiting';
export function look(four: readonly [Line, Line, Line, Line], i: number): Look {
  const k = order.indexOf(kindOf(four));
  return k === i ? 'counted' : k < i ? 'out' : 'waiting';
}

const CELL = { x: 108, y: 48, w: 72, h: 43 };
const FILL: Record<Look, string> = {
  counted: `fill="#ffc77d" stroke="${RED}" stroke-width="2.5"`,
  out: `fill="#fff" stroke="${FAINT}" stroke-width="1.5" stroke-dasharray="4 3"`,
  waiting: `fill="${LEAF}" stroke="#cdb98c" stroke-width="1"`,
};
/** Lines of one syllable, one under the other. */
const stack = (four: readonly Line[], x: number, y: number) => four.map((l, k) => strokes(l, x - 17, y + k * 9 + (k > 1 ? 1 : 0), 34, 5.5, k % 2 ? BLUE : INK)).join('');

export function stanza(i: number): { art: string; caption: string } {
  const small = stanzas(1)!, s = stanzas(EIGHT)!, { x, y, w, h } = CELL;
  const art = label(4, 40, 'lines 1 and 2', INK, 14, 'start') + label(x + 2 * w, 13, 'lines 3 and 4')
    + PAIRS.map((p, k) => stack([...p], 62, y + k * h + 14) + stack([...p], x + k * w + w / 2, 22)).join('')
    + grid.map((row, r) => row.map((four, c) => `<rect x="${x + c * w + 3}" y="${y + r * h + 1.5}" width="${w - 6}" height="${h - 3}" rx="5" ${FILL[look(four, i)]}/>` + stack(four, x + c * w + w / 2, y + r * h + 4.75)).join('')).join('')
    + label(x + 2 * w, 239, [`${small.alike}`, `${small.pairs} − ${small.alike} = ${small.alternate}`, `${small.all} − ${small.pairs} = ${small.unlike}`][i]!, INK, 17);
  const caption = [
    `<b>All four lines alike.</b> There are ${small.alike} of these, one for each rhythm of a line. With eight syllables, a line has ${s.alike} rhythms, so there are <b>${s.alike}</b>.`,
    `<b>Only alternate lines alike.</b> On the diagonal, lines 3 and 4 repeat lines 1 and 2. But its ${small.alike} ends have all lines alike, so take them out. With eight syllables: ${sum(`${s.alike} × ${s.alike} = ${s.pairs}`)}, and ${sum(`${s.pairs} − ${s.alike} = <b>${s.alternate}</b>`)}.`,
    `<b>All the others.</b> Lines 1 and 2 can be any of ${small.pairs} pairs, and so can lines 3 and 4. Take out the diagonal. With eight syllables there are ${s.pairs} pairs: ${sum(`${s.pairs} × ${s.pairs}`)} ${sum(`= ${s.all}`)}, and ${sum(`${s.all} − ${s.pairs}`)} ${sum(`= <b>${s.unlike}</b>`)}.`,
  ][i]!;
  return { art, caption };
}
