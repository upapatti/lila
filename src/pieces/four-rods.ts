/** Four hinged rods, entries 161, 162 and 167 to 172: push them for the largest area, then see why four sides don't fix it. */
import { type Frac, type Num, add, equal, frac, mul, sign, sqrt, sub, toNumber } from '../maths/fraction.ts';
import { type Rods, type Shape, type Spot, corners, largest, oldRule, pushed, rootsNear, sidesOf } from '../maths/four-rods.ts';
import { html, spoken, text } from './show.ts';

/** A set of rods. The slider counts how far the left rod leans to the right, in halves, from `low` to `high`. */
export interface Choice { rods: Rods; name: string; low: number; high: number; /** Never the largest. */ start: number }
/** Bhaskara's rods (168), then four equal ones, which are ours. The ends are the last halves before two rods come into one line. */
export const choices: readonly Choice[] = [
  { rods: { base: 14, right: 13, top: 9, left: 12 }, name: '14, 13, 9 and 12', low: -10, high: 19, start: 12 },
  { rods: { base: 10, right: 10, top: 10, left: 10 }, name: 'four rods of 10', low: -19, high: 19, start: 16 },
];

const lean = (at: number) => frac(at, 2);
export const shape = (at: number, c: Choice): Shape => pushed(c.rods, lean(at))!;
/** A square root, or a sum of them, in words. */
const rooted = (squares: readonly Frac[], write: (x: Num) => string = html) => {
  const roots = squares.map((s) => sqrt(s));
  if (roots.every((r) => r !== null)) return { exact: true, number: write(roots.reduce<Frac>((s, r) => add(s, r), frac(0))) };
  const near = rootsNear(squares);
  return { exact: false, number: near.d === 1n ? `${near.n}.0` : toNumber(near).toFixed(1) };
};
const areaOf = (s: Shape, write?: (x: Num) => string) => rooted([s.lowerSquared, s.upperSquared], write);
const about = (r: { exact: boolean; number: string }, exactly = '') => `${r.exact ? exactly : 'about '}<b>${r.number}</b>`;
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;

export const goal = (c: Choice) => `Four rods${equal(c.rods.base, c.rods.left) ? ', each 10 long,' : ' of 14, 13, 9 and 12'} lie on a board, hinged at the ends. Push the marked corner. How large can you make the area?`;
export function place(at: number): string {
  return at === 0 ? 'stands upright' : `leans ${html(lean(Math.abs(at)))} to the ${at > 0 ? 'right' : 'left'}`;
}

/** The setting nearest to the largest area. There is one, because the slider goes in halves. */
export const isLargest = (at: number, c: Choice) => { const off = sub(largest(c.rods)!.lean, lean(at)); return sign(sub(mul(off, off), frac(1, 16))) <= 0; };
/** The setting with more area of two. */
export const fuller = (a: number, b: number, c: Choice) => {
  const size = (at: number) => { const s = shape(at, c); return rootsNear([s.lowerSquared, s.upperSquared], 6); };
  return sign(sub(size(b), size(a))) > 0 ? b : a;
};

export function sceneSpoken(at: number, best: number, c: Choice): string {
  const area = areaOf(shape(at, c), spoken), top = areaOf(shape(best, c), spoken);
  const pos = at === 0 ? 'stands upright' : `leans ${spoken(lean(Math.abs(at)))} to the ${at > 0 ? 'right' : 'left'}`;
  return `Four rods (${c.name}). The left rod ${pos}. Area is ${area.exact ? '' : 'about '}${area.number}; largest area found so far is ${top.exact ? '' : 'about '}${top.number}.`;
}

/** How the push went. `best` is the setting with the most area so far, this one included. */
export function guess(at: number, best: number, c: Choice, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const area = areaOf(shape(at, c)), equalRods = c !== choices[0], rule = oldRule(sidesOf(c.rods))!;
  if (isLargest(at, c)) return {
    right: true,
    state: 'right',
    words: equalRods
      ? `✓ The area is exactly <b>${area.number}</b>, the most these rods can hold. They make a square. The old rule gives ${html(rule.area!)} too, but it gives that for every other shape as well.`
      : `✓ The area is about <b>${area.number}</b>, the most these rods can hold. The old rule says √${html(rule.product)}, also about ${rooted([rule.product]).number}. But it says so for every shape, and all the others hold less.`,
  };
  if (idle) {
    return { right: false, state: 'idle', words: `The area starts at ${about(area, 'exactly ')}. No rod can stretch or shrink—push the corner to see if the area can grow.` };
  }
  const now = !equalRods && at === 0 ? `The figure is now 12 high, as in the book, and the area is exactly <b>${area.number}</b>.` : `The area is ${about(area, 'exactly ')}.`;
  const end = at !== c.low && at !== c.high ? '' : equalRods ? ' The rods are almost folded flat.' : at === c.low ? ' The 9 and the 13 are almost in one line, so this is as far as they go.' : ' The 12 and the 9 are almost in one line. Any further and that corner caves in.';
  const so = best === at ? 'That is the most so far.' : `The most so far is ${about(areaOf(shape(best, c))).replace(/<\/?b>/g, '')}.`;
  // Every shape is worth a look, so none of them counts as wrong.
  if (isLargest(best, c)) return { right: false, state: 'idle', words: `${now}${end} The most these rods can hold is ${about(areaOf(shape(best, c)), 'exactly ').replace(/<\/?b>/g, '')}.` };
  return { right: false, state: 'idle', words: `${now}${end} ${at === c.start && best === at ? 'No rod can stretch or shrink. Can the area?' : `${so} Can it hold more?`}` };
}

const INK = '#33221a', BASE = '#5b4030', RIGHT = '#2f6e49', TOP = '#2458a0', LEFT = '#a13d14', FIRST = '#8a2f6b', SECOND = '#17697a', GRAIN = '#f2bf55';
type Point = readonly [number, number];
const line = (a: Point, b: Point, look: string) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${look}/>`;
const polygon = (points: readonly Point[], look: string) => `<polygon points="${points.map((p) => p.join(',')).join(' ')}" ${look}/>`;
const label = (x: number, y: number, words: string, fill = INK, anchor = 'middle', size = 15) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" font-weight="700" stroke="#fffaf0" stroke-width="4" paint-order="stroke">${words}</text>`;
const rod = (a: Point, b: Point, colour: string, wide: number) => line(a, b, `stroke="${colour}" stroke-width="${wide}" stroke-linecap="round"`);
/** A number beside the middle of a line, on its left going from a to b. */
const beside = (a: Point, b: Point, words: string, colour: string, off = 15) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], long = Math.hypot(dx, dy);
  return label((a[0] + b[0]) / 2 + (dy / long) * off, (a[1] + b[1]) / 2 - (dx / long) * off + 5, words, colour);
};
const hinge = (p: Point, r = 5) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#fff3d6" stroke="${INK}" stroke-width="2"/>`;

const round = (r: Rods, s: Shape): readonly Spot[] => { const p = corners(r, s); return [p.baseLeft, p.baseRight, p.topRight, p.topLeft]; };
/** The four rods with their lengths, on a drawing where `to` places a corner. */
function figure(r: Rods, p: readonly Point[], wide: number, numbers = true) {
  const colours = [BASE, RIGHT, TOP, LEFT], sides = sidesOf(r), at = (i: number) => p[i % 4]!;
  return colours.map((colour, i) => rod(at(i), at(i + 1), colour, wide)).join('')
    // Going round with the corners in this order, the outside of the figure is on the right of each rod.
    + (numbers ? colours.map((colour, i) => beside(at(i + 1), at(i), text(sides[i]!), colour)).join('') : '');
}

export const SIZE = { x: 0, y: 0, w: 400, h: 242 };
/** The line of the base. Everything is seen from above, on a board ruled in squares one unit wide. */
export const Y = 184;
const BAR = { x: 20, y: 214, h: 20, k: 2 };
export function scaleOf(c: Choice) {
  const all = Array.from({ length: c.high - c.low + 1 }, (_, i) => round(c.rods, shape(c.low + i, c))).flat();
  const xs = all.map(([x]) => x), low = Math.min(...xs), high = Math.max(...xs), tall = Math.max(...all.map(([, y]) => y));
  const k = Math.min(340 / (high - low), 154 / tall), left = 200 - ((low + high) / 2) * k;
  return { k, to: ([x, y]: Spot): Point => [left + x * k, Y - y * k] };
}
const scales = new Map(choices.map((c) => [c, scaleOf(c)]));

/** The setting that a dragged corner stands for: the left rod turns to point at it. */
export function leanAt(px: number, py: number, c: Choice): number {
  const [x, y] = scales.get(c)!.to([0, 0]), dx = px - x, dy = Math.max(0, y - py), far = Math.hypot(dx, dy) || 1;
  return Math.min(c.high, Math.max(c.low, Math.round((2 * toNumber(c.rods.left) * dx) / far)));
}

/** The lines of the board, one unit apart. */
export function board(c: Choice): string {
  const { k, to } = scales.get(c)!, [x0] = to([0, 0]), look = 'stroke="#dcbd8c" stroke-width="1"';
  let out = '';
  for (let x = x0 % k; x <= SIZE.w; x += k) out += line([x, 0], [x, Y + 22], look);
  for (let y = Y % k; y <= Y + 22; y += k) out += line([0, y], [SIZE.w, y], look);
  return out;
}

export function drawing(at: number, best: number, c: Choice) {
  const s = shape(at, c), { k, to } = scales.get(c)!, p = round(c.rods, s).map(to), area = areaOf(s, text), won = isLargest(at, c);
  let art = polygon(p, `fill="${GRAIN}" fill-opacity="${won ? 0.95 : 0.7}"`);
  if (at === 0) art += polygon([p[0]!, [p[0]![0] + 12, Y], [p[0]![0] + 12, Y - 12], [p[0]![0], Y - 12]], `fill="none" stroke="${INK}" stroke-width="1.5"`);
  art += figure(c.rods, p, 7) + p.slice(0, 3).map((q) => hinge(q)).join('');
  const wide = (setting: number) => { const t = shape(setting, c); return toNumber(rootsNear([t.lowerSquared, t.upperSquared])) * BAR.k; };
  const mark = BAR.x + wide(best);
  art += `<rect x="${BAR.x}" y="${BAR.y}" width="360" height="${BAR.h}" fill="#fff6e3" stroke="${INK}" stroke-width="1"/><rect x="${BAR.x}" y="${BAR.y}" width="${wide(at)}" height="${BAR.h}" fill="${GRAIN}"/>`
    + `<text x="${BAR.x + 6}" y="${BAR.y + 15}" font-size="14" font-weight="700" fill="${INK}">area ${area.exact ? '' : '≈ '}${area.number}</text>`
    + line([mark, BAR.y - 5], [mark, BAR.y + BAR.h + 3], `stroke="${LEFT}" stroke-width="3"`)
    + `<text x="${mark + 6}" y="${BAR.y + 15}" font-size="13" font-weight="700" fill="${LEFT}">${isLargest(best, c) ? 'the most' : 'most so far'}</text>`;
  return { art, handle: p[3]!, turn: Math.atan2(toNumber(s.lean), Math.sqrt(toNumber(s.heightSquared))) * (180 / Math.PI), corners: p, k };
}

export const STEPS = 5;
export const ROOM = { x: 0, y: 0, w: 320, h: 208 };
/** How far the left rod is pushed in the second and third pictures. */
const PUSH = 6;
const G = 180;

/** Why four sides are not enough, one picture for each step. */
export function method(c: Choice, step: number): { art: string; caption: string } {
  const equalRods = c !== choices[0], rule = oldRule(sidesOf(c.rods))!, up = pushed(c.rods, 0)!, over = pushed(c.rods, PUSH)!;
  const oldArea = rule.area ? html(rule.area) : `√${html(rule.product)}`;
  if (step === 0) {
    const colours = [BASE, RIGHT, TOP, LEFT], half = text(rule.half);
    const art = label(160, 24, `half of ${sidesOf(c.rods).map((x) => text(x)).join(' + ')} is ${half}`, INK, 'middle', 14)
      + sidesOf(c.rods).map((x, i) => label(160, 54 + i * 25, `${half} − ${text(x)} = ${text(rule.left[i]!)}`, colours[i])).join('')
      + line([60, 142], [260, 142], `stroke="${INK}" stroke-width="1.5"`)
      + label(160, 166, `${rule.left.map((x) => text(x)).join(' × ')} = ${text(rule.product)}`) + label(160, 193, `√${text(rule.product)} ${rule.area ? '=' : '≈'} ${rooted([rule.product], text).number}`);
    return { art, caption: `The old rule: divide the sum of the sides by 2, subtract each side from that half, multiply what is left, and take the square root. Here it gives ${oldArea}${rule.area ? '' : `, about ${rooted([rule.product]).number}`}. Only the four sides go in. So it gives the same answer for every shape, and that can’t be right.` };
  }
  if (step === 1) {
    const k = equalRods ? 14 : 12.5, x0 = 160 - (toNumber(c.rods.base) * k) / 2, to = ([x, y]: Spot): Point => [x0 + x * k, G - y * k], p = round(c.rods, up).map(to), foot: Point = [p[2]![0], G];
    const art = equalRods
      ? polygon(p, `fill="${GRAIN}"`) + figure(c.rods, p, 5) + label((p[0]![0] + p[1]![0]) / 2, G - 64, '100')
      : polygon([p[0]!, foot, p[2]!, p[3]!], `fill="${GRAIN}"`) + polygon([foot, p[1]!, p[2]!], 'fill="#d9e2b4"') + line(foot, p[2]!, `stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"`)
        + figure(c.rods, p, 5) + label((p[0]![0] + foot[0]) / 2, G - 70, '108') + label(foot[0] + 20, G - 26, '30');
    return { art, caption: equalRods
      ? `Stand the left rod upright, and equal rods make a square. Its area is ${sum('10 × 10 = <b>100</b>')}. For this one shape the old rule is right.`
      : `The book gives a height too: 12, so the left rod stands upright. An upright line then cuts the figure into a rectangle, ${sum('9 × 12 = 108')}, and a right triangle, ${sum('half of 5 × 12 = 30')}. Together they make <b>138</b>. The old rule says about ${rooted([rule.product]).number}, so it is too large here.` };
  }
  if (step === 2) {
    const k = equalRods ? 8 : 7.6, one = (s: Shape, x0: number, middle: number) => {
      const p = round(c.rods, s).map(([x, y]): Point => [x0 + x * k, 116 - y * k]), first = rooted([s.diagonalSquared], text), second = otherDiagonal(s, text), area = areaOf(s, text);
      const say = (r: { exact: boolean; number: string }) => `${r.exact ? '' : '≈ '}${r.number}`;
      return polygon(p, `fill="${GRAIN}" fill-opacity=".7"`) + line(p[3]!, p[1]!, `stroke="${FIRST}" stroke-width="3"`) + line(p[0]!, p[2]!, `stroke="${SECOND}" stroke-width="3" stroke-dasharray="7 4"`) + figure(c.rods, p, 5, false)
        + label(middle, 146, say(first), FIRST) + label(middle, 170, say(second), SECOND) + label(middle, 194, `area ${say(area)}`);
    };
    const [a, b, d, e, f, g] = [rooted([up.diagonalSquared]), rooted([over.diagonalSquared]), otherDiagonal(up), otherDiagonal(over), areaOf(up), areaOf(over)].map((r) => `${r.exact ? '' : 'about '}${r.number}`);
    return { art: one(up, 18, 78) + one(over, 172, 238), caption: `Push the upright rod over by ${PUSH}. Two opposite corners come closer, so the solid diagonal shrinks from ${a} to ${b}. The other two move apart, so the dashed one grows from ${d} to ${e}. The sides are the same, but the area has gone from ${f} to ${g}. This is the book’s own reason.` };
  }
  const k = 11, x0 = 88, to = ([x, y]: Spot): Point => [x0 + x * k, G - y * k];
  const [A, B, C, D] = round(choices[0]!.rods, pushed(choices[0]!.rods, 0)!).map(to) as [Point, Point, Point, Point];
  if (step === 3) {
    const three = oldRule([14, 13, 15])!, arc = (middle: Point, radius: number, from: number, till: number, colour: string) => {
      const at = (deg: number): Point => [middle[0] + radius * k * Math.cos((deg * Math.PI) / 180), middle[1] - radius * k * Math.sin((deg * Math.PI) / 180)];
      return Array.from({ length: 12 }, (_, i) => line(at(from + ((till - from) * i) / 12), at(from + ((till - from) * (i + 0.6)) / 12), `stroke="${colour}" stroke-width="2"`)).join('');
    };
    const art = polygon([A, B, C], `fill="${GRAIN}" fill-opacity=".7"`) + arc(A, 15, 30, 78, SECOND) + arc(B, 13, 78, 142, RIGHT)
      + rod(A, B, BASE, 5) + rod(B, C, RIGHT, 5) + rod(A, C, SECOND, 5) + [A, B, C].map((q) => hinge(q, 4)).join('')
      + beside(B, A, '14', BASE) + beside(C, B, '13', RIGHT) + beside(A, C, '15', SECOND) + label((A[0] + B[0]) / 2 + 8, G - 40, '84');
    return { art, caption: `${equalRods ? 'Now the book’s triangle: only three rods' : 'Now take only three rods'}, 14, 13 and 15. Turn the 15 and the 13 about the ends of the 14, and their tips meet in just one place above it. Nothing can be pushed, so three sides do fix the area. The old rule takes nothing from the fourth ${html(three.half)}: ${sum(`7 × 8 × 6 × 21 = ${html(three.product)}`)}, and its root is <b>${html(three.area!)}</b>, exactly.` };
  }
  const art = polygon([A, B, C], `fill="${GRAIN}" fill-opacity=".7"`) + polygon([A, C, D], 'fill="#cfe0ea"') + line(A, C, `stroke="${SECOND}" stroke-width="5"`)
    + figure(choices[0]!.rods, [A, B, C, D], 5) + [A, B, C, D].map((q) => hinge(q, 4)).join('')
    + beside(A, C, '15', SECOND, -14) + label((A[0] + B[0]) / 2 + 26, G - 34, '84') + label(D[0] + 28, D[1] + 34, '54');
  return { art, caption: `Fix a fifth rod, 15 long, across ${equalRods ? 'the book’s four rods' : 'the four rods'}, from corner to corner. Now they are two triangles, 14, 13, 15 and 9, 12, 15, and each one is locked. The area is ${sum('84 + 54 = <b>138</b>')}. So four sides need one line more. That is why Bhāskara asks for a diagonal or an upright.` };
}

/** The other diagonal, exact when it can be, otherwise to the nearest tenth. */
export function otherDiagonal(s: Shape, write: (x: Num) => string = html): { exact: boolean; number: string } {
  if (s.other.squared) return rooted([s.other.squared], write);
  // The root of a sum of a fraction and a root. Six places in the inner root are far more than a tenth needs.
  return { exact: false, number: rooted([add(s.other.plain, mul(2, rootsNear([s.other.under], 6)))]).number };
}
