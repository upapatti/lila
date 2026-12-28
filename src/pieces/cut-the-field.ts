/** Cutting up a field, entries 173 to 177: pull a corner until four equal sides meet, then cut the figure and slide the pieces. */
import { type Num, div, mul, sign, sqrt, sub, toNumber } from '../maths/fraction.ts';
import { equalSided, levelArea, sideSquared, threeParts } from '../maths/cut-the-field.ts';
import { rootsNear } from '../maths/four-rods.ts';
import { html, spoken, text } from './show.ts';

type Point = readonly [number, number];
export const SIDE = 25;
/** One diagonal is given. The slider counts half of the other, from `low` to `high`, so the other goes in twos. */
export interface Choice { given: number; low: number; high: number; /** Always wrong. */ start: number }
/** Both are Bhaskara's (176). */
export const choices: readonly Choice[] = [
  { given: 30, low: 10, high: 26, start: 13 },
  { given: 14, low: 13, high: 26, start: 17 },
];
const solve = (c: Choice) => { const r = equalSided(SIDE, c.given)!; return { ...r, other: r.other!, area: r.area! }; };
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const near = (square: Num, write: (x: Num) => string = html) => { const r = sqrt(square); return r ? write(r) : `about ${toNumber(rootsNear([square])).toFixed(1)}`; };

export const goal = (c: Choice) => `Four sides of ${SIDE}, and one diagonal of ${c.given}. Pull the marked corner until the sides just meet there. How long is the other diagonal?`;
export const other = (at: number) => String(2 * at);

export function sceneSpoken(at: number, c: Choice): string {
  const off = miss(at, c), dist = near(sideSquared(c.given, 2 * at), spoken);
  const state = !off ? 'all four sides meet exactly' : off < 0 ? 'the sides run past the corner' : 'the sides fall short of the corner';
  return `Four sides of ${SIDE}, given diagonal ${c.given}, other diagonal ${2 * at}. Corner distance is ${dist}; ${state}.`;
}

/** Does the corner stand where the sides of 25 end? Less than nothing when they go past it, more when they fall short. */
export const miss = (at: number, c: Choice) => sign(sub(sideSquared(c.given, 2 * at), SIDE * SIDE));
export function guess(at: number, c: Choice, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const off = miss(at, c);
  if (!off) return { right: true, state: 'right', words: `✓ The sides meet! The other diagonal is <b>${2 * at}</b>. Cut it up below to find the area.` };
  if (idle) return { right: false, state: 'idle', words: `Starting with diagonal ${2 * at} and sides of ${SIDE}. Pull the corner until the sides meet.` };
  const far = `With ${2 * at}, the corner is ${near(sideSquared(c.given, 2 * at))} from each end of the ${c.given}.`;
  return { right: false, state: 'wrong', words: off < 0 ? `${far} The sides are ${SIDE}, so they run past it. Try pulling out.` : `${far} The sides are only ${SIDE}, so they don’t reach it. Try pushing in.` };
}

const INK = '#262a17', ROD = '#7a4a22', GIVEN = '#8a2f6b', FOUND = '#17697a', NEAR = '#e9c75a', FAR = '#b9cf8a', CUT = '#fffaf0';
const line = (a: Point, b: Point, look: string) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${look}/>`;
const polygon = (points: readonly Point[], look: string) => `<polygon points="${points.map((p) => p.join(',')).join(' ')}" ${look}/>`;
const label = (x: number, y: number, words: string, fill = INK, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="15" fill="${fill}" font-weight="700" stroke="#fffaf0" stroke-width="4" paint-order="stroke">${words}</text>`;
const box = (x: number, y: number, dx: number, dy: number) => line([x + dx, y], [x + dx, y + dy], `stroke="${INK}" stroke-width="1.5"`) + line([x, y + dy], [x + dx, y + dy], `stroke="${INK}" stroke-width="1.5"`);

export const SIZE = { x: 0, y: 0, w: 400, h: 236 };
const X = 200, MID = 118, K = 6.6;
/** The handle hangs under the corner, so that it never hides whether the sides meet. */
const HANG = 40;
export const halfAt = (px: number, c: Choice) => Math.min(c.high, Math.max(c.low, Math.round((px - X) / K)));

export function drawing(at: number, c: Choice) {
  const half = (c.given / 2) * K, wide = at * K, right = !miss(at, c), long = Math.hypot(half, wide), reach = SIDE * K;
  const top: Point = [X, MID - half], foot: Point = [X, MID + half], corner: Point = [X + wide, MID], back: Point = [X - wide, MID];
  let art = polygon([top, corner, foot, back], `fill="${NEAR}" fill-opacity="${right ? 1 : 0.55}"`)
    + line(back, corner, `stroke="${FOUND}" stroke-width="3" stroke-dasharray="7 4"`) + line(top, foot, `stroke="${GIVEN}" stroke-width="4"`)
    + line(corner, [corner[0], MID + HANG], 'stroke="var(--mark)" stroke-width="2"');
  const ends: Point[] = [];
  // Each side is a rod of 25 that points at its corner, whether or not it ends there.
  for (const from of [top, foot]) for (const to of [corner, back]) {
    const end: Point = [from[0] + ((to[0] - from[0]) / long) * reach, from[1] + ((to[1] - from[1]) / long) * reach];
    ends.push(end);
    art += line(from, right || long > reach ? end : to, `stroke="${ROD}" stroke-width="5"`);
    // What is left over is in the colour of the handle: a stub past the corner, or a thin line to a corner not reached.
    if (!right) art += line(to, end, `stroke="var(--mark)" stroke-width="${long > reach ? 2 : 5}"`);
  }
  art += [corner, back].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${CUT}"/>`).join('');
  // Outside the middle of the upper sides.
  const nx = (half / long) * 17, ny = (wide / long) * 17;
  art += label(X + wide / 2 + nx, MID - half / 2 - ny + 5, String(SIDE), ROD) + label(X - wide / 2 - nx, MID - half / 2 - ny + 5, String(SIDE), ROD)
    + label(X - 8, MID - half / 2 + 8, String(c.given), GIVEN, 'end') + label(X - wide * 0.3, MID + 19, other(at), FOUND);
  return { art, corner, ends, handle: [corner[0], MID + HANG] as Point };
}

/** A cut piece. It moves by `shift` and turns by `turn` degrees about `about`. */
export interface Tile { points: readonly Point[]; fill: string; shift: Point; turn: number; about: Point }
export interface Picture { under: string; tiles: readonly Tile[]; over: string; caption: string }
export const moveOf = (t: Tile) => `translate(${t.shift[0]}px,${t.shift[1]}px) rotate(${t.turn}deg)`;
export const tileArt = (t: Tile) => `<g class="fly" style="transform-origin:${t.about[0]}px ${t.about[1]}px;transform:${moveOf(t)}">${polygon(t.points, `fill="${t.fill}" stroke="${t.fill}" stroke-width="0.7"`)}</g>`;
/** Where the corners of a piece are after its move. */
export const placed = (t: Tile): Point[] => t.points.map(([x, y]) => {
  const a = (t.turn * Math.PI) / 180, dx = x - t.about[0], dy = y - t.about[1];
  return [t.about[0] + dx * Math.cos(a) - dy * Math.sin(a) + t.shift[0], t.about[1] + dx * Math.sin(a) + dy * Math.cos(a) + t.shift[1]];
});

export const STEPS = 5;
const U = 5.5, C = 160;
export const roomOf = (c: Choice) => ({ x: 0, y: 0, w: 320, h: c.given * U + 50 });

/** The method for four equal sides, and why it works. The last two steps move the pieces. */
export function method(c: Choice, step: number): Picture {
  const s = solve(c), g = html(c.given), o = html(s.other), a = html(div(c.given, 2)), b = html(div(s.other, 2));
  const h = (c.given / 2) * U, w = toNumber(div(s.other, 2)) * U, m = 25 + h, gap = 6;
  const centre: Point = [C, m], top: Point = [C, m - h], foot: Point = [C, m + h], right: Point = [C + w, m], left: Point = [C - w, m];
  const move = (away: Point, slide: Point): Point => step === 3 ? [away[0] * gap, away[1] * gap] : step === 4 ? slide : [0, 0];
  const tile = (points: readonly Point[], fill: string, shift: Point): Tile => ({ points, fill, shift, turn: 0, about: centre });
  const tiles = [
    tile([centre, top, left], NEAR, move([-1, -1], [0, 0])), tile([centre, foot, left], '#f1da8c', move([-1, 1], [0, 0])),
    // These two slide straight across, one down and one up, into the empty corners.
    tile([centre, top, right], FAR, move([1, -1], [-w, h])), tile([centre, foot, right], '#d3e2ae', move([1, 1], [-w, -h])),
  ];
  const outline = polygon([top, right, foot, left], `fill="none" stroke="${ROD}" stroke-width="3"`);
  const crossing = line(top, foot, `stroke="${GIVEN}" stroke-width="3"`) + line(left, right, `stroke="${FOUND}" stroke-width="3" stroke-dasharray="7 4"`);
  const slope = label(C + w / 2 + (h / Math.hypot(h, w)) * 15, m - h / 2 - (w / Math.hypot(h, w)) * 15 + 5, String(SIDE), ROD);
  const halfUp = (y: number) => label(C - 7, y + 5, text(div(c.given, 2)), GIVEN, 'end');
  if (step === 0) return {
    under: '', tiles, over: outline + crossing + box(C, m, 11, -11) + slope + halfUp(m - h / 2) + halfUp(m + h / 2),
    caption: `All four sides are equal, so the figure can be folded along either diagonal and its halves match. That is why the diagonals cut each other in half and cross squarely. Half of ${g} is ${a}.`,
  };
  if (step === 1) return {
    under: '', tiles, over: outline + crossing + polygon([centre, top, right], `fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"`) + box(C, m, 11, -11) + slope + halfUp(m - h / 2) + label(C + w * 0.3, m + 19, text(div(s.other, 2)), FOUND),
    caption: `So each quarter is a right triangle. Its long side is ${SIDE}, and one of the others is ${a}. ${sum(`${SIDE} × ${SIDE} − ${a} × ${a} = ${html(div(s.left, 4))}`)}, and the root of that is ${b}. This is half the other diagonal, so all of it is <b>${o}</b>.`,
  };
  if (step === 2) return {
    under: '', tiles, over: outline + crossing + slope + label(C - 7, m - h / 2 + 5, text(c.given), GIVEN, 'end') + label(C - w * 0.3, m + 19, text(s.other), FOUND),
    caption: `Bhāskara’s rule uses whole diagonals, not halves. They are twice as long, so their squares are four times as large. That is why he starts from four times the square of the side: ${sum(`4 × 625 − ${html(s.given)} = ${html(s.left)}`)}. The root is <b>${o}</b> again.`,
  };
  if (step === 3) return {
    under: '', tiles, over: '',
    caption: `Now cut along both diagonals. You have four right triangles, each with sides of ${a}, ${b} and ${SIDE}. How could they make a rectangle? Think, then press Next.`,
  };
  const round = polygon([[C - w, m - h], [C + w, m - h], [C + w, m + h], [C - w, m + h]], `fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 4"`);
  return {
    under: round + polygon([top, right, foot], `fill="none" stroke="${ROD}" stroke-width="1.5" stroke-dasharray="4 4"`), tiles,
    over: line(left, [C, m - h], `stroke="${CUT}" stroke-width="2"`) + line(left, [C, m + h], `stroke="${CUT}" stroke-width="2"`) + line(left, centre, `stroke="${CUT}" stroke-width="2"`)
      + polygon([[C - w, m - h], top, foot, [C - w, m + h]], `fill="none" stroke="${INK}" stroke-width="2.5"`)
      + label(C - w - 6, m + 5, text(c.given), GIVEN, 'end') + label(C - w / 2, m + h + 18, text(div(s.other, 2)), FOUND) + label(C, m - h - 8, text(s.other), FOUND) + label(C - w / 2, m + 5, text(s.area)),
    caption: `The two green pieces slide across from the right, without turning, and fill a rectangle ${b} by ${g}. So the area is ${sum(`${b} × ${g} = <b>${html(s.area)}</b>`)}. That is half of the rectangle round the whole figure, ${o} by ${g}. So the rule takes half the product of the diagonals.`,
  };
}

/** The figure of 177, in the order of threeParts. */
export const FIELD = { base: 22, top: 11, left: 13, right: 20, height: 12 };
export const LEVEL_STEPS = 3;
export const LEVEL_ROOM = { x: 0, y: 0, w: 320, h: 182 };
export function level(step: number): Picture {
  const p = threeParts(FIELD)!, rule = levelArea(FIELD.base, FIELD.top, FIELD.height);
  const k = 10.4, x0 = 72, ground = 152, at = (x: number, y: number): Point => [x0 + x * k, ground - y * k];
  const l = toNumber(p.leftFoot), r = toNumber(p.rightFoot), { base, top, height: h } = FIELD, turned = step >= 2, inner = base - r;
  const tile = (points: readonly Point[], fill: string, about: Point = [0, 0]): Tile => ({ points, fill, shift: [0, 0], turn: about[0] && turned ? 180 : 0, about });
  const leftMid = at(l / 2, h / 2), rightMid = at(base - r / 2, h / 2);
  const tiles = [
    tile([at(0, h), at(0, 0), leftMid, at(l / 2, h)], '#d8a35c'), tile([at(l, h), at(l / 2, h), leftMid], '#d8a35c', leftMid),
    tile([at(0, 0), at(inner, 0), at(inner, h), at(0, h)], NEAR),
    tile([at(inner, 0), at(inner, h), rightMid, at(base - r / 2, 0)], FAR), tile([at(base, 0), at(base - r / 2, 0), rightMid], FAR, rightMid),
  ];
  const shape = [at(0, 0), at(base, 0), at(l + top, h), at(l, h)], dash = `stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"`;
  const uprights = line(at(0, 0), at(0, h), dash) + line(at(inner, 0), at(inner, h), dash);
  const outline = polygon(shape, `fill="none" stroke="${ROD}" stroke-width="3.5"`);
  const flanks = label(at(l / 2, h / 2)[0] - 14, at(0, h / 2)[1] + 9, String(FIELD.left), ROD, 'end') + label(rightMid[0] + 13, rightMid[1] - 6, String(FIELD.right), ROD, 'start');
  const n = (x: Num) => text(x), [one, two, three] = p.areas;
  if (step < 2) {
    const parts = step === 0
      ? label(at(l / 2, 0)[0], at(0, h)[1] - 8, n(mul(p.leftFoot, -1))) + label(at(inner / 2, 0)[0], at(0, h)[1] - 8, n(p.middle)) + label(at(inner / 2, 0)[0], ground + 19, n(p.middle)) + label(at(inner + r / 2, 0)[0], ground + 19, n(p.rightFoot)) + label(at(inner, 0)[0] - 6, at(0, h / 2)[1] + 5, String(h), INK, 'end')
      : label(at(l / 2, 0)[0] + 2, at(0, h)[1] + 28, n(one)) + label(at(inner / 2, 0)[0], at(0, h / 2)[1] + 5, n(two)) + label(at(inner + r / 3, 0)[0], at(0, h / 3)[1] + 5, n(three));
    return {
      under: '', tiles, over: uprights + outline + flanks + parts,
      caption: step === 0
        ? `Two uprights, each ${h} high, cut the figure into a rectangle and two right triangles. A long side of ${FIELD.left} and an upright of ${h} leave ${n(mul(p.leftFoot, -1))} along the top (${sum('169 − 144 = 25')}, and its root is 5). A long side of ${FIELD.right} leaves ${n(p.rightFoot)} along the base (${sum('400 − 144 = 256')}, and its root is 16). The rectangle is ${sum(`${top} − ${n(mul(p.leftFoot, -1))} = ${n(p.middle)}`)} wide. How much does each part hold?`
        : `The rectangle holds ${sum(`${n(p.middle)} × ${h} = ${n(two)}`)}. A right triangle is half a rectangle: half of ${sum(`${n(mul(p.leftFoot, -1))} × ${h}`)} is ${n(one)}, and half of ${sum(`${n(p.rightFoot)} × ${h}`)} is ${n(three)}. Together they make ${sum(`${n(one)} + ${n(two)} + ${n(three)} = <b>${n(p.area)}</b>`)}. This is the true area.`,
    };
  }
  const from = l / 2, whole = [at(from, 0), at(base - r / 2, 0), at(base - r / 2, h), at(from, h)], w = rule.width;
  const solid = polygon(whole, `fill="none" stroke="${INK}" stroke-width="3"`);
  return {
    under: '', tiles, over: polygon(shape, `fill="none" stroke="${ROD}" stroke-width="2" stroke-dasharray="5 4"`) + solid
      + label(at(from + toNumber(w) / 2, 0)[0], ground + 19, n(w)) + label(at(from, 0)[0] - 7, at(0, h / 3)[1] + 5, String(h), INK, 'end') + label(at(inner / 2, 0)[0], at(0, h / 2)[1] + 5, n(rule.area)),
    caption: `Now find it in one go. Halfway along each sloping side, cut off the tip with an upright line and turn it half round. It fills the gap, and a rectangle is left. It is as wide as half of ${sum(`${top} + ${base}`)}, because each side now stands midway between its two ends. ${sum(`${html(w)} × ${h} = <b>${n(rule.area)}</b>`)}.`,
  };
}
