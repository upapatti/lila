/** Digging a pit, entries 217 to 223: a pit with sloping sides beside the straight box with its average sides, then the pit taken apart. */
import { type Num, add, div, equal, mul, sub, toNumber } from '../maths/fraction.ts';
import { type Oblong, averageBox, frustum, pieces } from '../maths/digging.ts';
import { html as stacked, text } from './show.ts';

type Point = readonly [number, number];
/** Along the length, along the breadth (away from us), and down from the ground. */
type Place = readonly [number, number, number];

/** Bhaskara's well (222). The slider makes the bottom 0 to 4 quarters of the mouth, and his is 2. */
export const MOUTH = { length: 12, breadth: 10 } as const, DEPTH = 7;
export const BOTTOM = { min: 0, max: 4, start: 2 } as const;
export const bottomAt = (at: number): Oblong => ({ length: div(mul(MOUTH.length, at), 4), breadth: div(mul(MOUTH.breadth, at), 4) });
export const solve = (at: number) => {
  const pit = frustum(MOUTH, bottomAt(at), DEPTH), box = averageBox(MOUTH, bottomAt(at), DEPTH);
  return { pit, box, short: sub(pit.content, box.content) };
};

/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const html = (x: Num) => sum(stacked(x));
const by = (o: Oblong, show = html) => `${show(o.length)} by ${show(o.breadth)}`;

export const goal = 'The straight box has the average sides of the pit. Change the pit’s bottom, then choose: which holds more earth?';
export const answers = ['The pit', 'The box', 'Both the same'] as const;
/** Which answer is true for this bottom. The pit always holds more, unless its sides are straight. */
export const truth = (at: number) => (equal(solve(at).short, 0) ? 2 : 0);
export const bottomWords = (at: number, show = text) => (at ? by(bottomAt(at), show) : 'a point');

/** The numbers unlock for good only when a pit that does slope has been guessed rightly. */
export const unlocks = (at: number, answer: number | null) => answer === 0 && truth(at) === 0;

/** How the guess went. `known` once the numbers are unlocked, so that moving the slider is no longer a guess. */
export function guess(at: number, answer: number | null, known = false): { right: boolean; words: string } {
  const { pit, box, short } = solve(at), straight = truth(at) === 2, low = bottomAt(at);
  if (answer === null) {
    const sides = straight ? 'The bottom is as large as the mouth, so its average sides are 12 and 10.' : at
      ? `Halfway between ${MOUTH.length} and ${html(low.length)} is ${html(box.length)}. Halfway between ${MOUTH.breadth} and ${html(low.breadth)} is ${html(box.breadth)}.`
      : `A point has no length or breadth, so the averages are half of ${MOUTH.length} and half of ${MOUTH.breadth}.`;
    return { right: false, words: `${sides} The box has those sides, and it is as deep as the pit. Choose one.` };
  }
  if (answer !== truth(at)) return { right: false, words: straight ? 'No. Here the pit has straight sides too, so look at the two again.' : answer === 1 ? 'No. The box is wider at the bottom, but the pit is wider at the top. Choose again.' : 'It looks fair, but it isn’t. The pit is wider than the box at the top and narrower at the bottom, but the two don’t cancel. Choose again.' };
  if (straight) return { right: true, words: `The sides are straight here, so the averages change nothing. Both hold <b>${html(pit.content)}</b> cubits.${known ? '' : ' Now make the bottom smaller and guess again.'}` };
  const much = equal(mul(short, 4), pit.content) ? ', a quarter of the pit' : '';
  return { right: true, words: `${known ? 'The pit' : 'Yes, the pit. It'} holds <b>${html(pit.content)}</b> cubits, and the box only <b>${html(box.content)}</b>. The box is ${html(short)} short${much}. All of that goes missing at the four corners.` };
}

// Drawing solids

const INK = '#262a17', EARTH = '#d9a565', BLOCK = '#e9c75a', WEDGE = '#b4cf86', CORNER = '#dd8d5f', PALE = '#fffaf0';
/** How far a step away from us goes to the right and up, against a step along the length. */
const ACROSS = 0.3, UP = 0.4;
interface View { x: number; y: number; unit: number }
const put = ([a, b, c]: Place, v: View): Point => [v.x + (a + b * ACROSS) * v.unit, v.y + (c - b * UP) * v.unit];

const line = (a: Point, b: Point, look: string) => `<line x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${b[0].toFixed(2)}" y2="${b[1].toFixed(2)}" ${look}/>`;
const shape = (points: readonly Point[], look: string) => `<polygon points="${points.map((p) => p.map((x) => x.toFixed(2)).join(',')).join(' ')}" ${look}/>`;
const label = (x: number, y: number, words: string, anchor = 'middle', size = 16, halo = PALE) =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${INK}" stroke="${halo}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;

/** A level oblong at one depth: from a to b along the length, and from c to d away from us. */
type Level = readonly [number, number, number, number];
const corner = ([a, b, c, d]: Level, z: number): Place[] => [[a, c, z], [b, c, z], [b, d, z], [a, d, z]];
/** The faces of a solid with a level top and a level bottom. The bottom may be a line or a point. */
function faces(top: Level, bottom: Level, depth: number, from = 0): Place[][] {
  const t = corner(top, from), b = corner(bottom, from + depth);
  return [t, b, ...[0, 1, 2, 3].map((i) => [t[i]!, t[(i + 1) % 4]!, b[(i + 1) % 4]!, b[i]!])];
}
/** The faces of a solid that runs from a flat base to a point. */
const spike = (base: readonly Place[], tip: Place): Place[][] => [[...base], ...base.map((p, i) => [p, base[(i + 1) % base.length]!, tip])];

const shade = (colour: string, k: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(colour.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
/** Draws the faces that look towards us, lightest on top and darkest on the right. */
function solid(all: readonly Place[][], v: View, colour: string): string {
  const points = all.flat(), middle = [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k]!, 0) / points.length) as unknown as Place;
  return all.map((f) => {
    let n: [number, number, number] = [0, 0, 0];
    f.forEach((p, i) => { const q = f[(i + 1) % f.length]!; n = [n[0] + (p[1] - q[1]) * (p[2] + q[2]), n[1] + (p[2] - q[2]) * (p[0] + q[0]), n[2] + (p[0] - q[0]) * (p[1] + q[1])]; });
    const size = Math.hypot(...n);
    if (size < 1e-9) return '';
    const out = (f[0]![0] - middle[0]) * n[0] + (f[0]![1] - middle[1]) * n[1] + (f[0]![2] - middle[2]) * n[2];
    const [nx, ny, nz] = n.map((x) => (x / size) * (out < 0 ? -1 : 1)) as [number, number, number];
    if (nx * ACROSS - ny - nz * UP < 1e-6) return '';
    return shape(f.map((p) => put(p, v)), `fill="${shade(colour, 0.7 * nx * nx + 0.87 * ny * ny + nz * nz)}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"`);
  }).join('');
}
/** The edges of a straight block, dashed. The three behind it are drawn first, with `back`. */
function ghost([a, b, c]: Place, v: View, back: boolean): string {
  const edges: [Place, Place][] = back ? [[[0, b, c], [0, 0, c]], [[0, b, c], [a, b, c]], [[0, b, c], [0, b, 0]]]
    : [[[0, 0, 0], [a, 0, 0]], [[a, 0, 0], [a, b, 0]], [[a, b, 0], [0, b, 0]], [[0, b, 0], [0, 0, 0]], [[0, 0, c], [a, 0, c]], [[a, 0, c], [a, b, c]], [[0, 0, 0], [0, 0, c]], [[a, 0, 0], [a, 0, c]], [[a, b, 0], [a, b, c]]];
  return edges.map(([p, q]) => line(put(p, v), put(q, v), `stroke="#6c6a4c" stroke-width="1.2" stroke-dasharray="4 3"`)).join('');
}

/** The mouth and the bottom as places in the drawing. The bottom is in the middle. */
const levels = (mouth: Oblong, bottom: Oblong) => {
  const L = toNumber(mouth.length), B = toNumber(mouth.breadth), l = toNumber(bottom.length), b = toNumber(bottom.breadth), x = (L - l) / 2, y = (B - b) / 2;
  return { x, y, top: [0, L, 0, B] as Level, low: [x, x + l, y, y + b] as Level };
};

export const SIZE = { x: 0, y: 0, w: 400, h: 208 };
/** How far down the ground begins. */
export const GROUND = 80;
const UNIT = 10.4;

/** The pit on the left, the box on the right, with the ground cut away in front of them. What they hold shows only when it is known. */
export function drawing(at: number, known: boolean): string {
  const { pit, box } = solve(at), bottom = bottomAt(at);
  const one = (mouth: Oblong, low: Oblong, x: number, name: string, holds: string) => {
    const v = { x, y: GROUND, unit: UNIT }, l = levels(mouth, low);
    return { v, l, art: solid(faces(l.top, l.low, DEPTH), v, EARTH) + label(put([l.top[1] / 2, 0, 0], v)[0], SIZE.h - 10, `${name}: ${holds}`, 'middle', 18) };
  };
  const p = one(MOUTH, bottom, 8, 'pit', known ? text(pit.content) : '?'), b = one(box, box, 226, 'box', known ? text(box.content) : '?');
  const [left, right, near] = p.l.low, mouth = put([MOUTH.length / 2, MOUTH.breadth, 0], p.v), under = put([(left + right) / 2, near, DEPTH], p.v);
  const [, L, , B] = b.l.top, side = put([L, B / 2, 0], b.v);
  return p.art + b.art
    + label(mouth[0], mouth[1] - 8, `mouth ${by(MOUTH, text)}`) + label(under[0], under[1] + 18, `bottom${at ? ' ' : ': '}${bottomWords(at)}`)
    + label(put([L / 2, 0, 0], b.v)[0], GROUND - 6, text(box.length)) + label(side[0] + 8, side[1] + 4, text(box.breadth), 'start')
    // Once for both, because the pit's bottom lies farther back and so looks less deep.
    + label(196, GROUND + 32, 'both', 'middle', 15) + label(196, GROUND + 49, `${DEPTH} deep`, 'middle', 15);
}

// Taking Bhaskara's pit apart

export const STEPS = 5;
export const ROOM = { x: 0, y: 0, w: 400, h: 250 };
const LOW = bottomAt(BOTTOM.start), PARTS = pieces(MOUTH, LOW, DEPTH), WHOLE = solve(BOTTOM.start);
const flat = (o: Oblong): [number, number] => [toNumber(o.length), toNumber(o.breadth)];

/** The nine pieces, with the move that pulls each away from the block. Farther pieces come first. */
export function apart(v: View, pull: Point) {
  const { top: [, L, , B], low: [a, b, c, d] } = levels(MOUTH, LOW), xs = [0, a, b, L], ys = [0, c, d, B];
  return [1, 0, -1].flatMap((away) => [-1, 0, 1].map((along) => {
    const x0 = xs[along + 1]!, x1 = xs[along + 2]!, y0 = ys[away + 1]!, y1 = ys[away + 2]!;
    // At the bottom every piece but the block shrinks to the edge or corner of the block that it touches.
    const low: Level = [along < 0 ? x1 : x0, along > 0 ? x0 : x1, away < 0 ? y1 : y0, away > 0 ? y0 : y1];
    const kind = along && away ? 'corner' : along || away ? 'wedge' : 'block';
    return { kind, shift: [along * pull[0] + away * 10, -away * pull[1]] as Point, art: solid(faces([x0, x1, y0, y1], low, DEPTH), v, { corner: CORNER, wedge: WEDGE, block: BLOCK }[kind]) };
  }));
}

/** A piece inside the straight block on its top, with the three measures written beside it. */
function inBlock(top: Oblong, low: Level, v: View, colour: string, name: string): string {
  const [a, b] = flat(top), size: Place = [a, b, DEPTH];
  return ghost(size, v, true) + solid(faces([0, a, 0, b], low, DEPTH), v, colour) + ghost(size, v, false)
    + label(put([a / 2, b, 0], v)[0], put([0, b, 0], v)[1] - 7, text(top.length)) + label(put([a, b / 2, 0], v)[0] + 9, put([a, b / 2, 0], v)[1] + 3, text(top.breadth), 'start')
    + label(v.x - 7, v.y + (DEPTH * v.unit) / 2 + 5, String(DEPTH), 'end') + label(put([a / 2, 0, 0], v)[0], v.y + DEPTH * v.unit + 24, name, 'middle', 17);
}

export function method(step: number): { art: string; caption: string } {
  const { middle, longWedge: long, shortWedge: short, corner: one, post } = PARTS, { pit, box } = WHOLE;
  const wedges = add(mul(long.each, long.count), mul(short.each, short.count)), corners = mul(one.each, one.count), [cx, cy] = flat(one.top), [px, py] = flat(post.top);
  if (step === 0) {
    const v = { x: 88, y: 98, unit: 13 };
    const labels = label(put([6, 5, 0], v)[0], put([6, 5, 0], v)[1] + 5, by(LOW, text), 'middle', 15, BLOCK);
    return {
      art: apart(v, [42, 42]).map((p) => `<g class="part" style="transform:translate(${p.shift[0]}px,${p.shift[1]}px)">${p.art}</g>`).join('') + labels,
      caption: `Cut the earth from Bhāskara’s pit, ${by(MOUTH)} at the mouth and ${by(LOW)} at the bottom, straight down along the edges of the bottom. You get a middle block, four wedges and four corners. The block has straight sides, so it holds ${sum(`${html(LOW.length)} × ${html(LOW.breadth)} × ${DEPTH} = <b>${html(middle.each)}</b>`)}. A wedge is half of a straight block with the same top. Here that block is ${html(long.block)} for all four, so each wedge holds ${html(long.each)}, and the four hold <b>${html(wedges)}</b>.`,
    };
  }
  if (step === 1) {
    // The corner at the back left of the pit. Its block has the shared point at the near right, so all three pieces are seen to run to it.
    const v = { x: 66, y: 74, unit: 17 }, w = { x: 190, y: 90, unit: 14 }, tip: Place = [cx, 0, DEPTH];
    const [top, , , , back, left] = faces([0, cx, 0, cy], [0, cx, 0, cy], DEPTH);
    const three = [[left!, '#e7a57c', 0], [back!, '#f0b895', 68], [top!, CORNER, 136]] as const;
    return {
      art: inBlock(one.top, [cx, cx, 0, 0], v, CORNER, text(one.each))
        + three.map(([base, colour, x]) => solid(spike(base, tip), { ...w, x: w.x + x }, colour)).join('')
        + label(290, w.y + DEPTH * w.unit + 34, `all three: ${text(one.block)}`, 'middle', 17),
      caption: `A corner comes to a point. Three pointed pieces fill its block: one has the left side for its base, one the back and one the top. Their points meet in one corner. In a cube the three are alike. Any other block is a stretched cube, and stretching treats all three the same. So a corner is a third of ${html(one.block)}, which is ${html(one.each)}, and the four hold <b>${html(corners)}</b>.`,
    };
  }
  if (step === 2) return {
    art: inBlock(one.top, [cx, cx, 0, 0], { x: 78, y: 74, unit: 17 }, CORNER, `pit: ${text(one.each)}`) + inBlock(post.top, [0, px, 0, py], { x: 278, y: 74, unit: 17 }, EARTH, `box: ${text(post.content)}`),
    caption: `The pit holds ${sum(`${html(middle.each)} + ${html(wedges)} + ${html(corners)} = <b>${html(pit.content)}</b>`)}. The box counts the block and the wedges rightly. But for each corner it has a post half as long and half as broad. That is a quarter of the corner’s block, not a third: ${html(post.content)} in place of ${html(one.each)}. Four times that gap is the missing ${html(WHOLE.short)}.`,
  };
  if (step === 3) {
    const v = { x: 12, y: 82, unit: 15 }, { top, low } = levels(MOUTH, LOW), half = top.map((x, i) => (x + low[i]!) / 2) as unknown as Level;
    const plate = (l: Level, z: number, fill: string) => shape(corner(l, z).map((p) => put(p, v)), `fill="${fill}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`);
    const edges = corner(top, 0).map((p, i) => line(put(p, v), put(corner(low, DEPTH)[i]!, v), 'stroke="#6c6a4c" stroke-width="1.2" stroke-dasharray="4 3"')).join('');
    const note = (z: number, words: string) => label(254, v.y + (z - 1.6) * v.unit + 5, words, 'start');
    return {
      art: edges + plate(low, DEPTH, CORNER) + plate(half, DEPTH / 2, WEDGE) + plate(top, 0, '#f3dc93') + note(0, `mouth ${text(pit.areas.mouth)}`) + note(DEPTH / 2, `4 × ${text(box.area)} = ${text(pit.areas.sums)}`) + note(DEPTH, `bottom ${text(pit.areas.bottom)}`),
      caption: `Bhāskara’s rule needs no cutting. He adds the area of the mouth, ${html(pit.areas.mouth)}, the area of the bottom, ${html(pit.areas.bottom)}, and the two sums of the sides multiplied together, ${sum(`${html(pit.sums.length)} × ${html(pit.sums.breadth)} = ${html(pit.areas.sums)}`)}. That last one is four times the area halfway down. The total is ${html(pit.total)}. Divided by 6 it is ${html(pit.meanArea)}, and ${sum(`${html(pit.meanArea)} × ${DEPTH} = <b>${html(pit.content)}</b>`)}.`,
    };
  }
  // Each kind of piece in a block of the same size, with its area halfway down in white.
  const kinds: [Level, string, string, string][] = [[[0, 4, 0, 4], BLOCK, '1 + 4 + 1 = 6', 'all of it'], [[0, 4, 4, 4], WEDGE, '1 + 2 + 0 = 3', 'half'], [[0, 0, 4, 4], CORNER, '1 + 1 + 0 = 2', 'a third']];
  return {
    art: kinds.map(([low, colour, count, share], i) => {
      const v = { x: 24 + i * 131, y: 40, unit: 15 }, size: Place = [4, 4, DEPTH], half = low.map((x, k) => (x + [0, 4, 0, 4][k]!) / 2) as unknown as Level;
      return ghost(size, v, true) + solid(faces([0, 4, 0, 4], low, DEPTH), v, colour) + shape(corner(half, DEPTH / 2).map((p) => put(p, v)), `fill="${PALE}" fill-opacity="0.85" stroke="${INK}" stroke-width="1.4"`) + ghost(size, v, false)
        + label(v.x + 42, 190, count, 'middle', 15) + label(v.x + 42, 214, share, 'middle', 16);
    }).join(''),
    caption: `Why six? Try the rule on each kind of piece, counting its top as 1. The white slice, halfway down, counts four times. In the block it is 1. In a wedge it is a half, so it gives 2. In a corner it is a quarter, so it gives 1. That makes 6, 3 and 2 sixths: all of the block, half for a wedge and a third for a corner. The rule is right for every piece, so it is right for the pit.`,
  };
}
