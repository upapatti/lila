/** Squares and cubes, entries 117 and 118: cubes taken apart and laid round one another in a square, and three sets of squares in an oblong. */
import { type Tile, pour, rule, threeSets, wrap } from '../maths/squares-and-cubes.ts';
import { sumTo } from '../maths/stacked-sums.ts';
import { html } from './show.ts';

/** Entry 118 has the numbers 1 to 9. The note to Brahmagupta 12.20 has 1 to 5. Stopping at 6 is ours. */
export const FIRST = 9;
export const sizes = [5, 6, 9] as const;
/** The narrowest and widest frame, and the one at the start, which is never the answer. */
export const frames: Record<number, { min: number; max: number; start: number }> = { 5: { min: 11, max: 20, start: 12 }, 6: { min: 16, max: 27, start: 18 }, 9: { min: 37, max: 55, start: 39 } };

const INK = '#2d2216', MARK = '#c2182b', PAPER = '#fbf0d3', LINE = '#4a2c12';
/** One colour for each number from 1 to 9. */
export const COLOURS = ['#b06a2c', '#f3c25c', '#3f8270', '#e58a3c', '#8a6aa0', '#a9cf9f', '#4f86a8', '#f0b48c', '#7d9a4a'] as const;
const colour = (k: number) => COLOURS[(k - 1) % COLOURS.length]!;
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);
const r1 = (x: number) => Math.round(x * 100) / 100;
const box = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" ${look}/>`;
type Point = readonly [number, number];
const poly = (points: readonly Point[], look: string) => `<polygon points="${points.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')}" ${look}/>`;
const label = (x: number, y: number, words: string | number, size = 14) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-size="${size}" fill="${INK}" font-weight="700" stroke="${PAPER}" stroke-width="4" paint-order="stroke">${words}</text>`;
/** The lines between small squares, `across` by `up` of them from a corner at the top left. */
const grid = (x: number, y: number, across: number, up: number, u: number, look = `stroke="${LINE}" stroke-width=".5" stroke-opacity=".45"`) =>
  `<path d="${upTo(across - 1).map((i) => `M${r1(x + (i + 1) * u)} ${r1(y)}v${r1(up * u)}`).join('')}${upTo(up - 1).map((i) => `M${r1(x)} ${r1(y + (i + 1) * u)}h${r1(across * u)}`).join('')}" fill="none" ${look}/>`;
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const addUp = (n: number) => `1 + 2 + … + ${n}`;

// ---- The frame ----

export const SIZE = { x: 0, y: 0, w: 400, h: 350 };
export const goal = 'The cubes in the bottom row are broken up and laid flat. Make the square frame fit: no gaps, none left over.';
const FOOT = 26, GAP = 8, LID = 0.32;
function plan(n: number) {
  const { min, max } = frames[n]!, tall = Math.max(max, Math.ceil(pour(n, min).total / min));
  const u = (SIZE.h - 10 - GAP - FOOT) / (tall + (1 + LID) * n), left = (400 - max * u) / 2, ground = SIZE.h - FOOT, floor = ground - (1 + LID) * n * u - GAP;
  const long = Number(sumTo(n)) * u, gap = (364 - long) / (n - 1);
  return { u, left, ground, floor, gap: Math.min(26, gap), long };
}

/** The places from number `from` up to `to`, when places are counted along rows of `width` from the bottom: at most three oblongs. */
export function run(from: number, to: number, width: number): Tile[] {
  const out: Tile[] = [];
  for (let at = from; at < to; ) {
    const x = at % width, y = Math.floor(at / width);
    const full = x === 0 ? Math.floor((to - at) / width) : 0;
    const w = full ? width : Math.min(width - x, to - at), h = full || 1;
    out.push({ x, y, w, h });
    at += w * h;
  }
  return out;
}

export function drawing(n: number, side: number) {
  const { u, left, ground, floor, gap, long } = plan(n), p = pour(n, side), fits = !p.over && !p.empty;
  const put = ({ x, y, w, h }: Tile, look: string) => box(left + x * u, floor - (y + h) * u, w * u, h * u, look);
  const lines = (t: Tile) => grid(left + t.x * u, floor - (t.y + t.h) * u, t.w, t.h, u);
  let art = '', inside = '', from = 0;
  if (fits) {
    // At the right size the colours gather: every cube is an L round the ones before.
    for (const i of upTo(n)) {
      const k = i + 1, { before, after } = wrap(k), at = (x: number, y: number): Point => [left + x * u, floor - y * u];
      inside += poly([at(before, 0), at(after, 0), at(after, after), at(0, after), at(0, before), at(before, before)], `fill="${colour(k)}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`);
    }
    inside += lines({ x: 0, y: 0, w: side, h: side });
    for (const i of upTo(n)) if ((i + 1) * u >= 17) inside += label(left + (wrap(i + 1).before + (i + 1) / 2) * u, floor - (wrap(i + 1).before + (i + 1) / 2) * u + 5, i + 1);
    art += `<g class="gather">${inside}</g>`;
  } else {
    for (const i of upTo(n)) {
      const k = i + 1;
      for (const t of run(from, from + k ** 3, side)) art += put(t, `fill="${colour(k)}" data-small`);
      from += k ** 3;
    }
    for (const t of run(0, p.total, side)) art += lines(t);
    if (p.empty) for (const t of run(p.total, side * side, side)) art += put(t, 'fill="#fff" data-empty') + lines(t);
    if (p.over) {
      // One outline round everything above the frame: the full rows, then the last row.
      const at = (x: number, y: number): Point => [left + x * u, floor - y * u], { rows, rest } = p, full = rows > side ? [at(side, side), at(side, rows)] : [];
      art += poly([at(0, side), ...full, at(rest, Math.max(rows, side)), at(rest, rest ? rows + 1 : rows), at(0, rest ? rows + 1 : rows)], `fill="none" stroke="${MARK}" stroke-width="3" stroke-linejoin="round" data-over`);
    }
  }
  art += put({ x: 0, y: 0, w: side, h: side }, `fill="none" stroke="${INK}" stroke-width="3" data-frame`) + label(left - 17, floor - (side * u) / 2 + 5, side, 15);
  // The cubes themselves, seen from the front and a little from above. When the frame is full they close up under it.
  const wide = long + gap * (n - 1), first = (400 - wide) / 2;
  for (const i of upTo(n)) {
    const k = i + 1, s = k * u, apart = first + Number(sumTo(i)) * u + i * gap, x = fits ? left + Number(sumTo(i)) * u : apart, look = `stroke="${INK}" stroke-width="1" stroke-linejoin="round"`;
    art += `<g${fits ? ` class="slide" style="--dx:${r1(apart - x)}px;--dy:0px"` : ''}>${box(x, ground - s * (1 + LID), s, s * LID, `fill="${colour(k)}" ${look}`)}${box(x, ground - s * (1 + LID), s, s * LID, 'fill="#fff" fill-opacity=".45"')}${box(x, ground - s, s, s, `fill="${colour(k)}" ${look}`)}${grid(x, ground - s, k, k, u)}</g>`;
    if (!fits) art += label(x + s / 2, ground + 18, k);
  }
  if (fits) art += label(left + long / 2, ground + 18, `${addUp(n)} = ${rule(n)!.sum}`);
  // The handle is on the right edge, low down, so that it never hides the gap at the top.
  return { art, handle: [left + side * u, floor - n * u - 8] as const };
}
/** The side that a dragged handle stands for. */
export function sideAt(n: number, x: number): number {
  const { u, left } = plan(n), { min, max } = frames[n]!;
  return Math.min(max, Math.max(min, Math.round((x - left) / u)));
}

export function guess(n: number, side: number, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const p = pour(n, side), r = rule(n)!, st = idle ? 'idle' : 'wrong';
  if (p.over) return { right: false, state: st, words: 'Too small. The frame is full, and the cubes above it, outlined in red, are left over.' };
  if (p.empty) return { right: false, state: st, words: 'Too large. Every small cube is used, and the white places at the top are still empty.' };
  return { right: true, state: 'right', words: `✓ Solved! It fits: ${sum(`${side} × ${side} = <b>${r.cubes}</b>`)} small cubes. Sorted by colour, each cube is an L round the smaller ones, as wide as the cube itself. So the side is as long as all the cubes in a row: ${sum(`${addUp(n)} = ${r.sum}`)}.` };
}
export function spokenFrame(n: number, side: number): string {
  const p = pour(n, side);
  return `Cubes 1 to ${n} poured into a ${side} by ${side} square frame: ${p.over ? 'cubes overflow the top' : p.empty ? 'empty spaces remain at the top' : 'exact fit'}.`;
}

// ---- Cube by cube ----

export const ROOM = { x: 0, y: 0, w: 400, h: 250 };
/** Mixes each part of a colour. */
const mix = (hex: string, by: (part: number) => number) => `#${[1, 3, 5].map((i) => Math.round(by(parseInt(hex.slice(i, i + 2), 16))).toString(16).padStart(2, '0')).join('')}`;
const darker = (hex: string, by: number) => mix(hex, (p) => p * by);
/** The colour of a layer that is cut in half. */
const lighterOf = (k: number) => mix(colour(k), (p) => p * 0.55 + 255 * 0.45);
/** Where the layers of cube k hang, taken apart, and how large a small cube is there. */
function stack(k: number) {
  const v = Math.min(26, 112 / (k * Math.sqrt(3))), low = 214 - v - (k * v) / 2, pitch = k > 1 ? Math.min(44, (190 - (k + 1) * v) / (k - 1)) : 0;
  return { v, at: (layer: number): Point => [68, low - layer * pitch] };
}
/** Puts the layers of cube k round the square before it. Cubes are counted from 1, steps from 0. */
export function layers(step: number): string {
  const k = step + 1, w = wrap(k), u = Math.min(68, 206 / w.after), x0 = 170, y0 = 218, { v, at } = stack(k), c = (Math.sqrt(3) / 2) * v;
  let art = '';
  // The cube, taken apart. A slab is `long` by k small cubes, with its middle at a place.
  const slab = (long: number, [x, y]: Point, fill: string) => {
    const p = (a: number, b: number, down = 0): Point => [x + (a - long / 2 - b + k / 2) * c, y + ((a - long / 2 + b - k / 2) * v) / 2 + down], look = `stroke="${INK}" stroke-width=".9" stroke-linejoin="round"`;
    const rules = [...upTo(long - 1).map((i) => [p(i + 1, 0), p(i + 1, k)]), ...upTo(k - 1).map((i) => [p(0, i + 1), p(long, i + 1)])].map(([a, b]) => `M${r1(a![0])} ${r1(a![1])}L${r1(b![0])} ${r1(b![1])}`).join('');
    return poly([p(0, k), p(long, k), p(long, k, v), p(0, k, v)], `fill="${darker(fill, 0.86)}" ${look}`) + poly([p(long, 0), p(long, k), p(long, k, v), p(long, 0, v)], `fill="${darker(fill, 0.7)}" ${look}`)
      + poly([p(0, 0), p(long, 0), p(long, k), p(0, k)], `fill="${fill}" ${look}`) + `<path d="${rules}" fill="none" stroke="${LINE}" stroke-width=".5" stroke-opacity=".45"/>`;
  };
  for (const i of upTo(k)) {
    const [x, y] = at(i);
    if (w.cut && i === k - 2) for (const s of [-1, 1]) art += slab(k / 2, [x + s * ((k / 4) * c + 3), y + s * ((k / 8) * v + 1.7)], lighterOf(k));
    else art += slab(k, [x, y], colour(k));
  }
  art += label(68, 240, k === 1 ? 'cube 1' : `${k} layers`);
  // The square so far, then the new layers round it.
  const put = ({ x, y, w: a, h: b }: Tile, look: string) => box(x0 + x * u, y0 - (y + b) * u, a * u, b * u, look);
  for (const i of upTo(k - 1)) {
    const b = wrap(i + 1), q = (x: number, y: number): Point => [x0 + x * u, y0 - y * u];
    art += poly([q(b.before, 0), q(b.after, 0), q(b.after, b.after), q(0, b.after), q(0, b.before), q(b.before, b.before)], `fill="${colour(i + 1)}" fill-opacity=".5" stroke="${INK}" stroke-width=".8" stroke-opacity=".5"`);
  }
  for (const t of w.tiles) {
    const [sx, sy] = at(t.layer), mx = x0 + (t.x + t.w / 2) * u, my = y0 - (t.y + t.h / 2) * u;
    art += `<g class="slide" style="--dx:${r1(sx - mx)}px;--dy:${r1(sy - my)}px;animation-delay:${r1(Math.min(0.08 * t.layer, 0.5))}s">${put(t, `fill="${t.half ? lighterOf(k) : colour(k)}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" data-layer="${t.layer}"`)}${grid(x0 + t.x * u, y0 - (t.y + t.h) * u, t.w, t.h, u)}</g>`;
  }
  if (!w.before) return art + label(x0 + u / 2, y0 + 20, 1);
  // The two sides that the layers lie along, in red, each with its length.
  const s = w.before * u, line = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${MARK}" stroke-width="4" stroke-linecap="round" data-side/>`;
  art += line(x0, y0 - s, x0 + s, y0 - s) + line(x0 + s, y0 - s, x0 + s, y0) + label(x0 + s / 2 - 4, y0 - s + 19, w.before) + label(x0 + s - 15, y0 - s / 2 + 9, w.before);
  art += label(x0 + s / 2, y0 + 20, w.before) + label(x0 + s + (k * u) / 2, y0 + 20, k);
  return art;
}

export function caption(n: number, step: number): string {
  const k = step + 1, w = wrap(k), all = rule(k)!.cubes;
  if (k === 1) return `Cube 1 is a single small cube. Laid flat, it is already a square, with side <b>1</b>.`;
  const cut = w.cut ? ` Each side takes ${k === 2 ? 'half a layer' : `${html(w.each)} layers`}, so one layer is cut in half (the paler one in the pile).` : '';
  const { both, along } = wrap(k + 1), on = k === n ? ` The next cube fits too, and so on for ever: ${sum(`${w.after} + ${w.after} = ${both}`)}, which is ${sum(`${along} × ${k + 1}`)}.` : '';
  return `The two red sides of the square so far are ${sum(`${w.before} + ${w.before} = ${w.both}`)} long. That is ${sum(`${w.along} × ${k}`)}: room for ${w.along} of the ${k} layers of cube ${k}. The last one fills the corner.${cut} The new side is ${sum(`${w.before} + ${k} = <b>${w.after}</b>`)}, and the cubes so far make ${sum(`${w.after} × ${w.after} = <b>${all}</b>`)}.${on}`;
}

// ---- The squares ----

export const STEPS = 3;
export const BOARD = { x: 0, y: 0, w: 400, h: 262 };
/** The square that is cut up as an example. */
export const SHOWN = 4;
export function squares(step: number): { art: string; caption: string } {
  const n = FIRST, r = rule(n)!, across = Number(r.plusOne), long = Number(r.sum), u = 7.9, x0 = 14, y0 = 86, y1 = y0 + across * u, mid = x0 + (long * u) / 2;
  const put = ({ x, y, w, h }: Tile, look: string) => box(x0 + x * u, y0 + y * u, w * u, h * u, look);
  let art = put({ x: 0, y: 0, w: long, h: across }, 'fill="#f3e3b9" stroke="#a98a55" stroke-dasharray="4 3"');
  const pieces = threeSets(n), look = `stroke="${INK}" stroke-width=".9"`;
  for (const t of pieces) if (t.set < 2) art += put(t, `fill="${colour(t.square)}" ${look}`) + grid(x0 + t.x * u, y0 + t.y * u, t.w, t.h, u);
  if (step > 0) {
    for (const t of pieces) if (t.set === 2) art += put(t, `fill="${colour(t.square)}" stroke="${INK}" stroke-width=".5" data-strip`);
    if (step === 1) for (const t of pieces) if (t.set === 2 && t.square === SHOWN) art += put(t, `fill="none" stroke="${INK}" stroke-width="2.6"`);
  }
  const right = x0 + long * u + 15;
  if (step === 0) {
    art += label(200, 46, `${upTo(n).map((i) => (i + 1) ** 2).join(' + ')} = ?`, 15);
    art += label(x0 + 44, y0 + 58, 'one set') + label(x0 + 44, y1 - 46, 'another');
    art += label(right, y0 + (n / 2) * u + 5, n) + label(right, y0 + (n + 0.5) * u + 5, 1) + label(right, y1 - (n / 2) * u + 5, n);
    return { art, caption: `<b>Frame two sets of squares.</b> Lay squares 1 to ${n} facing another set with 1 space between the ${n}-squares: height is ${sum(`${n} + 1 + ${n} = <b>${across}</b>`)} (twice the last number plus 1).` };
  }
  art += label(right, y0 + (across / 2) * u + 5, across);
  if (step === 1) {
    const k = 14, a = 96, b = 206, top = 12;
    for (const i of upTo(SHOWN).reverse()) art += box(a, top + (SHOWN - 1 - i) * k, (i + 1) * k, (i + 1) * k, `fill="${colour(SHOWN)}" stroke="${INK}" stroke-width="2"`);
    art += grid(a, top, SHOWN, SHOWN, k);
    art += `<path d="M168 ${top + 28}h22m-7-6 7 6-7 6" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    for (const i of upTo(SHOWN)) art += box(b, top + i * k, (2 * i + 1) * k, k, `fill="${colour(SHOWN)}" stroke="${INK}" stroke-width="2"`) + grid(b, top + i * k, 2 * i + 1, 1, k) + label(b + (2 * i + 1) * k + 11, top + i * k + 11.5, 2 * i + 1, 13);
    return { art, caption: `<b>Fill the gap with a third set.</b> Slice each square into odd strips (1, 3, 5, …, as square ${SHOWN} shows): 1 strip of 17, 2 of 15, down to 9 of 1 fill the gap exactly.` };
  }
  art += label(200, 46, `${across} ÷ 3 × ${long} = ${r.squares}`, 17) + label(mid, y1 + 19, `${addUp(n)} = ${long}`);
  return { art, caption: `<b>Take one third of the rectangle.</b> A third of ${across} is ${sum(`${across} ÷ 3 = <b>${html(r.third)}</b>`)}. Width is the sum of 1 to ${n}, which is ${long}, so one set totals ${sum(`${html(r.third)} × ${long} = <b>${r.squares}</b>`)}.` };
}
