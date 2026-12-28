/** One diagonal gives the other, entries 178 to 184: slide a rod to find the second diagonal, then move the first and see the rest follow. */
import { type Num, mul, toNumber } from '../maths/fraction.ts';
import { type Rods, type Spot, corners, oldRule, rootsNear, sidesOf } from '../maths/four-rods.ts';
import { type Cut, type Length, areaNear, cut, limits, otherNear } from '../maths/two-diagonals.ts';
import { html, spoken, text } from './show.ts';

/** Entry 178. The book takes 77 for the first diagonal. */
export const rods: Rods = { base: 75, right: 40, top: 51, left: 68 };
export const FIRST = 77;
/** The slider, in whole numbers: for the loose rod, then for the first diagonal, which stops at the last whole numbers where no corner points inwards. */
export const loose = { low: 60, high: 100, start: 70 }, firsts = { low: 18, high: 90, start: FIRST };

export const figure = (first: number): Cut => cut(rods, first * first)!;
const book = figure(FIRST), OTHER = toNumber(book.other.exact!), rule = oldRule(sidesOf(rods))!.area!;

export const goals = [
  'The rod of 77 is one diagonal, and it holds the figure still. Slide the loose rod until it just reaches the far corner. How long is the other diagonal?',
  'Now the first diagonal can change, but the four sides can’t. Pull the marked corner to make it shorter or longer. What happens to everything else?',
] as const;

export function sceneSpoken(mode: 0 | 1, at: number): string {
  if (mode === 0) {
    const pos = at === OTHER ? 'reaches the far corner exactly' : at < OTHER ? 'stops short of the far corner' : 'sticks out past the far corner';
    return `Four-sided figure with sides 75, 40, 51, 68 and first diagonal 77. Loose rod of ${at} ${pos}.`;
  }
  const c = figure(at), o = otherOf(c, spoken), a = areaOf(c, spoken);
  return `First diagonal ${at}: other diagonal is ${o.exact ? '' : 'about '}${o.number}, area is ${a.exact ? '' : 'about '}${a.number}.`;
}

export function guess(at: number, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  if (at === OTHER) return { right: true, state: 'right', words: `✓ <b>${at}</b> just reaches! Nothing else fits, so the 77 already settles it. Open Show the method, or move the first diagonal below.` };
  if (idle) return { right: false, state: 'idle', words: `Starting with a loose rod of ${at} inside a shape fixed by diagonal 77. Slide it to reach the far corner.` };
  const near = Math.abs(at - OTHER) <= 3;
  return { right: false, state: 'wrong', words: at < OTHER ? `${near ? 'Nearly. ' : ''}A rod of ${at} stops ${near ? 'just ' : ''}short of the far corner. The round glass shows that corner from close up.` : `${near ? 'Nearly. ' : ''}A rod of ${at} sticks out ${near ? 'a little ' : ''}past the far corner. The round glass shows that corner from close up.` };
}

const tenth = (x: Num) => toNumber(x).toFixed(1);
const lengthOf = (l: Length, write: (x: Num) => string = html) => l.exact ? { exact: true, number: write(l.exact) } : { exact: false, number: tenth(rootsNear([l.squared])) };
const otherOf = (c: Cut, write: (x: Num) => string = html) => c.other.exact ? { exact: true, number: write(c.other.exact) } : { exact: false, number: tenth(otherNear(c)) };
const areaOf = (c: Cut, write: (x: Num) => string = html) => c.areas.whole ? { exact: true, number: write(c.areas.whole) } : { exact: false, number: tenth(areaNear(c)) };
const about = (r: { exact: boolean; number: string }) => `${r.exact ? '' : 'about '}<b>${r.number}</b>`;

/** What follows from the first diagonal. Nothing here is right or wrong. */
export function follows(first: number): { right: boolean; words: string; state: 'idle' } {
  const c = figure(first), heights = `The dashed lines are the heights of the two triangles over the ${first}: ${about(lengthOf(c.lower))} and ${about(lengthOf(c.upper))}, and the other diagonal is ${about(otherOf(c))}.`;
  if (first === FIRST) return { right: false, state: 'idle', words: `${heights} The area is exactly ${about(areaOf(c))}, as in the book. The old rule, from the sides alone, gives ${html(rule)} too. Is it always right?` };
  const end = first === firsts.low ? ` Below about ${tenth(rootsNear([limits(rods)!.shortestSquared]))} a corner points inwards.`
    : first === firsts.high ? ` At ${html(limits(rods)!.longest)} the 51 and the 40 would lie in one line.` : '';
  return { right: false, state: 'idle', words: `${heights} The area is ${about(areaOf(c))}, but the old rule still says ${html(rule)}.${end}` };
}

const INK = '#1a2436', SIDE = '#6b4a2f', ONE = '#8a2f6b', TWO = '#17697a', LOW = '#2f6e49', UP = '#a14a10', MISS = '#c22a1e', HIT = '#23794a';
const BIG = '#f6d58c', SMALL = '#c9dcef';
type Point = readonly [number, number];
const line = (a: Point, b: Point, look: string) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${look}/>`;
const polygon = (points: readonly Point[], look: string) => `<polygon points="${points.map((p) => p.join(',')).join(' ')}" ${look}/>`;
const label = (x: number, y: number, words: string, fill = INK, anchor = 'middle', size = 15) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" font-weight="700" stroke="#fff" stroke-width="4" paint-order="stroke">${words}</text>`;
const rod = (a: Point, b: Point, colour: string, wide: number, cap = 'round') => line(a, b, `stroke="${colour}" stroke-width="${wide}" stroke-linecap="${cap}"`);
const dashed = (a: Point, b: Point, colour: string) => line(a, b, `stroke="${colour}" stroke-width="2.5" stroke-dasharray="6 4"`);
/** The place `far` from a on the way to b, or past it. */
const toward = (a: Point, b: Point, far: number): Point => { const long = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * far) / long, a[1] + ((b[1] - a[1]) * far) / long]; };
/** A number beside a line, on its left going from a to b. `t` is how far along. */
const beside = (a: Point, b: Point, words: string, colour: string, off = 15, t = 0.5) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], long = Math.hypot(dx, dy);
  return label(a[0] + dx * t + (dy / long) * off, a[1] + dy * t - (dx / long) * off + 5, words, colour);
};
/** A short line across the end of a rod. */
const across = (p: Point, u: Point, half: number, colour: string, wide = 3) => line([p[0] - u[1] * half, p[1] + u[0] * half], [p[0] + u[1] * half, p[1] - u[0] * half], `stroke="${colour}" stroke-width="${wide}"`);

export const SIZE = { x: 0, y: 0, w: 400, h: 240 };
/** The scale and the left end of the base, for finding the other diagonal and for moving the first. */
const VIEWS = [{ k: 3.2, x: 40, y: 214 }, { k: 2.5, x: 16, y: 182 }] as const;
type Four = readonly [Point, Point, Point, Point];
/** The ends of the base, left then right, and the ends of the top, right then left. */
function placed(c: Cut, view: 0 | 1): Four {
  const { k, x, y } = VIEWS[view], p = corners(rods, c.shape), to = ([a, b]: Spot): Point => [x + a * k, y - b * k];
  return [to(p.baseLeft), to(p.baseRight), to(p.topRight), to(p.topLeft)];
}
const sides = (p: Four, wide: number) => sidesOf(rods).map((_, i) => rod(p[i]!, p[(i + 1) % 4]!, SIDE, wide)).join('')
  // Going round in this order, the outside is on the right of each side.
  + sidesOf(rods).map((s, i) => beside(p[(i + 1) % 4]!, p[i]!, text(s), SIDE)).join('');

const LENS = { at: [348, 162] as Point, r: 40, zoom: 4 };
/** The grip sits this far back from the end of the loose rod, so that it doesn't hide the gap. */
const BACK = 40;
/** Finding the other diagonal: a loose rod lies from the left end of the base towards the far corner. */
export function finding(at: number) {
  const { k } = VIEWS[0], p = placed(book, 0), [A, B, C, D] = p, tip = toward(A, C, at * k), won = at === OTHER, end = won ? HIT : MISS;
  const u: Point = [(C[0] - A[0]) / (OTHER * k), (C[1] - A[1]) / (OTHER * k)];
  const { at: M, r, zoom } = LENS, off = (at - OTHER) * k * zoom, on = (far: number): Point => [M[0] + u[0] * far, M[1] + u[1] * far];
  let art = polygon([A, B, D], `fill="${BIG}"`) + polygon([B, C, D], `fill="${SMALL}"`) + rod(B, D, ONE, 5) + beside(D, B, '77', ONE, 14, 0.24) + sides(p, 4);
  art += rod(A, tip, TWO, 6, 'butt') + (won ? '' : line(tip, C, `stroke="${MISS}" stroke-width="2" stroke-dasharray="3 3"`)) + across(tip, u, 7, end);
  art += `<circle cx="${C[0]}" cy="${C[1]}" r="13" fill="none" stroke="${INK}" stroke-width="1.5"/>` + line([C[0] + 9, C[1] + 9], toward(M, C, r), `stroke="${INK}" stroke-width="1.5"`);
  art += `<circle cx="${M[0]}" cy="${M[1]}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` + rod(M, toward(M, [M[0] + D[0] - C[0], M[1] + D[1] - C[1]], r - 2), SIDE, 6) + rod(M, [M[0], M[1] + r - 2], SIDE, 6);
  if (off > 6 - r) art += rod(on(2 - r), on(Math.min(off, r - 2)), TWO, 9, 'butt');
  if (Math.abs(off) < r - 10) art += across(on(off), u, 12, end, 4);
  art += label(254, 20, 'first diagonal 77', ONE, 'start', 14) + label(254, 39, `the other ${won ? at : '?'}`, TWO, 'start', 14);
  return { art, handle: toward(A, C, (at - BACK) * k), tip, corner: C, turn: (Math.atan2(u[1], u[0]) * 180) / Math.PI, k };
}
/** The length that a dragged grip stands for. */
export function looseAt(px: number, py: number): number {
  const [A, , C] = placed(book, 0), { k } = VIEWS[0], far = ((px - A[0]) * (C[0] - A[0]) + (py - A[1]) * (C[1] - A[1])) / (OTHER * k * k);
  return Math.min(loose.high, Math.max(loose.low, Math.round(far + BACK)));
}

/** Moving the first diagonal: the left side turns about the left end of the base, and everything else follows. */
export function moving(first: number) {
  const c = figure(first), p = placed(c, 1), [A, B, C, D] = p, { k } = VIEWS[1];
  const footOf = (f: Num) => toward(B, D, toNumber(f) * k), low = footOf(c.feet!.lower), up = footOf(c.feet!.upper);
  // A foot can lie past either end of the diagonal. A thin line then carries the diagonal on.
  let art = polygon([A, B, D], `fill="${BIG}"`) + polygon([B, C, D], `fill="${SMALL}"`);
  if (toNumber(c.feet!.lower) > first) art += line(D, low, `stroke="${ONE}" stroke-width="1.5"`);
  if (toNumber(c.feet!.upper) < 0) art += line(B, up, `stroke="${ONE}" stroke-width="1.5"`);
  art += dashed(A, low, LOW) + dashed(C, up, UP) + rod(B, D, ONE, 5) + rod(A, C, TWO, 4) + sides(p, 4);
  const say = (r: { exact: boolean; number: string }) => `${r.exact ? '' : '≈ '}${r.number}`, one = lengthOf(c.lower, text), two = lengthOf(c.upper, text);
  const rows: [string, string][] = [[`first diagonal ${first}`, ONE], [`the other ${say(otherOf(c, text))}`, TWO], [`heights ${one.exact && two.exact ? '' : '≈ '}${one.number}, <tspan fill="${UP}">${two.number}</tspan>`, LOW], [`area ${say(areaOf(c, text))}`, INK], [`old rule ${text(rule)}`, first === FIRST ? INK : MISS]];
  art += rows.map(([words, colour], i) => label(254, 18 + i * 17, words, colour, 'start', 14)).join('');
  return { art, handle: D, corners: p, feet: [low, up] as const, turn: (Math.atan2(D[0] - A[0], A[1] - D[1]) * 180) / Math.PI, k };
}
/** The first diagonal that a dragged corner stands for: the left side turns to point at it. */
export function firstAt(px: number, py: number): number {
  const { x, y } = VIEWS[1], b = toNumber(rods.base), l = toNumber(rods.left), dx = px - x, dy = Math.max(0, y - py), far = Math.hypot(dx, dy) || 1;
  return Math.min(firsts.high, Math.max(firsts.low, Math.round(Math.sqrt(Math.max(0, b * b + l * l - (2 * b * l * dx) / far)))));
}

export const STEPS = 5;
export const ROOM = { x: 0, y: 0, w: 320, h: 262 };
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;

/** Ganesa's reason for 181 and 182, then the area of 184. The figure is turned until the 77 lies flat, with the base's triangle below it. */
export function method(step: number): { art: string; caption: string } {
  const k = 2.55, at = (x: number, y: number): Point => [62 + x * k, 96 - y * k];
  const feet = book.feet!, [low, high] = [book.lower.exact!, book.upper.exact!].map(toNumber) as [number, number], [fromA, fromC] = [feet.lower, feet.upper].map(toNumber) as [number, number];
  const gap = book.gap.exact!, span = book.span!, x = FIRST - fromA, z = FIRST - fromC;
  const D = at(0, 0), B = at(FIRST, 0), A = at(x, -low), C = at(z, high), footA = at(x, 0), footC = at(z, 0);
  const pale = step === 3 ? ' fill-opacity=".45"' : '';
  let art = polygon([D, A, B], `fill="${BIG}"${pale}`) + polygon([D, C, B], `fill="${SMALL}"${pale}`) + [[A, B], [B, C], [C, D], [D, A]].map(([a, b]) => rod(a!, b!, SIDE, 4)).join('') + rod(D, B, ONE, 4);
  const names = beside(B, A, '75', SIDE) + beside(C, B, '40', SIDE) + beside(D, C, '51', SIDE) + beside(A, D, '68', SIDE);
  const heights = dashed(A, footA, LOW) + dashed(C, footC, UP), tall = label(footA[0] - 14, footA[1] + 80, String(low), LOW) + label(footC[0] + 13, footC[1] - 27, String(high), UP);
  if (step === 0) return { art: art + names + label(at(38, 0)[0], D[1] + 20, '77', ONE), caption: 'Turn the figure until the 77 lies flat. It cuts the figure into two triangles, with sides 75, 68, 77 and 40, 51, 77. Three sides fix a triangle, so both are fixed. That is why one diagonal is enough.' };
  if (step === 1) return {
    art: art + heights + names + tall + label((D[0] + footA[0]) / 2, D[1] + 18, text(x), LOW) + label((footA[0] + B[0]) / 2 + 6, D[1] + 18, text(feet.lower), LOW) + label(D[0] + 74, D[1] - 6, text(z), UP) + label(B[0] - 32, D[1] - 6, text(feet.upper), UP),
    caption: `Make the 77 the base of both. The rule for the height of a triangle gives where each height stands, and how tall it is. The large triangle’s height is <b>${low}</b>, and it cuts the 77 into ${x} and ${html(feet.lower)}. The small one’s is <b>${high}</b>, and it cuts the 77 into ${z} and ${html(feet.upper)}.`,
  };
  if (step === 2) {
    const bar = (from: Point, y: number, colour: string, words: string) => line([from[0], y], [B[0], y], `stroke="${colour}" stroke-width="2"`) + [from[0], B[0]].map((q) => line([q, y - 5], [q, y + 5], `stroke="${colour}" stroke-width="2"`)).join('') + label((from[0] + B[0]) / 2 + 4, y + 5, words, colour);
    return { art: art + heights + rod(footA, footC, INK, 7, 'butt') + bar(footA, D[1] + 36, LOW, text(feet.lower)) + bar(footC, D[1] - 78, UP, text(feet.upper)) + label(footA[0] + 17, D[1] + 21, text(gap)),
      caption: `The two heights don’t stand at the same place. Measure to both from the same end of the 77, here the right: ${html(feet.lower)} and ${html(feet.upper)}. So their feet are ${sum(`${html(feet.lower)} − ${html(feet.upper)} = <b>${html(gap)}</b>`)} apart. That is how far apart the two far corners are, measured along the 77.` };
  }
  if (step === 3) {
    const top = at(x, high);
    return { art: art + polygon([A, top, C], 'fill="#fff" fill-opacity=".35"') + dashed(A, top, LOW) + dashed(top, C, INK) + rod(A, C, TWO, 5) + label(top[0] - 15, D[1] + 60, text(span), LOW) + label((top[0] + C[0]) / 2, top[1] - 8, text(gap)) + label((A[0] + C[0]) / 2 + 22, D[1] + 60, text(book.other.exact!), TWO),
      caption: `Straight across the 77, those corners are ${sum(`${low} + ${high} = <b>${html(span)}</b>`)} apart, because one is ${low} below it and the other ${high} above it. So make the ${low} longer by ${high}. With the ${html(gap)} it makes a right triangle, and its long side is the other diagonal: ${sum(`${html(mul(gap, gap))} + ${html(mul(span, span))} = ${html(book.other.squared!)}`)}, the square of <b>${html(book.other.exact!)}</b>.` };
  }
  return { art: art + heights + names + label(footA[0] + 26, D[1] + 58, text(book.areas.lower.exact!), INK) + label(footC[0] - 22, D[1] - 14, text(book.areas.upper.exact!), INK),
    caption: `The area is the two triangles together. Each is half of the 77 times its own height: ${sum(`half of 77 × ${low} = ${html(book.areas.lower.exact!)}`)} and ${sum(`half of 77 × ${high} = ${html(book.areas.upper.exact!)}`)}. Together they make <b>${html(book.areas.whole!)}</b>. Every number here began with the four sides and the 77.` };
}
