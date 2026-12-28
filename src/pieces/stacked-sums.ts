/** Sums of sums, entries 115 and 116: two staircases to push together, and piles of staircases to fill a block. */
import { type Brick, block, layer, meeting, rule, sixPiles, staircase, turned } from '../maths/stacked-sums.ts';
import { html } from './show.ts';

/** Entry 116 sums the numbers up to 9. The shorter ones are ours. */
export const FIRST = 9;
export const sizes = [5, 6, 9] as const;
/** Columns between the two staircases. Below 0 they overlap. */
export const FAR = 6, OVER = -3, START = 5;
/** Six piles fill the block. */
export const MOST = 6;

const INK = '#2d2216', DEEP = '#8c3320', MARK = '#b5382a';
/** One colour for each of the six piles. */
export const COLOURS = ['#dc8630', '#f3c25c', '#3f8270', '#8fc3a4', '#b5382a', '#ec9d84'] as const;
const halo = 'font-weight="700" stroke="#fbf0d3" stroke-width="4" paint-order="stroke"';
const box = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${look}/>`;
const line = (x1: number, y1: number, x2: number, y2: number, look: string) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${look}/>`;
const label = (x: number, y: number, words: string | number, fill = INK, size = 14) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}" ${halo}>${words}</text>`;
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const several = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

// ---- Two staircases ----

export const SIZE = { x: 0, y: 0, w: 400, h: 278 };
/** The side of a square, and where the first staircase starts. */
function plan(n: number) {
  const u = Math.min(25, 360 / (n + FAR - OVER)), left = (400 - (n + FAR - OVER) * u) / 2 + FAR * u, floor = 139 + ((n + 1) * u) / 2 - 2;
  return { u, left, floor };
}
export const goal = 'Push the turned staircase to the right. Stop when the two make a rectangle with no gap.';

export function drawing(n: number, gap: number) {
  const { u, left, floor } = plan(n), m = meeting(n, gap), top = floor - (n + 1) * u;
  const at = ([x, y]: readonly [number, number], look: string) => box(left + x * u, floor - (y + 1) * u, u, u, look);
  const first = staircase(n), second = turned(n, gap), under = new Set(first.map(String));
  let art = line(0, floor, 400, floor, `stroke="#b98f52" stroke-width="2"`);
  // The empty places between the two, in the rows where both have squares.
  if (m.apart) for (const y of upTo(n + 1)) for (const x of upTo(gap)) if (y > 0 && y < n) art += at([y - 1 - x, y], `fill="${MARK}" fill-opacity=".16" data-gap`);
  art += first.map((s) => at(s, `fill="${COLOURS[0]}" stroke="#7a3f12"`)).join('') + second.map((s) => at(s, `fill="${under.has(String(s)) ? MARK : COLOURS[1]}" stroke="#8a5a1e"`)).join('');
  if (m.fits) art += box(left, top, n * u, (n + 1) * u, `fill="none" stroke="${INK}" stroke-width="3"`);
  // Every column says how many squares it has.
  for (const x of upTo(n)) art += label(left + (x + 0.5) * u, floor + 17, x + 1) + label(left + (x + 0.5 - gap) * u, top - 7, n - x, DEEP);
  // The handle sits well inside the turned staircase, so that it never hides the gap.
  return { art, handle: [left + (1.5 - gap) * u, top + 2 * u] as const };
}
/** The gap that a dragged handle stands for. */
export function gapAt(n: number, x: number): number {
  const { u, left } = plan(n);
  return Math.min(FAR, Math.max(OVER, Math.round((left + 1.5 * u - x) / u)));
}

export function guess(n: number, gap: number, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const m = meeting(n, gap), r = rule(n)!;
  if (idle && !m.fits) return { right: false, state: 'idle', words: `The two staircases are ${said(gap)}. Together they can make one rectangle.` };
  if (m.apart) return { right: false, state: 'wrong', words: `Not yet. An empty gap ${several(gap, 'column')} wide runs between the staircases.` };
  if (m.over) return { right: false, state: 'wrong', words: `Too far. The staircases overlap by ${several(-gap, 'column')}, so the red squares are covered twice.` };
  return { right: true, state: 'right', words: `✓ Solved! A rectangle, ${n} wide and ${r.next} high: ${sum(`${n} × ${r.next} = ${BigInt(n) * r.next}`)} squares. Every column is full, because ${n} stands over 1, ${n - 1} over 2, and so on: always ${r.next}. One staircase is half of it, so 1 to ${n} add up to <b>${r.sum}</b>.` };
}
export const said = (gap: number) => (gap > 0 ? `${several(gap, 'column')} apart` : gap < 0 ? 'overlapping' : 'just touching');
export const spokenStairs = (n: number, gap: number) => `Two staircases for 1 to ${n}, currently ${said(gap)}.`;

/** Bhaskara's steps for the first sum. */
export function sumSteps(n: number): string[] {
  const r = rule(n)!;
  return [
    `Halve the last number: ${sum(`${n} ÷ 2 = <b>${html(r.half)}</b>`)}. One staircase is half of the rectangle, so it is worth half of the width.`,
    `Add 1 to the last number: ${sum(`${n} + 1 = <b>${r.next}</b>`)}. That is the height of the rectangle, because each column of one staircase meets a column of the other, and together they have ${r.next} squares.`,
    `Multiply the two: ${sum(`${html(r.half)} × ${r.next} = <b>${r.sum}</b>`)}, the sum of 1 to ${n}.`,
  ];
}

// ---- Six piles ----

const shade = (hex: string, by: number) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * by)).join(',')})`;
type Point = readonly [number, number];
/** The block is seen from above one corner. x runs down to the left end of the front, y down to the right. */
function view(n: number, u: number, [ox, oy]: Point) {
  const c = Math.cos(Math.PI / 6) * u;
  // Bricks are counted from the nearest corner, so turn them round to draw the far ones first.
  const flat = (x: number, y: number, z: number): Point => [ox + (x - y) * c, oy + ((x + y) * u) / 2 - z * u];
  const poly = (points: readonly Point[], look: string) => `<polygon points="${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}" ${look}/>`;
  const solid = (bricks: readonly (readonly [Brick, string])[], deep: number) => {
    const here = new Map(bricks.map(([[x, y, z], fill]) => [`${n - 1 - x},${deep - 1 - y},${z}`, { x: n - 1 - x, y: deep - 1 - y, z, fill }] as const));
    const line = `stroke="#3a2412" stroke-width=".6" stroke-linejoin="round"`;
    let art = '';
    for (const { x, y, z, fill } of [...here.values()].sort((a, b) => a.x + a.y + a.z - b.x - b.y - b.z)) {
      const face = (points: [number, number, number][], by: number) => { art += poly(points.map((p) => flat(x + p[0], y + p[1], z + p[2])), `fill="${shade(fill, by)}" ${line}`); };
      if (!here.has(`${x},${y},${z + 1}`)) face([[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1);
      if (!here.has(`${x + 1},${y},${z}`)) face([[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], 0.74);
      if (!here.has(`${x},${y + 1},${z}`)) face([[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], 0.88);
    }
    return art;
  };
  return { flat, poly, solid };
}

export const SCENE = { x: 0, y: 0, w: 400, h: 282 };
export const blockGoal = 'This pile is made of all the staircases. Add piles like it until the block is full.';

/** One of the six piles alone, turned as it lies in the block and set down on the floor. */
const lone = (n: number, which: number, u: number, at: Point) => {
  const { bricks } = sixPiles(n)[which]!, low = [0, 1, 2].map((i) => Math.min(...bricks.map((b) => b[i]!)));
  // Most piles reach further to one side, so each is moved until its middle is at the place given.
  const across = bricks.map(([x, y]) => y - low[1]! - (x - low[0]!)), aside = (-(Math.min(...across) + Math.max(...across)) / 2) * Math.cos(Math.PI / 6) * u;
  return view(n, u, [at[0] + aside, at[1]]).solid(bricks.map(([x, y, z]) => [[x - low[0]!, y - low[1]!, z - low[2]!], COLOURS[which]!] as const), n);
};
/** The pile just added, by itself on the left, and the block with the first `count` piles in it. */
export function blockDrawing(n: number, count: number): string {
  const c = Math.cos(Math.PI / 6), u = Math.min(17, 220 / (n + 0.5 + n + 2)), b = block(n), floor = 254;
  const gap = (400 - 24 - (4 * n + 1) * c * u) / 3, alone: Point = [gap + n * c * u, floor - n * u], origin: Point = [2 * gap + (2 * n + n + 1) * c * u, floor - (n + 0.5) * u];
  const v = view(n, u, origin), p = v.flat, full = count === MOST;
  const wall = 'stroke="#a98a55" stroke-width="1.2" stroke-dasharray="4 3"';
  let art = lone(n, count - 1, u, alone) + label(alone[0], floor + 20, `pile ${count}`);
  art += v.poly([p(0, 0, 0), p(b.x, 0, 0), p(b.x, b.y, 0), p(0, b.y, 0)], `fill="#ead7a8" ${wall}`) + v.poly([p(0, 0, 0), p(b.x, 0, 0), p(b.x, 0, b.z), p(0, 0, b.z)], `fill="#f6e9c6" ${wall}`) + v.poly([p(0, 0, 0), p(0, b.y, 0), p(0, b.y, b.z), p(0, 0, b.z)], `fill="#f1e1b8" ${wall}`);
  art += v.solid(sixPiles(n).slice(0, count).flatMap((s, i) => s.bricks.map((q) => [q, COLOURS[i]!] as const)), b.y);
  // The near edges of the block, until the bricks show them.
  if (!full) for (const [from, to] of [[p(b.x, 0, b.z), p(b.x, b.y, b.z)], [p(0, b.y, b.z), p(b.x, b.y, b.z)], [p(b.x, b.y, 0), p(b.x, b.y, b.z)]] as const) art += line(from[0], from[1], to[0], to[1], `stroke="${DEEP}" stroke-width="1.4" stroke-dasharray="4 3"`);
  const low = p(b.x, b.y / 2, 0), side = p(b.x / 2, b.y, 0), tall = p(b.x, 0, b.z / 2);
  art += label(side[0] - 11, side[1] + 17, b.x) + label(low[0] + 13, low[1] + 17, b.y) + label(tall[0] + 14, tall[1] + 5, b.z);
  return art;
}

export function blockGuess(n: number, count: number, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const b = block(n), r = rule(n)!;
  if (count === MOST) return { right: true, state: 'right', words: `✓ Solved! Full. The block has ${sum(`${b.x} × ${b.y} × ${b.z} = ${b.bricks}`)} places, and six equal piles fill them all, with no brick over. So one pile is a sixth: <b>${r.summed}</b> bricks. That is the sum of the sums.` };
  return { right: false, state: idle ? 'idle' : 'wrong', words: `${idle ? `The block has ${piles(count)} of ${MOST} so far.` : 'Not full yet.'} ${[
    'The first pile stands on the floor.',
    'The second stands on the floor too. It is the mirror image of the first, with just as many bricks. Their bottom layers make a rectangle.',
    'The third lies on its side. It is a mirror image too.',
    'The fourth lies on its side, facing the third. It is the first pile again, turned.',
    'The fifth hangs upside down from the top. It is the first pile again, turned.',
  ][count - 1]}` };
}
export const spokenBlock = (n: number, count: number) => `${piles(count)} of ${MOST} placed in the ${n} by ${n + 1} by ${n + 2} block.`;

export const STEPS = 3;
export const ROOM = { x: 0, y: 0, w: 400, h: 190 };
/** Bhaskara's steps for the sum of the sums, each with a picture. */
export function method(n: number, step: number): { art: string; caption: string } {
  const r = rule(n)!, b = block(n), floor = BigInt(b.x * b.y);
  const map = (z: number, x0: number, y0: number, k: number, look: string) => layer(n, z).map((row, y) => row.map((i, x) => box(x0 + (n - 1 - x) * k, y0 + (n - y) * k, k, k, `fill="${COLOURS[i]}" ${look}`)).join('')).join('');
  if (step === 0) {
    const k = 150 / b.y, x0 = 200 - (n * k) / 2;
    const art = map(0, x0, 8, k, 'stroke="#7a3f12" stroke-width=".8"') + label(200, 178, n) + label(x0 + n * k + 16, 88, b.y);
    return { art, caption: `Start with the first sum, <b>${r.sum}</b>. It is the bottom staircase of the pile. Here is the floor of the block, seen from above. Two bottom staircases cover it, so it has ${sum(`2 × ${r.sum} = ${floor}`)} places.` };
  }
  if (step === 1) {
    const k = 58 / b.y, wide = 66;
    const art = upTo(b.z).map((z) => { const row = Math.floor(z / 6), inRow = row ? b.z - 6 : 6, cx = 200 + ((z % 6) - (inRow - 1) / 2) * wide, y0 = 6 + row * 92; return map(z, cx - (n * k) / 2, y0, k, 'stroke="#3a2412" stroke-width=".3"') + label(cx, y0 + 76, z + 1); }).join('');
    return { art, caption: `Add 2 to the last number: ${sum(`${n} + 2 = <b>${r.plusTwo}</b>`)}. That is how many layers the block has. Here they are, from the floor up, and the six piles fill every one. Each layer has twice ${r.sum} places, so ${sum(`${r.sum} × ${r.plusTwo} = <b>${r.product}</b>`)} is half of the block.` };
  }
  const u = 104 / (n * 1.74), art = [0, 1, 2].map((i) => lone(n, i, u, [70 + i * 130, 142 - n * u]) + label(70 + i * 130, 160, r.summed.toString())).join('') + label(135, 116, '+') + label(265, 116, '+') + label(200, 183, `half of the block: ${r.product}`);
  return { art, caption: `Divide by 3: ${sum(`${r.product} ÷ 3 = <b>${r.summed}</b>`)}. The whole block is six piles, so half of it is three. One pile is a third of that.` };
}

/** Said to people who use the slider without seeing the drawing. */
export const piles = (count: number) => several(count, 'pile');
