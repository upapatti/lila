/** Multiply by parts, entries 14 to 22: a rectangle to cut, a square to cut and lay out again, and a square taken apart. */
import { byDigits, byParts, squareByAssumed, squareOfParts, squareRoot } from '../maths/by-parts.ts';

const GOLD = '#e8b75c', CLAY = '#d98a5b', GREEN = '#a9bf6b', GAP = '#8a7146', INK = 'var(--ink)';
const r = (x: number) => Math.round(x * 100) / 100;
const box = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" ${look}/>`;
const solid = (fill: string) => `fill="${fill}" stroke="${INK}" stroke-width="1.5"`;
const empty = `fill="none" stroke="${GAP}" stroke-width="1.5" stroke-dasharray="4 4"`;
const label = (x: number, y: number, words: string, anchor = 'middle', size = 16) =>
  `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${INK}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
/** 100100025 as 100,100,025, as the book has it. Shorter numbers stay plain. */
export const show = (n: number) => (n < 1e6 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, ','));

// The rectangle

/** `strips` strips of `by`. Two ways to cut it, for the method, and the cut on screen at the start, which is neither. */
export interface Product { by: number; strips: number; easy: number; other: number; start: number }
/** The first is Bhaskara's (16), with his cuts 10 + 2 and 8 + 4. The others are ours. */
export const products: readonly Product[] = [
  { by: 135, strips: 12, easy: 10, other: 8, start: 5 },
  { by: 24, strips: 15, easy: 10, other: 12, start: 4 },
  { by: 45, strips: 18, easy: 10, other: 9, start: 5 },
];
export const productGoal = (c: Product) => `Here are ${c.strips} strips of ${c.by}. Cut ${c.strips} into two parts that are easy to multiply by, then type the total.`;
export const cutWords = (first: number, c: Product) => `${first} and ${c.strips - first}`;

export const RECT_HIGH = 206;
const LEFT = 20, LONG = 360, SPLIT = 10, TOP = 34, TALL = 116;
const wide = (c: Product) => (LONG - SPLIT) / c.strips;
export const cutAt = (x: number, c: Product) => Math.min(c.strips - 1, Math.max(1, Math.round((x - LEFT - SPLIT / 2) / wide(c))));

/** Strips in one or two groups. A product is written under its group only when it is given. */
function strips(c: Product, groups: readonly number[], said: readonly (number | null)[], left: number, long: number, top: number, tall: number) {
  const w = (long - SPLIT * (groups.length - 1)) / c.strips;
  let x = left, art = '';
  groups.forEach((n, g) => {
    const from = x;
    for (let i = 0; i < n; i++, x += w) {
      art += box(x, top, w, tall, solid(g ? CLAY : GOLD));
      const cx = r(x + w / 2 + 5), cy = r(top + tall / 2);
      art += `<text x="${cx}" y="${cy}" transform="rotate(-90 ${cx} ${cy})" text-anchor="middle" font-size="14" font-weight="600" fill="${INK}">${c.by}</text>`;
    }
    // Under a narrow piece the words would run out of the drawing, or into the words beside them.
    const middle = Math.min(left + long - 38, Math.max(left + 38, (from + x) / 2));
    art += label(middle, top + tall + 23, `${c.by} × ${n}`, 'middle', 17);
    const product = said[g];
    if (product != null) art += label(middle, top + tall + 45, `= ${product}`, 'middle', 17);
    x += SPLIT;
  });
  return art;
}

export function productDrawing(first: number, c: Product, solved: boolean): { art: string; cut: readonly [number, number]; spoken: string } {
  const p = byParts(c.by, [first, c.strips - first])!, x = r(LEFT + first * wide(c) + SPLIT / 2);
  return {
    art: strips(c, [first, c.strips - first], solved ? p.products : [], LEFT, LONG, TOP, TALL) + `<line x1="${x}" y1="16" x2="${x}" y2="${TOP + TALL + 6}" stroke="var(--mark)" stroke-width="3" stroke-dasharray="6 4"/>`,
    cut: [x, 17],
    spoken: `Cut into ${first} and ${c.strips - first} strips`,
  };
}

/** What to say about a total. `typed` is null before anything is checked. */
export function productGuess(first: number, typed: number | null, c: Product): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const second = c.strips - first, p = byParts(c.by, [first, second])!, [a, b] = p.products as [number, number];
  if (typed === null) return { right: false, state: 'idle', words: `Now it is ${c.by} × ${first} and ${c.by} × ${second}. Can you do both in your head?` };
  if (typed === p.total) return { right: true, state: 'right', words: `<b>Yes, ${p.total}.</b> The pieces are ${a} and ${b}. Move the cut again: the pieces change, but the total doesn’t, because no strip is lost.` };
  if (typed === a || typed === b) return { right: false, state: 'wrong', words: `${typed} is only one piece, ${c.by} × ${typed === a ? first : second}. Add the other piece to it.` };
  const digits = byDigits(c.by, c.strips)!;
  if (typed === digits.rows.reduce((s, x) => s + x.product, 0)) return { right: false, state: 'wrong', words: `Not ${typed}. The 1 in ${c.strips} stands for 10 strips, so its piece is ten times larger.` };
  const size = `${typed} is too ${typed < p.total ? 'small' : 'large'}.`;
  if (first === 10 || second === 10) return { right: false, state: 'wrong', words: `${size} Ten strips are ${c.by} with a 0 at the end. Then add the other ${c.strips - 10}.` };
  return { right: false, state: 'wrong', words: `${size} Try a cut that leaves 10 strips in one piece.` };
}

export const PRODUCT_STEPS = 4, PRODUCT_ROOM = { w: 320, h: 152 } as const;
export function productMethod(c: Product, step: number): { art: string; caption: string } {
  const draw = (groups: number[], said: (number | null)[]) => strips(c, groups, said, 8, 304, 8, 90);
  const easy = byParts(c.by, [c.easy, c.strips - c.easy])!, other = byParts(c.by, [c.other, c.strips - c.other])!;
  if (step === 0) return { art: draw([c.strips], [null]), caption: `${c.by} × ${c.strips} means ${c.strips} strips of ${c.by}. A cut between two strips loses nothing and counts nothing twice. So the two pieces always add up to the whole.` };
  if (step === 1) return { art: draw([c.easy, c.strips - c.easy], [easy.products[0]!, null]), caption: `Cut it as ${c.easy} and ${c.strips - c.easy}. Ten strips are easy: ${c.by} with a 0 at the end, which is ${easy.products[0]}.` };
  if (step === 2) return { art: draw([c.easy, c.strips - c.easy], easy.products), caption: `The other ${c.strips - c.easy} strips make ${easy.products[1]}. No strip is left out, so the whole is ${easy.products.join(' + ')} = <b>${easy.total}</b>.` };
  return { art: draw([c.other, c.strips - c.other], other.products), caption: `Now cut it as ${c.other} and ${c.strips - c.other}. The pieces are ${other.products.join(' and ')}, and they make <b>${other.total}</b> again, because they are the same ${c.strips} strips.` };
}

// The square

export interface Square { side: number; /** The strip that makes a side end in 00. */ best: number; start: number }
/** 297 is Bhaskara's, and so is his 3. 10005 is his too, but he prints only its square. 98 is ours. */
export const squares: readonly Square[] = [{ side: 297, best: 3, start: 6 }, { side: 98, best: 2, start: 5 }, { side: 10005, best: 5, start: 2 }];
export const WIDEST = 9;
export const squareGoal = (c: Square) => `This square is ${c.side} by ${c.side}. Cut a strip off its side and lay it underneath. Choose a strip that makes a side of the new rectangle end in 00.`;

export const SQUARE_HIGH = 282;
/** The corner and size of the square in the drawing, and one unit of the strip. The strip is drawn far wider than it is, or 3 in 297 could not be seen. */
const X = 115, Y = 36, S = 170, UNIT = 7;
export const stripAt = (x: number) => Math.min(WIDEST, Math.max(1, Math.round((X + S - x) / UNIT)));

/** `laid` moves the strip underneath, `corner` marks the part that sticks out. */
function cutSquare(c: Square, strip: number, laid: boolean, corner: boolean) {
  const s = squareByAssumed(c.side, strip)!, d = strip * UNIT, edge = X + S - d;
  let art = box(X, Y, S - d, S, solid(GREEN)) + label(X + (S - d) / 2, Y - 11, String(s.less)) + label(X + S - d / 2, Y - 11, String(strip));
  if (!laid) return art + box(edge, Y, d, S, solid(GOLD)) + label(X - 10, Y + S / 2, String(c.side), 'end');
  art += box(edge, Y, d, S, empty) + box(X, Y + S, S - d, d, solid(GOLD)) + box(edge, Y + S, d, d, solid(corner ? CLAY : GOLD));
  art += `<path d="M${X + S + 10} ${Y + 40}C${X + S + 48} ${Y + 70} ${X + S + 48} ${Y + 122} ${X + S + 14} ${Y + 150}m2 -12l-3 13 13 0" fill="none" stroke="var(--mark)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (corner) art += label(X + S + 10, Y + S + d / 2 + 6, `${strip} × ${strip}`, 'start');
  return art + label(X - 10, Y + (S + d) / 2 + 5, String(s.more), 'end');
}
export function squareDrawing(strip: number, c: Square): { art: string; edge: readonly [number, number]; spoken: string } {
  const s = squareByAssumed(c.side, strip)!;
  return {
    art: cutSquare(c, strip, true, true), edge: [X + S - strip * UNIT, Y + S / 2],
    spoken: `Strip ${strip} wide. The rectangle is ${s.less} by ${s.more}, and a corner of ${strip} by ${strip} sticks out`,
  };
}
export const stripWords = (strip: number, c: Square) => { const s = squareByAssumed(c.side, strip)!; return `${s.less} by ${s.more}`; };

const noughts = (n: number) => /0*$/.exec(String(n))![0].length;
export function squareGuess(strip: number, c: Square): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const s = squareByAssumed(c.side, strip)!, round = [s.less, s.more].find((n) => noughts(n) >= 2);
  if (round) return { right: true, state: 'right', words: `<b>That’s it.</b> ${s.less} × ${s.more} = ${show(s.product)}, and the corner is ${strip} × ${strip} = ${s.corner}. Nothing was lost in the move, so ${c.side} × ${c.side} = <b>${show(s.total)}</b>.` };
  const one = [s.less, s.more].find((n) => noughts(n) === 1);
  if (one) return { right: false, state: 'wrong', words: `${one} ends in one 0. That helps, but another strip gives a side that ends in two.` };
  return { right: false, state: strip === c.start ? 'idle' : 'wrong', words: `${s.less} × ${s.more} is no easier than ${c.side} × ${c.side}. Try another strip.` };
}

export const SQUARE_STEPS = 4;
export function squareMethod(c: Square, step: number): { art: string; caption: string } {
  const s = squareByAssumed(c.side, c.best)!, d = c.best;
  const art = cutSquare(c, d, step > 0, step > 1);
  if (step === 0) return { art, caption: `The square is ${c.side} by ${c.side}. Cut a strip ${d} wide off its side, and ${s.less} is left.` };
  if (step === 1) return { art, caption: `Lay the strip underneath. It adds ${d} to the height, so the height is ${c.side} + ${d} = ${s.more}. The new rectangle is ${s.less} by ${s.more}.` };
  if (step === 2) return { art, caption: `The strip is ${c.side} long, but the rectangle is only ${s.less} wide. So a corner of ${d} by ${d} sticks out. It is part of the square too, so it must be counted.` };
  return { art, caption: `The rectangle is ${s.less} × ${s.more} = ${show(s.product)}, and the corner is ${s.corner}. Together they are <b>${show(s.total)}</b>. The same pieces made the square, so that is ${c.side} × ${c.side}.` };
}

// A square cut both ways, then the square root, which takes the same pieces off again

export const BOTH_ROOM = { w: 320, h: 296 } as const;
/** A square with both sides cut at the same place, drawn to scale. */
function twoParts(a: number, b: number): string {
  const s = squareOfParts(a, b)!, k = 230 / (a + b), x = 46, y = 40, p = a * k, q = b * k;
  return box(x, y, p, p, solid(GREEN)) + box(x + p, y, q, p, solid(GOLD)) + box(x, y + p, p, q, solid(GOLD)) + box(x + p, y + p, q, q, solid(CLAY))
    + label(x + p / 2, y - 11, String(a)) + label(x + p + q / 2, y - 11, String(b)) + label(x - 10, y + p / 2 + 5, String(a), 'end') + label(x - 10, y + p + q / 2 + 5, String(b), 'end')
    + label(x + p / 2, y + p / 2 + 6, String(a * a)) + label(x + p + q / 2, y + p / 2 + 6, String(s.product)) + label(x + p / 2, y + p + q / 2 + 6, String(s.product)) + label(x + p + q / 2, y + p + q / 2 + 6, String(b * b));
}

const NUMBER = 88209, root = squareRoot(NUMBER)!;
type Step = (typeof root.steps)[number];
/** The pieces in the order they come off, as x, y, width and height in the square's own units. */
const pieces = root.steps.flatMap((s) => {
  const part = s.digit * s.place, before = Math.floor(root.root / (s.place * 10)) * s.place * 10;
  const corner = { boxes: [[before, before, part, part]], words: `${part} × ${part}` };
  return before ? [{ boxes: [[before, 0, part, before], [0, before, before, part]], words: `${part} × ${before}` }, corner] : [corner];
});

/** What is left of the number, under the marks of note 3: upright over odd places, level over even ones. `use` is the places being worked on. */
function figures(left: number, use: readonly [number, number] | null, doubled: number | null) {
  const count = String(NUMBER).length, digits = String(left);
  let art = '';
  for (let place = 0; place < count; place++) {
    const x = 20 + (count - 1 - place) * 24, digit = digits[digits.length - 1 - place], used = !!use && place <= use[0] && place >= use[1];
    art += place % 2 ? `<line x1="${x - 5}" y1="8" x2="${x + 5}" y2="8" stroke="${INK}" stroke-width="2"/>` : `<line x1="${x}" y1="3" x2="${x}" y2="13" stroke="${INK}" stroke-width="2"/>`;
    if (used) art += box(x - 12, 17, 24, 24, `fill="${CLAY}"`);
    if (digit !== undefined) art += `<text x="${x}" y="36" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">${digit}</text>`;
  }
  return art + (doubled === null ? '' : `<text x="312" y="36" text-anchor="end" font-size="16" font-weight="700" fill="${INK}">Doubled: ${doubled}</text>`);
}

/** The square with its first `gone` pieces off, and perhaps the next one marked with some words. */
function takeOff(gone: number, now: string | null) {
  const k = 0.78, x = 8, y = 54, end = root.root * k;
  let art = box(x, y, end, end, solid(GREEN));
  pieces.slice(0, gone + (now === null ? 0 : 1)).forEach((t, i) => {
    for (const [bx, by, w, h] of t.boxes as [number, number, number, number][]) {
      art += box(x + bx * k, y + by * k, w * k, h * k, i === gone ? solid(CLAY) : `fill="#fff" stroke="${GAP}" stroke-width="1.5" stroke-dasharray="4 4"`);
      if (i !== gone) continue;
      // The last pieces are too thin for words, so theirs stand beside them.
      if (Math.min(w, h) * k > 30) art += label(x + (bx + w / 2) * k, y + (by + h / 2) * k + 5, now!, 'middle', 14);
      else if (h >= w) art += label(x + end + 6, y + (by + h / 2) * k + 5, now!, 'start', 14);
    }
  });
  return art;
}

const [a, b, c] = root.steps as [Step, Step, Step];
const A = a.digit * a.place, B = b.digit * b.place, C = c.digit * c.place, AB = A + B;
const two = squareOfParts(10, 4)!;
const both: readonly { art: string; caption: string }[] = [
  { art: twoParts(10, 4), caption: `Cut both sides of a square of 14 into 10 and 4. You get two squares, 100 and 16, and two equal strips of ${two.product}. That is why the rule takes the product twice: ${two.squares} + ${two.doubled} = <b>${two.total}</b>.` },
  { art: figures(NUMBER, null, null) + takeOff(0, null), caption: `Now go back. This square holds ${NUMBER}. How long is its side? Take off the same kinds of pieces: a square, then two strips and a corner. Each round finds one figure of the side.` },
  { art: figures(NUMBER, null, null) + takeOff(0, null), caption: `First mark the places from the right: odd, even, odd, even, odd. The squares of 2, 20 and 200 are 4, 400 and 40000. One more figure in the side makes two more places in the square. Three odd places mean three figures in the side.` },
  { art: figures(NUMBER, [4, 4], null) + takeOff(0, pieces[0]!.words), caption: `Start at the last odd place, the 8 on the left. The largest square in 8 is ${a.digit * a.digit}, and its root is <b>${a.digit}</b>. This ${a.digit} stands for ${A}, so take off ${A} × ${A} = ${a.corner}. ${a.left} is left.` },
  { art: figures(a.left, null, b.line) + takeOff(1, `${A} long`), caption: `Next come two equal strips, each ${A} long. There are two of them, so the rule doubles the ${a.digit}. The doubled number is ${b.line}.` },
  { art: figures(a.left, [4, 3], b.line) + takeOff(1, pieces[1]!.words), caption: `How wide are the strips? Read ${a.left} as far as the next even place: ${b.figures}. Divide by ${b.line} and you get ${Math.floor(b.figures / b.line)}. But one place holds one figure, so ${b.digit} is the most you can take. This <b>${b.digit}</b> stands for ${B}. Two strips of ${B} × ${A} are ${b.strips}, and ${b.afterStrips} is left.` },
  { art: figures(b.afterStrips, [4, 2], b.line) + takeOff(2, pieces[2]!.words), caption: `The strips leave a corner of ${B} by ${B}. So the rule takes the square of ${b.digit}, which is ${b.digit * b.digit}, from the figures up to the next odd place: ${Math.floor(b.afterStrips / 100)}. In full, ${b.corner} goes, and ${b.left} is left.` },
  { art: figures(b.left, null, c.line) + takeOff(3, null), caption: `The part taken off is now ${AB} wide. Double the ${b.digit} too, which gives ${2 * b.digit}. The ${b.line} is one place higher, so it counts as ${b.line * 10}: ${b.line * 10} + ${2 * b.digit} = ${c.line}. That is twice ${AB / 10}.` },
  { art: figures(b.left, [3, 1], c.line) + takeOff(3, pieces[3]!.words), caption: `Read ${b.left} as far as the next even place: ${c.figures}. Divide by ${c.line} and you get <b>${c.digit}</b>, with a little over. Two strips of ${C} × ${AB} are ${c.strips}, and ${c.afterStrips} is left.` },
  { art: figures(c.afterStrips, [1, 0], c.line) + takeOff(4, pieces[4]!.words), caption: `The last corner is ${C} × ${C} = ${c.corner}. Take it off, and nothing is left. So the side comes out exactly.` },
  { art: figures(c.left, null, c.noted) + takeOff(5, null), caption: `Double the ${c.digit} in the same way: ${c.line * 10} + ${2 * c.digit} = ${c.noted}. The doubled number is twice the whole side, so half of it is the side: <b>${root.root}</b>.` },
];
export const BOTH_STEPS = both.length;
export const bothWays = (step: number) => both[step]!;
