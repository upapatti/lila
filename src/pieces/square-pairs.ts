/** Entries 59 to 61: a pair to hunt for in tiles, a rectangle that bends into the border between two squares, and the three recipes. */
import { type Frac, type Num, add, div, frac, mul, sign, sub, toNumber } from '../maths/fraction.ts';
import { type Recipe, bend, check, recipe, rectangle, roots, tiles } from '../maths/square-pairs.ts';

/** Fractions as the book prints them, 57/8 and not 7 1/8, because a square shows in the top and the bottom. */
export function html(x: Num): string {
  const f = add(x, 0), minus = f.n < 0n ? '−' : '', n = f.n < 0n ? -f.n : f.n;
  if (f.d === 1n) return `${minus}${n}`;
  return `<span style="white-space:nowrap">${minus}<span class="frac" aria-hidden="true"><span>${n}</span><span>${f.d}</span></span><span class="sr"> ${n}/${f.d}</span></span>`;
}
/** The same for a drawing or a plain label. */
export function text(x: Num): string {
  const f = add(x, 0), n = f.n < 0n ? -f.n : f.n;
  const small = (v: bigint, digits: string) => [...String(v)].map((c) => digits[Number(c)]).join('');
  return `${f.n < 0n ? '−' : ''}${f.d === 1n ? n : `${small(n, '⁰¹²³⁴⁵⁶⁷⁸⁹')}⁄${small(f.d, '₀₁₂₃₄₅₆₇₈₉')}`}`;
}
const plain = (x: Num) => { const f = add(x, 0); return f.d === 1n ? `${f.n}` : `${f.n}/${f.d}`; };

const GOLD = '#e8b75c', CLAY = '#d98a5b', GREEN = '#a9bf6b', CREAM = '#fbf1d8', GAP = '#8a7146';
const label = (x: number, y: number, words: string, anchor = 'middle', size = 15, fill = 'var(--ink)') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${words}</text>`;
const box = (x: number, y: number, w: number, h: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="var(--ink)" stroke-width="1.5"/>`;
const gone = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${GAP}" stroke-width="1.5" stroke-dasharray="4 4"/>`;

// The hunt

/** The larger number, and how finely the other one moves: in steps of 1/parts. A tile is one step each way. */
export interface Hunt { larger: Frac; parts: number; start: number }
/** Both larger numbers are the book's (59-60). Its 9 (61) would be the same hunt as 3/2, tile for tile. */
export const hunts: readonly Hunt[] = [
  { larger: frac(3, 2), parts: 8, start: 3 },
  { larger: frac(9, 4), parts: 4, start: 6 },
];
/** The slider's last step. There the smaller square is already too large to take away. */
export const LAST = 9;
export const huntGoal = (h: Hunt) => `One number is ${html(h.larger)}. Move the other until the tiles in <em>both</em> boxes fill a square.`;

function counts(at: number, h: Hunt) {
  const other = frac(at, h.parts), c = check(h.larger, other), each = h.parts * h.parts;
  const count = (x: Frac) => Number(mul(x, each).n);
  return { other, c, a: count(c.a), b: count(c.b), one: each, added: tiles(count(c.added)), taken: tiles(count(c.taken)) };
}

export function huntSpoken(at: number, h: Hunt): string {
  const { other, added, taken } = counts(at, h);
  const say = (t: typeof added) => t.count < 0 ? 'below zero' : t.perfect ? `${t.side} by ${t.side}, a square` : `${t.side} by ${t.side} with ${t.over} left over`;
  return `Pair ${plain(h.larger)} and ${plain(other)}. Added less 1: ${say(added)}. Taken away less 1: ${say(taken)}.`;
}

/** `solved` says that the other hunt is done too. Then the same answer has come twice, and the reason is due. */
export function huntGuess(at: number, h: Hunt, solved: boolean, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const { other, c, added, taken, a, b, one } = counts(at, h);
  if (c.both) {
    const next = hunts.find((o) => o !== h)!;
    return { right: true, state: 'right', words: solved
      ? `✓ <b>${html(other)} again.</b> Why? Added, the ${html(other)} goes on and comes off again: ${a} + ${b} − ${one}. The square of ${html(h.larger)} is left, so that box can’t fail. Only the other box matters.`
      : `✓ That’s it: <b>${html(h.larger)} and ${html(other)}</b>. Both boxes are square. Now try ${html(next.larger)} in Change the starting number.` };
  }
  const say = (t: typeof added) => t.count < 0 ? 'less than nothing is left' : t.perfect ? `exactly ${t.side} × ${t.side}` : `${t.side} × ${t.side} and ${t.over} over`;
  if (idle) return { right: false, state: 'idle', words: `Starting at ${html(other)}: Added is ${say(added)}; Taken away is ${say(taken)}. Slide to make both square.` };
  return { right: false, state: 'wrong', words: `${added.perfect || taken.perfect ? 'One of the two is a square' : 'Neither is a square'}. Added: ${say(added)}. Taken away: ${say(taken)}.` };
}

export const HUNT_HIGH = 240;
const CELL = 12.4;
export function huntDrawing(at: number, h: Hunt) {
  const { other, added, taken, a, b, one } = counts(at, h);
  const panel = (x: number, name: string, t: typeof added, sum: string) => {
    let art = label(x, 21, name, 'start');
    const y = 31, frame = t.perfect ? t.side : t.side + 1;
    const cell = (i: number, j: number, look: string) => `<rect x="${x + i * CELL + 0.6}" y="${y + j * CELL + 0.6}" width="${CELL - 1.2}" height="${CELL - 1.2}" rx="1.5" ${look}/>`;
    const full = `fill="${t.perfect ? GREEN : GOLD}"`, over = `fill="${CLAY}"`, empty = `fill="none" stroke="${GAP}" stroke-width="1" stroke-dasharray="2 2"`;
    if (t.count >= 0) for (let j = 0; j < frame; j++) for (let i = 0; i < frame; i++) {
      // The tiles left over run down the new column, then along the new row.
      const place = i === t.side ? j : j === t.side ? t.side + 1 + i : -1;
      art += cell(i, j, place < 0 ? full : place < t.over ? over : empty);
    }
    if (t.perfect) art += `<rect x="${x}" y="${y}" width="${t.side * CELL}" height="${t.side * CELL}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
    const look = t.perfect ? 'var(--ink)' : 'var(--mark-ink)';
    return art + label(x, 212, `${sum} = ${t.count < 0 ? '−' : ''}${Math.abs(t.count)}`, 'start') + label(x, 231, t.count < 0 ? 'below zero' : t.perfect ? `${t.side} × ${t.side}, a square` : `${t.side} × ${t.side}, and ${t.over} over`, 'start', 15, look);
  };
  return { art: panel(14, 'Added, less 1', added, `${a} + ${b} − ${one}`) + panel(212, 'Taken away, less 1', taken, `${a} − ${b} − ${one}`), other: text(other), spoken: plain(other) };
}
export const tileWords = (h: Hunt) => `${h.parts * h.parts} tiles make 1.`;

// The rectangle that bends

/** The long side of the rectangle, in halves. The area is always 2. Half of 2, 4 and 6 are the book's picks 1, 2 and 3 (59-60). */
export const LONG = { least: 4, most: 12, start: 8 } as const;
const sides = (at: number) => { const long = frac(at, 2), short = div(2, long); return { long, short, ...bend(long, short) }; };

export type Stage = 'flat' | 'bent' | 'guessed';
export const bendGoal = (stage: Stage) => ({
  flat: 'This rectangle has area 2. Cut it, and bend it round a corner.',
  bent: 'It has become the border between two squares. Try other long sides.',
  guessed: 'Open the method to see where the two squares come from.',
})[stage];
export const QUESTION = 'Will any long side give a pair that fails?';
export const answers = ['Yes, some will', 'No, none will'] as const;
export function bendGuess(stage: Stage, at: number, answer = -1): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  if (stage === 'flat') return { right: false, state: 'idle', words: 'Cut at the red line. The part on the right turns down.' };
  if (stage === 'bent') return { right: false, state: 'idle', words: `The larger square has side ${html(sides(at).outer)}. That number goes with 1, and both checks pass.` };
  return answer === 1
    ? { right: true, state: 'right', words: '✓ Right, none. The border is the same rectangle, so its area stays 2. The two squares always differ by 2, and that is all the check needs.' }
    : { right: false, state: 'wrong', words: 'None does: try them all. The border is the same rectangle, so its area stays 2. The two squares always differ by 2, and that is all the check needs.' };
}

const checkNames = ['Added', 'Taken away'] as const;
/** Both checks, one line each. */
export function checkLines(larger: Num, smaller: Num): { name: string; value: string }[] {
  const c = check(larger, smaller), line = (name: string, mark: string, root: Frac) =>
    ({ name, value: `<span>${html(c.a)} ${mark} ${html(c.b)} − 1</span> <span>= <b>${html(root)} × ${html(root)}</b></span>` });
  return [line(checkNames[0], '+', c.addedRoot!), line(checkNames[1], '−', c.takenRoot!)];
}
/** Before the rectangle is bent there is no number to check. */
export const longChecks = (stage: Stage, at: number) => (stage === 'flat' ? checkNames.map((name) => ({ name, value: '?' })) : checkLines(sides(at).outer, 1));

export const BEND_HIGH = 304;
const BX = 14, BY = 34, UNIT = 56;
/** How far the copy of the rectangle moves down before it bends. */
export const DROP = 80;
export const longAt = (x: number) => Math.min(LONG.most, Math.max(LONG.least, Math.round(((x - BX) / UNIT) * 2)));
/** The larger square is known by its heavy edge. */
const WHOLE = 'fill="none" style="stroke-width:3.5px"';
/** A small square of colour and what it stands for. */
const key = (x: number, y: number, look: string, name: string, value: string, size = 19) =>
  `<rect x="${x}" y="${y - 12}" width="14" height="14" ${look} stroke="var(--ink)" stroke-width="1.5"/>${label(x + 22, y, name, 'start', 14)}${label(x + 22, y + 23, value, 'start', size)}`;

/** The border, in the colours of its two arms. */
const borderKey = (x: number, y: number, value: string) => key(x, y, `fill="${GOLD}"`, 'border', value) + `<path d="M${x + 7} ${y - 12}h7v14h-7z" fill="${CLAY}" stroke="var(--ink)" stroke-width="1.5"/>`;

/**
 * The rectangle in its two parts, and a copy that moves down and bends. The part on the right turns about the middle of
 * the corner, which lands it exactly below. The styles of the piece do the moving.
 */
export function bendDrawing(at: number) {
  const s = sides(at), long = text(s.long), across = toNumber(s.long) * UNIT, thin = toNumber(s.short) * UNIT, X = toNumber(s.outer) * UNIT, inner = toNumber(s.inner) * UNIT;
  const parts = (arm: string) => box(BX, BY, X, thin, GOLD) + `<g${arm}>${box(BX + X, BY, inner, thin, CLAY)}</g>`;
  const low = BY + DROP, pivot = [BX + X - thin / 2, BY + thin / 2] as const;
  const art = label(BX, 21, `${long} long, ${text(s.short)} wide: area ${text(s.area)}`, 'start') + parts('')
    + `<path d="M${BX + X} ${BY - 5}v${thin + 10}" stroke="var(--mark)" stroke-width="3" stroke-dasharray="5 3"/>`
    + gone(BX, low, X, X) + gone(BX, low + thin, inner, inner)
    + `<g class="before">${label(210, low + 34, 'Bend it to fill', 'start')}${label(210, low + 54, 'this border.', 'start')}</g><g class="after">${box(BX, low + thin, inner, inner, CREAM)}</g>`
    + `<g class="copy">${parts(` class="arm" style="transform-origin:${pivot[0]}px ${pivot[1]}px"`)}</g>`
    + `<g class="after"><rect x="${BX}" y="${low}" width="${X}" height="${X}" fill="none" stroke="var(--ink)" stroke-width="3.5"/>${key(210, 146, WHOLE, 'larger square', `side ${text(s.outer)}`)}${key(210, 202, `fill="${CREAM}"`, 'smaller square', `side ${text(s.inner)}`)}${borderKey(210, 258, `area ${text(s.area)}`)}</g>`;
  return {
    art, end: [BX + across, BY + thin / 2] as const, long, short: text(s.short), pivot,
    /** Where the turned part ends up, and the gap it has to fill. For the tests. */
    arm: { x: BX + X, y: BY, w: inner, h: thin }, gap: { x: BX + inner, y: low + thin, w: thin, h: inner },
    spoken: `${plain(s.long)} long and ${plain(s.short)} wide`,
    words: `Bent, it is the border between a square with side ${plain(s.outer)} and a square with side ${plain(s.inner)}.`,
  };
}

/** A step of a method: a drawing and its caption. */
export interface Shown { art: string; caption: string }
export const FIG = { x: 0, y: 0, w: 320, h: 208 };
/** No side is drawn thinner than this part of the longest, or fatter when it is only just shorter. */
const THIN = 0.15;
const SCALE = ' <small>(Not to scale.)</small>';
const keep = (s: string) => `<span style="white-space:nowrap">${s}</span>`;

/** Two squares, one in the corner of the other, and the border between them in its two arms. `big` is the larger side in the drawing. */
function nested(x: number, y: number, big: number, inner: number, arms: readonly [string, string] = [GOLD, CLAY], middle = CREAM): string {
  const thin = big - inner;
  return box(x, y, big, thin, arms[0]) + box(x + inner, y + thin, thin, inner, arms[1]) + box(x, y + thin, inner, inner, middle);
}

/** A rectangle with these two sides, and what it bends into, with every length written on. */
function bentFigure(a: Num, b: Num, arms?: readonly [string, string], middle?: string): string {
  const s = bend(a, b), inner = sign(s.inner) < 0 ? sub(0, s.inner) : s.inner, big = 132, small = (big * toNumber(inner)) / toNumber(s.outer), x = 62, y = 40, thin = big - small;
  const short = sub(s.outer, inner);
  return nested(x, y, big, small, arms, middle) + label(x + big / 2, y - 9, text(s.outer)) + label(x - 8, y + thin + small / 2 + 5, text(inner), 'end')
    + label(x + big + 8, Math.min(y + thin / 2 + 5, y + 60), text(short), 'start') + label(228, 118, 'the border', 'start', 14) + label(228, 138, 'has area 2', 'start', 14);
}

export const BEND_STEPS = 5;
/** Where the rectangle comes from, and what it has to do with the second recipe. The way there is ours. */
export function method(at: number, step: number): Shown {
  const s = sides(at), long = html(s.long), X = toNumber(s.outer), x = toNumber(s.inner), S = toNumber(s.short);
  const outer = html(s.outer), inner = html(s.inner), short = html(s.short), L = toNumber(s.long), pick = div(s.long, 2), other = div(s.short, 2);
  if (step === 0) {
    const big = 98, one = big / X, mid = 100, from = 20 + big;
    return {
      art: box(20, mid - big / 2, big, big, GOLD) + label(20 + big / 2, mid + 5, 'larger', 'middle', 15) + label(20 + big / 2, mid + 23, 'square', 'middle', 15)
        + label(from + 15, mid + 7, '+', 'middle', 22) + box(from + 30, mid - one / 2, one, one, CREAM) + label(from + 30 + one / 2, mid + 5, '1')
        + label(from + 45 + one, mid + 7, '−', 'middle', 22) + gone(from + 60 + one, mid - one / 2, one, one) + label(from + 60 + one * 1.5, mid + 5, '1'),
      caption: '<b>One check can’t fail.</b> The smaller number is 1, and so is its square. Add it, then take 1 away, and you have the square you started with. That works for every larger number.',
    };
  }
  if (step === 1) return {
    art: nested(24, 40, 132, (132 * x) / X) + key(180, 62, WHOLE, 'larger square', `side ${text(s.outer)}`) + key(180, 114, `fill="${CREAM}"`, 'smaller square', `side ${text(s.inner)}`) + borderKey(180, 166, 'area 2'),
    caption: `<b>The other check needs a second square.</b> Take the square of 1 away, and then another 1. The larger square less 2 must be a square too. So the border between the two squares must have area 2.`,
  };
  if (step === 2) {
    const k = Math.min(104 / X, 156 / L), big = X * k, to = 14 + big;
    return {
      art: nested(14, 104 - big / 2, big, x * k) + `<path d="M${to + 9} 104h16m-6 -6l6 6l-6 6" fill="none" stroke="var(--ink)" stroke-width="2"/>`
        + box(to + 34, 104 - (S * k) / 2, big, S * k, GOLD) + box(to + 34 + big, 104 - (S * k) / 2, x * k, S * k, CLAY) + label(to + 34, 104 - (S * k) / 2 - 10, `${text(s.long)} × ${text(s.short)} = 2`, 'start'),
      caption: '<b>Straighten the border.</b> Cut it at the corner and turn one arm back. It makes a rectangle of area 2. So work the other way: take any rectangle of area 2, bend it, and you have your two squares.',
    };
  }
  if (step === 3) return {
    art: bentFigure(s.long, s.short),
    caption: `<b>How long are the sides?</b> The two arms make ${long} together. The top arm has the corner as well, so it is ${short} longer. The larger side is half of ${keep(`${long} + ${short}`)}, which is <b>${outer}</b>. The smaller is half of ${keep(`${long} − ${short}`)}, which is <b>${inner}</b>.`,
  };
  const bar = (y: number, w: number, fill: string, words: string) => label(20, y - 8, words, 'start') + box(20, y, w / 2, 18, fill) + box(20 + w / 2, y, w / 2, 18, CREAM);
  return {
    art: bar(32, 280, GOLD, `half of ${text(s.long)} is ${text(pick)}: your pick`) + bar(92, (280 * S) / L, CLAY, `half of ${text(s.short)} is ${text(other)}`)
      + label(160, 166, `${text(other)} + ${text(pick)} = ${text(s.outer)}`, 'middle', 24),
    caption: `<b>That is Bhāskara’s second recipe.</b> Call half the long side your pick, here ${html(pick)}. Then half the short side is 1 divided by twice your pick. Add the two halves: ${keep(`${html(other)} + ${html(pick)} = <b>${outer}</b>`)}. The other number is 1.`,
  };
}

// The recipes

export const names: Record<Recipe, string> = { 1: 'First', 2: 'Second', 3: 'Third' };
/** Quick picks. 1/2, 1, 2 and 3 are the book's. 1/4 is ours, and takes the first recipe below zero. */
/** The page opens on this one. With 1/2 the pair would be the answer to the hunt. */
export const OPENING = 1;
export const picks: readonly Frac[] = [frac(1, 2), frac(1), frac(2), frac(3), frac(1, 4)];
/** The largest number for the top or the bottom of a pick. More would make fractions too long for a phone. */
export const MOST = 5;

const DO: Record<Recipe, readonly [string, string]> = {
  1: ['Square your pick, times 8, less 1, halve, divide by your pick.', 'Square the first number, halve, add 1.'],
  2: ['Double your pick, divide 1 by it, add your pick.', 'It is 1 for every pick.'],
  3: ['Square your pick, square again, times 8, add 1.', 'Cube your pick, times 8.'],
};
const low = (which: Recipe, pick: Num) => sign(recipe(which, pick).first) < 0;

/** The two numbers, each with what to do and the working: every number on the way, in the order of the rule. */
export function working(which: Recipe, pick: Num): { name: string; value: string; how: string; line: string; low: boolean }[] {
  const r = recipe(which, pick), n = add(pick, 0);
  const row = (name: string, value: Frac, how: string, from: Frac, lines: typeof r.one) =>
    ({ name, value: html(value), how, line: which === 2 && lines === r.two ? '' : [...(lines[0]!.op === 'pick' ? [] : [from]), ...lines.map((l) => l.value)].map(html).join('<span aria-hidden="true"> → </span><span class="sr">, </span>'), low: sign(value) < 0 });
  return [row('First number', r.first, DO[which][0], n, r.one), row('Second number', r.second, DO[which][1], which === 1 ? r.first : n, r.two)];
}
export const recipeChecks = (which: Recipe, pick: Num) => { const r = recipe(which, pick); return checkLines(r.larger, r.smaller); };

/** What the verdict says. `tried` is how many pairs have passed so far, this one among them. `again` says that it was one of them before. */
export function outcome(which: Recipe, pick: Num, tried: number, again = false): { right: boolean; words: string; state: 'right' } {
  const under = low(which, pick) ? ` The first number is below zero, but its square is the same as that of ${html(sub(0, recipe(which, pick).first))}.` : '';
  return { right: true, state: 'right', words: `✓ Both are squares.${under} ${again ? 'You have had this pair before. Try another pick.' : tried > 1 ? `That is ${tried} pairs so far, and none has failed.` : 'Try to break it: change the pick or the recipe.'}` };
}

export const whySteps: Record<Recipe, number> = { 1: 5, 2: 2, 3: 4 };
/** The first two recipes by the rectangle, which is ours, and the third by note 1 to entry 61. */
export const why = (which: Recipe, pick: Num, step: number): Shown => (which === 1 ? first(pick, step) : which === 2 ? second(pick, step) : third(pick, step));

function flat(a: Num, b: Num, names: readonly [string, string], fill = GOLD): { art: string; forced: boolean } {
  const across = toNumber(a), high = toNumber(b), k = Math.min(220 / across, 110 / high), forced = Math.min(across, high) * k < 6, w = Math.max(6, across * k), h = Math.max(6, high * k), y = 100 - h / 2;
  return { forced, art: box(20, y, w, h, fill) + label(20, y - 12, `${names[0]}: ${text(a)}`, 'start') + label(20, y + h + 22, `${names[1]}: ${text(b)}`, 'start') };
}

function second(pick: Num, step: number): Shown {
  const [a, b] = rectangle(2, pick), r = recipe(2, pick), f = flat(a, b, ['across, twice your pick', 'down, 1 divided by your pick']);
  return step === 0 ? {
    art: f.art,
    caption: `<b>The rectangle again.</b> Make one side twice your pick, ${html(a)}, and the other 1 divided by your pick, ${html(b)}. Whatever you pick, the area is 2.${f.forced ? SCALE : ''}`,
  } : {
    art: bentFigure(a, b),
    caption: `<b>Bend it.</b> The larger square’s side is half of the two together: ${keep(`${html(div(b, 2))} + ${html(pick)} = <b>${html(r.first)}</b>`)}. Less 1 and less 1 again, its square is the smaller square. So it goes with 1.`,
  };
}

/**
 * The first recipe. What the second check leaves is the smaller square and the border of a bent rectangle, with every
 * length multiplied by the first number: half the first number's square is the first number times its own half.
 */
function first(pick: Num, step: number): Shown {
  const r = recipe(1, pick), under = sign(r.first) < 0, y = under ? sub(0, r.first) : r.first, yy = mul(y, y), half = div(yy, 2), [a, b] = rectangle(1, pick);
  if (step === 0) {
    const real = 1 / (toNumber(half) + 1), part = Math.min(1 - THIN, Math.max(THIN, real)), w = 140, one = w * part, h = w - one, x = 40, top = 34;
    return {
      art: box(x, top, h, h, GOLD) + box(x + h, top, one, h, GREEN) + box(x, top + h, h, one, GREEN) + box(x + h, top + h, one, one, CREAM)
        + label(x + h / 2, top - 9, text(half)) + label(x + h + one / 2, top - 9, '1') + label(x + w / 2, top + w + 23, `side ${text(r.larger)}`)
        + key(206, 60, `fill="${GOLD}"`, 'a square', 'is left') + key(206, 112, `fill="${GREEN}"`, 'two strips', `= ${text(yy)}`, 15) + key(206, 164, `fill="${CREAM}"`, 'the 1', ''),
      caption: `<b>One check can’t fail.</b> The second number is half the first number’s square, plus 1. In its own square, the two strips together make the first number’s square. Take them away, and the 1, and a square is left.${part === real ? '' : SCALE}`,
    };
  }
  if (step === 1) {
    const g = toNumber(half), v = toNumber(y), most = Math.max(g, v), side = (n: number) => 88 * Math.max(THIN, n / most), big = side(g), small = side(v), base = 140;
    const at = 10 + big + 24, next = at + small + 24, forced = Math.min(g, v) / most < THIN;
    return {
      art: box(10, base - big, big, big, GOLD) + label(at - 12, base - 38, '+', 'middle', 20) + box(at, base - small, small, small, GREEN) + label(next - 12, base - 38, '+', 'middle', 20) + box(next, base - small, small, small, GREEN)
        + label(10, 172, 'the gold square, and the first', 'start', 14) + label(10, 191, 'number’s square twice', 'start', 14),
      caption: `<b>The other check.</b> Add the first number’s square instead, and take away the 1. Now the gold square is left with the first number’s square twice. Can the two green squares make a border round the gold one?${forced ? SCALE : ''}`,
    };
  }
  if (step === 2) {
    const s = bend(a, b), inner = div(y, 2), big = 132;
    return {
      art: nested(24, 40, big, (big * toNumber(inner)) / toNumber(s.outer), [GREEN, GREEN], GOLD) + key(180, 88, `fill="${GOLD}"`, 'gold square', `side ${text(inner)}`) + key(180, 144, `fill="${GREEN}"`, 'border', 'area 2'),
      caption: `<b>Shrink the picture.</b> Divide every length by the first number, ${html(y)}${under ? ' without its minus sign' : ''}. The gold square’s side becomes half the first number. Each green square becomes 1, so the border’s area is 2. You can make that: bend a rectangle of area 2.`,
    };
  }
  if (step === 3) {
    const f = flat(a, b, ['across, 4 times your pick', 'down, 1 divided by twice your pick'], GREEN);
    return {
      art: f.art,
      caption: `<b>Choose the rectangle.</b> Any with area 2 will do. This recipe makes one side 4 times your pick, ${html(a)}. For an area of 2, the other must be 1 divided by twice your pick, ${html(b)}.${f.forced ? SCALE : ''}`,
    };
  }
  return {
    art: bentFigure(a, b, [GREEN, GREEN], GOLD),
    caption: `<b>Bend it.</b> The gold square’s side is half of ${keep(`${html(a)} − ${html(b)}`)}. It is also half the first number. So the first number is all of ${keep(`${html(a)} − ${html(b)} = <b>${html(r.first)}</b>`)}.${under ? ' It is below zero, but its square is the same.' : ''}`,
  };
}

/** Note 1 to 61 in pictures, for the third recipe: the larger square is 1 and two squares, the smaller is two rectangles between their sides. */
function third(pick: Num, step: number): Shown {
  const r = recipe(3, pick), { long, short } = roots(3, pick), c = check(r.larger, r.smaller);
  const P = html(long), Q = html(short), p = toNumber(long), q = toNumber(short), small = html(r.smaller), one = html(sub(r.larger, 1)), root = html(mul(4, mul(pick, pick)));
  const ratio = Math.min(1 - THIN, Math.max(THIN, q / p));
  let forced = ratio !== q / p, art = '';
  const X = 30, Y = 28;
  if (step === 0) {
    const most = Math.max(1, p, q), side = (v: number) => { if (v / most < THIN) forced = true; return 88 * Math.max(THIN, v / most); };
    forced = false;
    ([[1, CREAM, '1'], [p, GOLD, text(long)], [q, CLAY, text(short)]] as const).forEach(([v, fill, name], i) => {
      const s = side(v), mid = 54 + i * 106;
      art += box(mid - s / 2, 142 - s, s, s, fill) + label(mid, 164, i ? `side ${name}` : 'the 1', 'middle', 14);
      if (i) art += label(mid - 53, 104, '+', 'middle', 18);
    });
    art += label(160, 34, `${text(r.larger)} × ${text(r.larger)} is`);
  } else if (step === 1) {
    const w = Math.min(150, 70 / ratio), h = w * ratio, top = 52;
    // One above the other, each as long as one side and as high as the other.
    art += label(160, 18, `${text(r.smaller)} × ${text(r.smaller)} is`) + label(X + w / 2, top - 8, text(long));
    for (const y of [top, top + h + 10]) art += box(X, y, w, h, GREEN) + label(X + w + 8, y + h / 2 + 5, text(short), 'start');
  } else {
    const w = 144;
    if (step === 2) {
      const a = w / (1 + ratio), b = w - a;
      art += box(X, Y, a, a, GOLD) + box(X + a, Y, b, a, GREEN) + box(X, Y + a, a, b, GREEN) + box(X + a, Y + a, b, b, CLAY);
      art += label(X + a / 2, Y - 9, text(long)) + label(X + w + 8, Y + a + b / 2 + 5, text(short), 'start') + label(X + w + 8, Y + a / 2 + 5, text(long), 'start');
      art += label(X + w / 2, Y + w + 22, `side ${text(c.addedRoot!)}`);
    } else {
      const b = w * ratio, a = w - b;
      art += gone(X, Y, w, b) + gone(X + a, Y, b, w) + `<rect x="${X + a}" y="${Y}" width="${b}" height="${b}" fill="${CLAY}" fill-opacity="0.75" stroke="var(--ink)" stroke-width="1.5"/>` + box(X, Y + b, a, a, GOLD);
      art += label(X + w / 2, Y - 9, text(long)) + label(X + w + 8, Y + b / 2 + 5, text(short), 'start');
      art += label(X, Y + w + 22, `side ${text(c.takenRoot!)}`, 'start');
    }
  }
  const scale = forced ? ' <small>(Not to scale.)</small>' : '';
  const words = [
    `The larger number is ${keep(`${one} + 1`)}. So its square is the square of ${one}, twice ${one}, and 1. In this recipe twice ${one} is a square too, ${keep(`${root} × ${root}`)}. That makes <b>three squares</b>.`,
    `The smaller number is ${small}. Its square is <b>two rectangles</b>, each ${P} by ${Q}: as long as one of those two squares, and as wide as the other. That is what Raṅganātha’s note asks for.`,
    `Add the two and take away the 1. Two squares and two rectangles are left, and they fit into <b>one square</b>. Its side is ${P} + ${Q} <span style="white-space:nowrap">= ${html(c.addedRoot!)}</span>.`,
    `Now take the rectangles away instead. From the square of ${P}, cut one off the top and one off the side. Their shared corner is cut twice, and the square of ${Q} makes up for that. What is left is <b>one square</b>, with side ${P} − ${Q} <span style="white-space:nowrap">= ${html(c.takenRoot!)}</span>.`,
  ][step]!;
  return { art, caption: words + scale };
}
