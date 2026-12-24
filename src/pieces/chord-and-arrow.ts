/** The bow, its string and its arrow, entries 206 to 208: two lengths are given, and the third is found by making the bow fit. */
import { type Num, div, frac, mul, sub, toNumber } from '../maths/fraction.ts';
import { arrowOf, chordOf, diameterOf, fit, halfTriangle } from '../maths/chord-and-arrow.ts';
import { html, text } from './show.ts';

type Point = readonly [number, number];
export type Part = 'arrow' | 'string' | 'circle';
/** The guess moves over the whole numbers from `low` to `high`, each worth one part of a unit out of `parts`. `start` is always wrong. */
export interface Question { find: Part; circle?: number; string?: number; arrow?: number; parts: number; low: number; high: number; start: number }
/** Bhaskara's (208), then the numbers of a note to Brahmagupta 41, then ours. */
export const questions: readonly Question[] = [
  { find: 'arrow', circle: 10, string: 6, parts: 2, low: 1, high: 10, start: 6 },
  { find: 'string', circle: 10, arrow: 2, parts: 1, low: 1, high: 10, start: 5 },
  { find: 'circle', string: 12, arrow: 4, parts: 1, low: 12, high: 18, start: 17 },
];
const given = (q: Question) => (q.find === 'arrow' ? [`circle ${q.circle}`, `string ${q.string}`] : q.find === 'string' ? [`circle ${q.circle}`, `arrow ${q.arrow}`] : [`string ${q.string}`, `arrow ${q.arrow}`]);
export const name = (q: Question) => [`Find the ${q.find}`, given(q).join(', ')] as const;

export function goal(q: Question): string {
  if (q.find === 'arrow') return `The circle is ${q.circle} across and the string is ${q.string} long. Slide the string until both its ends touch the circle. How long is the arrow then?`;
  if (q.find === 'string') return `The circle is ${q.circle} across and the arrow is ${q.arrow} long. Stretch the string until both its ends touch the circle. How long is it then?`;
  return `The string is ${q.string} long and the arrow is ${q.arrow}. Change the circle until the tip of the arrow touches it. How far across is it then?`;
}

/** The three lengths with the guess in its place. */
export function lengths(at: number, q: Question): Record<Part, Num> {
  const g = frac(at, q.parts);
  return { circle: q.circle ?? g, string: q.string ?? g, arrow: q.arrow ?? g };
}
/** The three true lengths. */
export function solve(q: Question): Record<Part, Num> {
  if (q.find === 'arrow') return { circle: q.circle!, string: q.string!, arrow: arrowOf(q.circle!, q.string!)!.arrow! };
  if (q.find === 'string') return { circle: q.circle!, arrow: q.arrow!, string: chordOf(q.circle!, q.arrow!)!.chord! };
  return { string: q.string!, arrow: q.arrow!, circle: diameterOf(q.string!, q.arrow!).diameter };
}

const said = (q: Question, g: string) => (q.find === 'circle' ? `${g} across` : `${g} long`);
export const reading = (at: number, q: Question) => ({ label: `Your ${q.find}:`, words: said(q, text(frac(at, q.parts))), spoken: said(q, String(at / q.parts)) });

const nowrap = (s: string) => `<span style="white-space:nowrap">${s}</span>`;

export function guess(at: number, q: Question): { right: boolean; words: string } {
  const l = lengths(at, q), f = fit(l.circle, l.string, l.arrow);
  if (f === 0) {
    const t = halfTriangle(l.circle, l.string, l.arrow);
    return { right: true, words: `It fits! The ${q.find} is <b>${said(q, html(l[q.find]))}</b>. The shaded triangle has half the string, ${html(t.half)}, the rest of a radius, ${html(t.upright)}, and a whole radius, ${nowrap(`${html(t.radius)}.`)}` };
  }
  if (q.find === 'circle') return { right: false, words: f > 0 ? 'Not yet. The arrow stops short of the circle.' : 'Not yet. The arrow pokes out of the circle.' };
  return { right: false, words: f < 0 ? 'Not yet. The ends of the string don’t reach the circle.' : 'Not yet. The ends of the string stick out of the circle.' };
}

const INK = 'var(--ink)', RING = '#2458a0', STRING = '#2f6e49', WOOD = '#7a4a26', ARROW = '#983f10';
const line = (a: Point, b: Point, colour: string, width: number, more = '') => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${colour}" stroke-width="${width}" ${more}/>`;
const shape = (points: readonly Point[], look: string) => `<polygon points="${points.map((p) => p.join(',')).join(' ')}" ${look}/>`;
const dot = ([x, y]: Point, r: number, look: string) => `<circle cx="${x}" cy="${y}" r="${r}" ${look}/>`;
const label = (x: number, y: number, words: string, fill = INK, anchor = 'middle', size = 15) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
/** An arrow whose length is exactly from `from` to `to`, tip included. */
const shot = (from: number, to: number, y: number) =>
  line([from, y], [to - 7, y], ARROW, 3.5) + shape([[to, y], [to - 9, y - 5.5], [to - 9, y + 5.5]], `fill="${ARROW}"`);
/** The part of the circle that the string cuts off, as a wooden bow. */
const bow = (x: number, top: number, bottom: number, r: number, width: number) => `<path d="M${x} ${top}A${r} ${r} 0 0 1 ${x} ${bottom}" fill="none" stroke="${WOOD}" stroke-width="${width}" stroke-linecap="round"/>`;

export const SIZE = { x: 0, y: 0, w: 400, h: 240 };
const MID = 120;
/** Where the string stands when the circle changes, and one unit there. */
const STAND = 262, SMALL = 11.2;
const CENTRE = 190, UNIT = 20;

/** Everything in the drawing stands on the level diameter. The string is upright, and the arrow points right, as in the figure of entry 208. */
function plan(at: number, q: Question) {
  const l = lengths(at, q), d = toNumber(l.circle), s = toNumber(l.string), a = toNumber(l.arrow), half = s / 2;
  if (q.find === 'circle') {
    // Here the string always spans the circle, and the arrow may be too short or too long.
    const k = SMALL, across = Math.sqrt((d / 2) ** 2 - half ** 2);
    return { k, r: (d / 2) * k, cx: STAND - across * k, x: STAND, half: half * k, tip: STAND + a * k };
  }
  const k = UNIT, r = (d / 2) * k;
  return { k, r, cx: CENTRE, x: CENTRE + r - a * k, half: half * k, tip: CENTRE + r };
}

export function drawing(at: number, q: Question) {
  const p = plan(at, q), l = lengths(at, q), right = guess(at, q).right;
  const top: Point = [p.x, MID - p.half], end: Point = [p.x, MID + p.half], left = p.cx - p.r;
  let art = dot([p.cx, MID], p.r, `fill="#fffdf7" stroke="${RING}" stroke-width="2.5"`);
  if (right) art += shape([[p.cx, MID], [p.x, MID], top], `fill="#ffd98a" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`);
  art += line([left, MID], [p.cx + p.r, MID], '#7d8aa0', 1.5, 'stroke-dasharray="5 4"');
  if (right) art += bow(p.x, top[1], end[1], p.r, 6);
  art += line(top, end, STRING, 3.5) + dot(top, 3.5, `fill="${STRING}"`) + dot(end, 3.5, `fill="${STRING}"`) + shot(p.x, p.tip, MID);
  // Once it fits, the numbers make room for the triangle.
  const across = label(q.find === 'circle' ? (left + (right ? p.cx : p.x)) / 2 : 134, MID - 14, `${text(l.circle)} across`, RING, 'middle', q.find === 'circle' ? 13 : 15);
  const string = `string ${text(l.string)}`;
  art += across + (q.find === 'circle' || right ? label(p.x + 6, MID + p.half + 17, string, STRING, 'start') : label(p.x - 8, MID - 38, string, STRING, 'end'));
  art += label(Math.max(p.cx + p.r, p.tip) + 9, MID + 5, `arrow ${text(l.arrow)}`, ARROW, 'start');
  let handle: Point;
  if (q.find === 'arrow') handle = [p.x, MID + p.half / 2];
  else if (q.find === 'circle') handle = [left, MID];
  else { handle = [p.x - 40, MID + p.half * 0.85]; art += line(handle, [p.x - 3, handle[1]], 'var(--mark)', 2, 'stroke-dasharray="2 4"'); }
  return { art, handle, turn: q.find === 'string' ? 90 : 0 };
}

/** The guess that puts the handle nearest to a dragged place. */
export function guessAt(x: number, y: number, q: Question): number {
  const off = (at: number) => { const [hx, hy] = drawing(at, q).handle; return q.find === 'string' ? Math.abs(hy - y) : Math.abs(hx - x); };
  let best = q.low;
  for (let at = q.low; at <= q.high; at++) if (off(at) < off(best)) best = at;
  return best;
}

/* The method: Suryadasa's reasons (note 2 to 206), on the finished figure. */

export const STEPS = 3;
export const ROOM = { x: 0, y: 0, w: 320, h: 238 };

export function method(q: Question, step: number): { art: string; caption: string } {
  const l = solve(q), t = halfTriangle(l.circle, l.string, l.arrow), C = html(l.circle), S = html(l.string), A = html(l.arrow);
  const k = 176 / toNumber(l.circle), cx = 156, cy = 98, r = 88, x = cx + toNumber(t.upright) * k, h = toNumber(t.half) * k;
  const top: Point = [x, cy - h], end: Point = [x, cy + h], mid: Point = [x, cy], O: Point = [cx, cy], far: Point = [2 * cx - x, cy + h];
  const ring = dot(O, r, `fill="#fffdf7" stroke="${RING}" stroke-width="2.5"`), wood = bow(x, top[1], end[1], r, 5);
  const across = line([cx - r, cy], [cx + r, cy], '#7d8aa0', 1.5, 'stroke-dasharray="5 4"');
  const string = line(top, end, STRING, 3.5), arrow = shot(x, cx + r, cy);
  /** Lengths measured along the diameter, written below the circle. */
  const row = (cuts: readonly number[], names: readonly string[], inks: readonly string[]) => cuts.map((c) => line([c, c === x ? end[1] : cy], [c, 206], '#7d8aa0', 1, 'stroke-dasharray="2 4"')).join('') +
    names.map((n, i) => line([cuts[i]! + 1, 206], [cuts[i + 1]! - 1, 206], inks[i]!, 3) + label((cuts[i]! + cuts[i + 1]!) / 2, 227, n, inks[i]!)).join('') +
    cuts.map((c) => line([c, 200], [c, 212], INK, 1.5)).join('');
  const triangle = (fill: string) => shape([O, mid, top], `fill="${fill}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`);
  /** Beside the middle of the radius that goes to the top of the string. */
  const onRadius = (words: string) => label((cx + x) / 2 - 7, cy - h / 2 - 3, words, INK, 'end');

  if (q.find === 'arrow') {
    const m = arrowOf(l.circle, l.string)!, root = html(m.root!);
    const base = ring + shape([top, end, far], `fill="#ffeec9"`) + triangle('#ffd98a') + across + wood;
    const lines = line(top, far, INK, 2.5) + line(far, end, RING, 3.5) + string + arrow + dot(O, 3.5, `fill="${INK}"`) + label((cx + far[0]) / 2 - 8, cy + h / 2 - 6, text(l.circle), INK, 'end') + label(x - 9, cy + h / 2 + 5, text(l.string), STRING, 'end');
    if (step === 0) return {
      art: base + lines + label(cx, far[1] + 19, '?', RING),
      caption: `Take a line from the top of the string through the centre to the far side. It is a diameter, ${C}. Join its far end to the bottom of the string. The small triangle has a right angle, because the arrow’s line crosses the string squarely. The large one is the same shape, twice the size. So it has a right angle too, between the string, ${S}, and the blue line.`,
    };
    if (step === 1) return {
      art: base + lines + label(cx, far[1] + 19, text(m.root!), RING),
      caption: `In a right triangle, take the square of the string from the square of the diameter, and the square of the blue line is left. A difference of squares is a sum times a difference: ${nowrap(`(${C} + ${S}) × (${C} − ${S})`)} = ${nowrap(`${html(m.sum)} × ${html(m.difference)} = ${html(m.product)}.`)} Its square root is <b>${root}</b>, the blue line.`,
    };
    return {
      art: base + lines + line([far[0], cy - h], [far[0], cy + h], STRING, 2, 'stroke-dasharray="6 5"') + row([cx - r, far[0], x, cx + r], [text(l.arrow), text(m.root!), text(l.arrow)], [ARROW, RING, ARROW]),
      caption: `The blue line is as long as the middle of the diameter, from this string to a matching one on the other side. The two ends left over are equal, and each is an arrow. So ${nowrap(`${C} − ${root} = ${html(m.remainder!)}`)} is two arrows, and half of it is <b>${html(m.arrow!)}</b>.`,
    };
  }

  const inside = ring + triangle('#ffd98a') + across + wood + string + arrow + line(O, mid, RING, 3.5) + dot(O, 3.5, `fill="${INK}"`) + label((x + cx + r) / 2 - 2, cy - 11, text(l.arrow), ARROW);
  const half = (words: string) => label(x + 8, cy - h / 2 - 2, words, STRING, 'start');
  const rest = row([cx - r, x, cx + r], [text(sub(l.circle, l.arrow)), text(l.arrow)], [RING, ARROW]);
  if (q.find === 'string') {
    const m = chordOf(l.circle, l.arrow)!, R = html(t.radius), U = html(t.upright);
    const art = inside + onRadius(text(t.radius)) + label((cx + x) / 2, cy + 20, text(t.upright), RING);
    if (step === 0) return {
      art: art + half('?'),
      caption: `Draw a radius to the top of the string. It is half of ${C}, which is ${R}. From the centre to the string is a radius less the arrow: ${nowrap(`${R} − ${A} = ${U}.`)} The arrow’s line crosses the string squarely, in the middle. So these two and half the string make a right triangle.`,
    };
    if (step === 1) return {
      art: art + half('?') + rest,
      caption: `The square of half the string is the square of ${R} less the square of ${U}. A difference of squares is a sum times a difference: ${nowrap(`(${R} + ${U}) × (${R} − ${U})`)} = ${nowrap(`${html(m.rest)} × ${A} = <b>${html(m.product)}</b>.`)} The ${html(m.rest)} is the diameter less the arrow, and the ${A} is the arrow. That is why the rule multiplies those two.`,
    };
    return {
      art: art + half(text(m.half!)) + label(x + 8, cy + h / 2 + 12, text(m.half!), STRING, 'start') + rest,
      caption: `The square root of ${html(m.product)} is ${html(m.half!)}. That is half the string. The other half is equal to it, so the whole string is ${nowrap(`2 × ${html(m.half!)} = <b>${html(m.chord!)}</b>.`)}`,
    };
  }

  const m = diameterOf(l.string, l.arrow), H = html(m.half);
  const art = inside + onRadius('radius') + half(text(m.half));
  if (step === 0) return {
    art: art + label(x - 6, cy + 21, `radius − ${text(l.arrow)}`, RING, 'end'),
    caption: `Draw a radius to the top of the string. We don’t know its length. From the centre to the string is a radius less the arrow. The arrow’s line crosses the string squarely, so these two and half the string make a right triangle. The square of half the string, ${nowrap(`${H} × ${H} = <b>${html(m.squared)}</b>`)}, is the difference between their squares.`,
  };
  if (step === 1) return {
    art: art + rest,
    caption: `A difference of squares is a sum times a difference. The radius and the shorter line differ by the arrow, ${A}. Added together, they make the rest of the diameter, from the string to the far side. So divide by the arrow to find it: ${nowrap(`${html(m.squared)} ÷ ${A} = <b>${html(m.rest)}</b>.`)}`,
  };
  return {
    art: art + rest,
    caption: `The diameter is the rest and the arrow together: ${nowrap(`${html(m.rest)} + ${A} = <b>${html(m.diameter)}</b>.`)} You can check it. The radius is ${html(div(m.diameter, 2))}, and less the arrow it is ${html(t.upright)}. Their squares are ${html(mul(t.radius, t.radius))} and ${html(mul(t.upright, t.upright))}, and they differ by ${html(m.squared)}.`,
  };
}
