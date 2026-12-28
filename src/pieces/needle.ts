/** The needle, entries 193 to 200: slide one side in to make a small needle of a known height, and scale it up. */
import { crossing, groundParts } from '../maths/crossing-strings.ts';
import { type Num, mul, toNumber } from '../maths/fraction.ts';
import type { Rods } from '../maths/four-rods.ts';
import { below, heightOn, leg, missAt, needle, pole, timesAsLarge, uprights } from '../maths/needle.ts';
import { html, spoken, text } from './show.ts';

/** Entry 193. `RISING` is the diagonal from the left end of the base, `FALLING` the one down to its right end. */
export const rods: Rods = { base: 300, right: 260, top: 125, left: 195 };
export const RISING = 280, FALLING = 315;
const BASE = 300;
export const { left, right } = uprights(rods, RISING * RISING, FALLING * FALLING)!;
export const tip = needle(BASE, left, right)!;
/** Every other length the question asks for. */
export const results = (() => {
  const poles = { left: pole(left, BASE), right: pole(right, BASE) };
  return {
    byLeft: below(left, right, RISING), byRight: below(right, left, FALLING), poles,
    middle: { ...groundParts(poles.left, poles.right, BASE), height: crossing(poles.left, poles.right).height },
    legs: { left: leg(rods.left, left, tip), right: leg(rods.right, right, tip) },
  };
})();

/** The slider counts in fives, so that a finger can stop on every place. */
export const slide = { low: 20, high: 60, start: 60 };
const STEP = 5;
/** The stop nearest to the divisor: 160, for 159 3/8. */
export const FITS = 32;
/** The base at a stop. At the stop nearest to the divisor the side is drawn, and said to be, at the divisor itself. */
export const baseOf = (stop: number): Num => (stop === FITS ? tip.divisor : stop * STEP);
/** `slide` while looking for the small needle, `small` once it is found, `grown` when the great one is known. */
export type Stage = 'slide' | 'small' | 'grown';

export const goals: Record<Stage, string> = {
  slide: 'Slide the right side in without turning it, until it meets the top of the left side.',
  small: 'No side has turned. So how high is the whole needle, on its base of 300?',
  grown: 'Slide the side again. Base and height change together.',
};

export function sceneSpoken(base: Num, stage: Stage): string {
  const miss = toNumber(missAt(base, tip)), pos = miss === 0 ? 'meets the top of the left side at height 189' : miss > 0 ? 'still stands above the left corner' : 'has dropped below the left corner';
  if (stage === 'grown') return `Shaded needle on base ${spoken(base)} has height ${spoken(heightOn(base, left, tip))}.`;
  return `Shaded needle on base ${spoken(base)}: the sliding side ${pos}.`;
}

const near = (stop: number) => stop !== FITS && Math.abs(toNumber(missAt(baseOf(stop), tip))) < 8;
/** While looking for the small needle. No height is said before it fits. */
export function guess(stop: number): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  if (stop === FITS) return { right: true, state: 'right', words: `✓ It fits! This small needle is <b>${text(left.height)}</b> high, like the upright. Its base is <b style="white-space:nowrap">${html(tip.divisor)}</b>. (The slider moves in fives. Its nearest stop is ${FITS * STEP}, so we set the side exactly.)` };
  if (stop === slide.high) return { right: false, state: 'idle', words: 'The point is far above the top of the left side. Slide left, and it comes down.' };
  const close = near(stop), glass = close ? ' The round glass shows the gap from close up.' : '';
  return { right: false, state: 'wrong', words: (stop > FITS ? `${close ? 'Nearly. ' : ''}The point is still above the top of the left side.` : `${close ? 'A little too far' : 'Too far'}. The point is now below the top of the left side.`) + glass };
}

export const question = 'Once it fits: about how high is the whole needle?';
/** Heights to choose from. The wrong ones are ours: the same length added to both, and twice as high. */
export const heights = [330, 356, 378] as const;
export const RIGHT = 356;
const more = timesAsLarge(BASE, tip), added = missAt(BASE, tip);
export function judge(height: number): { right: boolean; words: string; state: 'wrong' | 'right' } {
  if (height === RIGHT) return { right: true, state: 'right', words: `✓ Yes! 300 is <b style="white-space:nowrap">${html(more)}</b> times ${html(tip.divisor)}. The shape is the same, so the height is ${html(more)} times 189. That is exactly <b style="white-space:nowrap">${html(tip.height)}</b>.` };
  if (height === heights[0]) return { right: false, state: 'wrong', words: `That adds the same ${html(added)} to the base and to the height. But ${html(tip.divisor)} along gave 189 up, so the height grows faster than the base.` };
  return { right: false, state: 'wrong', words: `That is twice 189. But twice ${html(tip.divisor)} is ${html(mul(2, tip.divisor))}, and the base is only 300.` };
}
export const GROWING = 'Watch the base and the height grow together.';

/** What sliding does once the needle is known. Nothing here is right or wrong. */
export function follows(stop: number): { right: boolean; words: string; state: 'idle' } {
  const base = baseOf(stop), says = `On a base of ${html(base)} the needle is <b style="white-space:nowrap">${html(heightOn(base, left, tip))}</b> high.`;
  const more = stop === FITS ? 'This is the small needle again.'
    : base === BASE ? 'This is Bhāskara’s own figure.'
    : base === BASE / 2 ? 'Half the base, and exactly half the height.'
    : base === BASE / 3 ? 'A third of the base, and exactly a third of the height.'
    : 'Divide the height by the base, and you always get the same number.';
  return { right: false, state: 'idle', words: `${says} ${more}` };
}

const INK = '#1a2436', SIDE = '#6b4a2f', MORE = '#8a2f6b', MISS = '#c22a1e', HIT = '#23794a', UP = '#17697a';
const BIG = '#c9dcef', SMALL = '#f3bf62', FIGURE = '#f6e2b4', GHOST = '#8b97a8';
export type Point = readonly [number, number];
const line = (a: Point, b: Point, look: string) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${look}/>`;
const polygon = (points: readonly Point[], look: string) => `<polygon points="${points.map((p) => p.join(',')).join(' ')}" ${look}/>`;
const label = (x: number, y: number, words: string, fill = INK, anchor = 'middle', size = 15) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" font-weight="700" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
const rod = (a: Point, b: Point, colour: string, wide: number, cap = 'round') => line(a, b, `stroke="${colour}" stroke-width="${wide}" stroke-linecap="${cap}"`);
const dashed = (a: Point, b: Point, colour: string, wide = 2) => line(a, b, `stroke="${colour}" stroke-width="${wide}" stroke-dasharray="6 4"`);
const dot = (p: Point, r: number, fill: string) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="1.5"/>`;
/** A measure along the base, below the drawing. */
const measure = (from: Point, to: Point, y: number, words: string, colour = INK) => {
  const [a, b] = [from[0] + 1, to[0] - 1], mid = (a + b) / 2, half = Math.min((b - a) / 2, words.length * 5 + 2), look = `stroke="${colour}" stroke-width="1.5"`;
  return line([a, y], [mid - half, y], look) + line([mid + half, y], [b, y], look) + [a, b].map((x) => line([x, y - 4], [x, y + 4], look)).join('') + label(mid, y + 5, words, colour);
};

const L = { link: toNumber(left.link), height: toNumber(left.height) }, R = { link: toNumber(right.link), height: toNumber(right.height) };
const TIP = { x: toNumber(tip.left), height: toNumber(tip.height) };
/** How far each side leans in for every step up. */
const LEAN = { left: L.link / L.height, right: R.link / R.height };

export const SIZE = { x: 0, y: 0, w: 400, h: 262 };
const K = 0.62, X0 = 62, Y0 = 234, at = (x: number, y: number): Point => [X0 + x * K, Y0 - y * K];
const LENS = { at: [44, 48] as Point, r: 40, zoom: 7 };

/** The left side stays, and the right side moves along the base with the same slope. While the needle grows, its height is only `rough`. */
export function sliding(base: Num, stage: Stage, rough = false) {
  const wide = toNumber(base), h = heightOn(base, left, tip), high = toNumber(h), miss = toNumber(missAt(base, tip)), fits = miss === 0;
  const A = at(0, 0), B = at(BASE, 0), T = at(TIP.x, TIP.height), D = at(L.link, L.height), C = at(BASE - R.link, R.height), E = at(wide, 0), P = at(LEAN.left * high, high);
  const grown = stage === 'grown', bar = B[0] + 34, top = grown ? P : T, look = `stroke="${UP}" stroke-width="2"`;
  let art = polygon([A, B, T], `fill="${BIG}"`) + polygon([A, E, P], `fill="${SMALL}"`);
  art += [[D, T], [B, T], [D, C]].map(([a, b]) => dashed(a!, b!, GHOST, 1.5)).join('') + rod(A, B, GHOST, 1.5);
  art += rod(D, at(L.link, 0), UP, fits ? 4 : 2.5) + dashed(C, at(BASE - R.link, 0), UP, 1.5);
  art += dashed(top, [bar, top[1]], GHOST, 1.5) + line([bar, top[1]], [bar, Y0], look) + [top[1], Y0].map((y) => line([bar - 5, y], [bar + 5, y], look)).join('');
  if (miss > 0) art += rod(D, P, MORE, 3, 'butt');
  art += rod(A, E, SIDE, 4) + rod(A, D, SIDE, 4) + rod(E, P, MORE, 4);
  art += dot(D, 4, SIDE) + (stage === 'slide' ? label(D[0] - 13, D[1] + 5, 'to here', SIDE, 'end', 14) : '') + dot(P, 4, MORE);
  if (fits) art += `<circle cx="${D[0]}" cy="${D[1]}" r="9" fill="none" stroke="${HIT}" stroke-width="2.5"/>`;
  art += label(A[0] - 2, 196, '195', SIDE, 'end', 14) + label(B[0] - 20, 176, '260', SIDE, 'start', 14) + label(D[0] + 15, 214, text(left.height), UP, 'middle', 14) + label(C[0] + 15, 214, text(right.height), UP, 'middle', 14);
  art += label((A[0] + E[0]) / 2, Y0 + 21, text(base), SIDE);
  art += label(bar + 10, (top[1] + Y0) / 2 + 6, grown ? (rough ? `about ${Math.round(high)}` : text(h)) : '?', UP, 'start', grown ? 16 : 24);
  if (stage === 'slide' && !fits && Math.abs(miss) < 8) art += lens(miss, D);
  return { art, handle: E, corners: [A, E, P] as const, target: D };
}

/** The round glass: the top of the left side and the sliding side, seven times as large. */
function lens(miss: number, D: Point): string {
  const { at: [x, y], r, zoom } = LENS, gap = miss * K * zoom, up = gap / (LEAN.left + LEAN.right), P: Point = [x + LEAN.left * up, y - up];
  /** Where a side leaves the glass, going down (1) or up (-1): `off` is its place at the level of the top, and it leans by `lean`. */
  const edge = (off: number, lean: number, way: 1 | -1): Point => {
    const a = 1 + lean * lean, b = off * lean, down = (-b + way * Math.sqrt(b * b - a * (off * off - (r - 3) ** 2))) / a;
    return [x + off + lean * down, y + down];
  };
  return `<circle cx="${D[0]}" cy="${D[1]}" r="9" fill="none" stroke="${INK}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`
    + dashed([x, y], edge(0, -LEAN.left, -1), GHOST, 1.5) + rod([x, y], edge(0, -LEAN.left, 1), SIDE, 4, 'butt') + rod(P, edge(gap, LEAN.right, 1), MORE, 4, 'butt') + rod([x, y], P, MISS, 3, 'butt') + dot([x, y], 4, SIDE) + dot(P, 4, MORE);
}
/** The stop that a dragged end stands for. */
export const stopAt = (x: number) => Math.min(slide.high, Math.max(slide.low, Math.round((x - X0) / K / STEP)));

export const ROOM = { x: 0, y: 0, w: 320, h: 288 };
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const of = (x: Num) => html(x);

const k = 0.58, y0 = 240, to = (x: number, y: number): Point => [46 + x * k, y0 - y * k], ROW1 = y0 + 16, ROW2 = y0 + 36;
const A = to(0, 0), B = to(BASE, 0), D = to(L.link, L.height), C = to(BASE - R.link, R.height), footD = to(L.link, 0), footC = to(BASE - R.link, 0), T = to(TIP.x, TIP.height), M = to(toNumber(tip.divisor), 0);
const frame = (colour = SIDE, wide = 3) => [[A, B], [B, C], [C, D], [D, A]].map(([a, b]) => rod(a!, b!, colour, wide)).join('');
const stand = rod(D, footD, UP, 3) + rod(C, footC, UP, 3);
/** One pair of triangles of the same shape in each picture: the small one amber, the large one blue. */
export interface Shown { art: string; caption: string; pair: readonly (readonly Point[])[] }
const show = (small: readonly Point[], large: readonly Point[], rest: string, caption: string): Shown => ({
  pair: [small, large], caption,
  art: polygon(large, `fill="${BIG}"`) + polygon(small, `fill="${SMALL}"`) + rest,
});

/** The needle, 198 to 200, with Gaṇeśa's small needle (note 2). */
export const method: readonly Shown[] = [
  // These two don't have the same shape, so neither is amber or blue.
  show([A, footD, D], [footC, B, C],
    polygon([A, footD, D], `fill="${FIGURE}"`) + polygon([footC, B, C], `fill="${FIGURE}"`) + frame() + stand + label(footD[0] + 17, y0 - 60, '189', UP) + label(footC[0] - 17, y0 - 40, '224', UP) + label(A[0] - 6, y0 - 58, '195', SIDE) + label(B[0] - 18, y0 - 76, '260', SIDE)
    + measure(A, footD, ROW1, text(left.link)) + measure(footC, B, ROW1, text(right.link)),
    `First, where do the uprights stand? Each makes a right triangle with the side next to it. ${sum(`195² − 189² = ${of(mul(left.link, left.link))}`)}, which is 48². So the left one stands <b>48</b> from its corner. In the same way, the right one stands <b>132</b> from its own.`),
  show([footD, M, D], [footC, B, C],
    frame() + stand + rod(D, M, MORE, 3) + label(footD[0] + 16, y0 - 22, '189', UP) + label(footC[0] + 18, y0 - 34, '224', UP)
    + measure(footD, M, ROW1, text(tip.mean)) + measure(footC, B, ROW1, '132'),
    `Now slide the right side in, to the top of the left side. It has not turned, so the two shaded triangles have the same shape. If 224 up goes with 132 along, then 189 up goes with ${sum(`132 × 189 ÷ 224 = <b>${of(tip.mean)}</b>`)}.`),
  show([A, M, D], [A, M, D],
    polygon([A, M, D], `fill="${SMALL}"`) + frame(GHOST, 2) + rod(A, D, SIDE, 3) + rod(D, M, MORE, 3) + rod(A, M, SIDE, 3) + rod(D, footD, UP, 3) + label(footD[0] + 16, y0 - 22, '189', UP)
    + measure(A, footD, ROW1, '48') + measure(footD, M, ROW1, text(tip.mean)) + measure(A, M, ROW2, text(tip.divisor)),
    `The two pieces of base lie side by side under the small needle. So it is 189 high, and its base is ${sum(`48 + ${of(tip.mean)} = <b>${of(tip.divisor)}</b>`)}.`),
  show([A, M, D], [A, B, T], (() => {
    const bar = B[0] + 16;
    return frame(GHOST, 2) + rod(A, T, SIDE, 3) + rod(B, T, SIDE, 3) + rod(D, M, MORE, 3) + rod(D, footD, UP, 3) + dashed(T, [bar, T[1]], GHOST, 1.5) + line([bar, T[1]], [bar, y0], `stroke="${UP}" stroke-width="2"`) + line([bar - 5, y0], [bar + 5, y0], `stroke="${UP}" stroke-width="2"`) + dot(T, 4, INK)
      + label(bar + 5, y0 - 104, text(tip.height), UP, 'start') + label(footD[0] + 16, y0 - 22, '189', UP)
      + measure(A, M, ROW1, text(tip.divisor)) + measure(A, B, ROW2, '300');
  })(),
    `The small needle and the whole one have the same slopes, so they have the same shape. If a base of ${of(tip.divisor)} goes with 189 up, then 300 goes with ${sum(`189 × 300 ÷ ${of(tip.divisor)} = <b>${of(tip.height)}</b>`)}.`),
];

/** Every answer to the question, for the table on the page: what, the sum, and the answer. */
export const table: readonly { name: string; sum: string; answer: string }[] = [
  { name: 'Left upright, below the 280', sum: '48 × 224 ÷ 168', answer: html(results.byLeft.upright) },
  { name: 'The 280, below that crossing', sum: '48 × 280 ÷ 168', answer: html(results.byLeft.diagonal) },
  { name: 'Right upright, below the 315', sum: '132 × 189 ÷ 252', answer: html(results.byRight.upright) },
  { name: 'The 315, below that crossing', sum: '132 × 315 ÷ 252', answer: html(results.byRight.diagonal) },
  { name: 'Crossing of the diagonals, height', sum: '225 × 400 ÷ 625', answer: html(results.middle.height) },
  { name: 'Base, left of that crossing', sum: '225 × 300 ÷ 625', answer: html(results.middle.left) },
  { name: 'Base, right of that crossing', sum: '400 × 300 ÷ 625', answer: html(results.middle.right) },
  { name: 'Needle, height', sum: `189 × 300 ÷ ${html(tip.divisor)}`, answer: html(tip.height) },
  { name: 'Base, left of the needle’s height', sum: `48 × 300 ÷ ${html(tip.divisor)}`, answer: html(tip.left) },
  { name: 'Base, right of the needle’s height', sum: `${html(tip.mean)} × 300 ÷ ${html(tip.divisor)}`, answer: html(tip.right) },
  { name: 'Needle, left side', sum: `195 × ${html(tip.height)} ÷ 189`, answer: html(results.legs.left) },
  { name: 'Needle, right side', sum: `260 × ${html(tip.height)} ÷ 224`, answer: html(results.legs.right) },
];
