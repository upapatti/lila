/** The two apes, entries 154 and 155: the tree and the pond, the two journeys as bars, and the squares that leave one division. */
import { type Frac, type Num, add, equal, mul, toNumber } from '../maths/fraction.ts';
import { journeys, leap } from '../maths/ape-and-tree.ts';
import type { Point } from '../maths/triangle.ts';
import { spoken, text } from './show.ts';

export interface Place { tree: number; pond: number; /** The leap it opens on, in steps, well away from the answer. */ first: number }
/** Bhaskara's tree and pond, then three of ours that also have whole answers. */
export const places: readonly Place[] = [
  { tree: 100, pond: 200, first: 4 },
  { tree: 60, pond: 240, first: 14 },
  { tree: 100, pond: 300, first: 5 },
  { tree: 75, pond: 100, first: 13 },
];

/** The leap moves in steps of 5 cubits. */
export const STEP = 5, MOST = 16;
export const SIZE = { x: 0, y: 0, w: 400, h: 312 };
/** The middle of the trunk, and the ground. One cubit is one unit of the drawing. */
export const X = 62, GROUND = 222;

export const cubits = (x: Num) => `${text(x)} ${equal(x, 1) ? 'cubit' : 'cubits'}`;
export const cubitsSpoken = (x: Num) => `${spoken(x)} ${equal(x, 1) ? 'cubit' : 'cubits'}`;
export const setting = ({ tree, pond }: Place) => `Tree ${tree} cubits tall, pond ${pond} cubits away. Drag the leap until both apes travel the same distance.`;
/** The step that a dragged point stands for. */
export const stepAt = (y: number, tree: number) => Math.min(MOST, Math.max(0, Math.round((GROUND - tree - y) / STEP)));

const tenth = (t: bigint) => `about ${t / 10n}.${t % 10n}`;
/** The slant and the leaper's whole way, as "250" or "about 233.2". */
function leaper(tree: number, pond: number, height: number, write: (x: Num) => string = text) {
  const { slant } = journeys(tree, pond, height);
  return slant.exact
    ? { slant: write(slant.exact), whole: write(add(slant.exact, height)) }
    : { slant: tenth(slant.tenths), whole: tenth(slant.tenths + BigInt(height) * 10n) };
}

export function sceneSpoken(step: number, { tree, pond }: Place): string {
  const height = step * STEP, j = journeys(tree, pond, height), way = leaper(tree, pond, height, spoken);
  return `Tree ${tree} cubits tall, pond ${pond} cubits away. Leap ${cubitsSpoken(height)}: climber goes ${spoken(j.climber)} cubits, leaper goes ${way.whole} cubits.`;
}

export function guess(step: number, { tree, pond }: Place, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const height = step * STEP, j = journeys(tree, pond, height), way = leaper(tree, pond, height);
  if (j.longer === 'neither') return { right: true, state: 'right', words: `✓ Both go <b>${cubits(j.climber)}</b>! Leap <b>${height}</b>, slant ${way.slant}. Open Show the method below.` };
  if (idle) return { right: false, state: 'idle', words: `Starting at a ${height}-cubit leap: climber goes ${text(j.climber)}, leaper ${way.whole}. Drag the leap to match them.` };
  return { right: false, state: 'wrong', words: `The climber goes ${text(j.climber)} and the leaper ${way.whole}. ${j.longer === 'climber' ? 'The leaper’s way is shorter. Try a higher leap.' : 'The leaper’s way is longer. Try a lower leap.'}` };
}

const INK = '#262a17', RUST = '#8d3f0f', BLUE = '#0f5670';
/** About how wide some words are drawn. */
export const wide = (words: string, size = 15) => words.length * size * 0.56;
const label = (x: number, y: number, words: string, fill: string, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="15" font-weight="700" fill="${fill}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
const line = ([x1, y1]: Point, [x2, y2]: Point, look: string) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${look}/>`;
const rect = (x: number, y: number, width: number, height: number, look: string) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" ${look}/>`;

/** The two ways to the pond, their lengths, and the two bars that must come out equal. */
export function drawing(step: number, { tree, pond }: Place) {
  const height = step * STEP, j = journeys(tree, pond, height), way = leaper(tree, pond, height);
  const top: Point = [X, GROUND - tree], up: Point = [X, top[1] - height], water: Point = [X + pond, GROUND];
  const climbs = 'stroke="#b8571a" stroke-width="5" stroke-linecap="round"', leaps = 'stroke="#17728c" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 7"';
  const paths =
    line(top, [X, GROUND], climbs) + line([X, GROUND], water, climbs) +
    line(top, up, leaps) + line(up, water, leaps) +
    label(X - 14, GROUND - tree / 2 + 14, String(tree), RUST, 'end') +
    (height >= 15 ? label(X - 14, top[1] - height / 2 + 5, String(height), BLUE, 'end') : '') +
    label(X + pond / 2, GROUND + 20, String(pond), RUST) +
    label(X + pond / 2 + 12, (up[1] + GROUND) / 2 - 6, way.slant, BLUE, 'start');

  // The bars share one scale. The longest that the leaper can go here still leaves room for its number.
  const longest = MOST * STEP + Math.hypot(tree + MOST * STEP, pond), k = 214 / longest, from = 80;
  const row = (y: number, name: string, parts: readonly [number, string, string][], whole: string, ink: string, least = 0) => {
    let x = from, art = label(from - 8, y + 15, name, ink, 'end');
    for (const [length, words, fill] of parts) {
      art += rect(x, y, length * k, 20, `fill="${fill}" stroke="#fff"`);
      if (length * k > wide(words) + 6) art += `<text x="${x + (length * k) / 2}" y="${y + 15}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${words}</text>`;
      x += length * k;
    }
    return art + label(Math.max(x, least) + 7, y + 15, whole, ink, 'start');
  };
  const slant = Math.sqrt(toNumber(j.slant.square)), end = from + toNumber(j.climber) * k;
  const bars =
    line([end, 255], [end, 307], `stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 3"`) +
    row(258, 'Climber', [[tree, String(tree), '#8d3f0f'], [pond, String(pond), '#b8571a']], text(j.climber), RUST) +
    row(284, 'Leaper', [[height, String(height), '#0f5670'], [slant, way.slant, '#17728c']], way.whole, BLUE, end) +
    // What the leaper still has to go, as an empty piece of bar.
    (j.longer === 'climber' ? rect(from + (height + slant) * k, 285, end - from - (height + slant) * k, 18, `fill="#fff" stroke="#0f5670" stroke-dasharray="3 3"`) : '');
  return { top, up, water, walker: [X + pond * 0.38, GROUND] as Point, paths, bars };
}

const big = (x: Num) => text(x).replace(/\B(?=(\d{3})+$)/g, ',');

/** Bhaskara's steps with his numbers, or ours, and then a check. */
export function method({ tree, pond }: Place): string[] {
  const m = leap(tree, pond), square = (x: Num) => mul(x, x);
  return [
    `Multiply the tree by the distance: ${tree} × ${pond} = <b>${big(m.product)}</b>.`,
    `Double the tree and add the distance: 2 × ${tree} + ${pond} = <b>${text(m.divisor)}</b>.`,
    `Divide: ${big(m.product)} ÷ ${text(m.divisor)} = <b>${text(m.leap)}</b>. That is the leap.`,
    `Check: the climber goes ${tree} + ${pond} = <b>${text(m.each)}</b>. The top of the leap is ${tree} + ${text(m.leap)} = ${text(m.upright)} above the ground. So the slant is the square root of ${big(square(m.upright))} + ${big(square(pond))}, which is ${text(m.slant)}. The leaper goes ${text(m.leap)} + ${text(m.slant)} = <b>${text(m.each)}</b>.`,
  ].map((s) => s.replaceAll(' × ', '\u00a0×\u00a0')); // a product never breaks over two lines
}

/** How many pictures the reason takes, and their size. */
export const PICTURES = 4;
export const REASON = { x: 0, y: 0, w: 360, h: 246 };

const STRIP = 'fill="#9cc9d6" stroke="#262a17"', SMALL = 'fill="#f3c14b" stroke="#262a17"', PLAIN = 'fill="#fff" stroke="#262a17"', BLOCK = 'fill="#efb58d" stroke="#262a17"', GONE = 'fill="#f4f0d8" stroke="#8a8c70" stroke-dasharray="4 4"';

/** The square of the slant, counted in two ways. All four pictures of a place share one scale. */
export function reason({ tree, pond }: Place, at: number): { art: string; caption: string } {
  const m = leap(tree, pond), each = toNumber(m.each), x = toNumber(m.leap), side = 190, k = side / each, up = 26;
  const t = tree * k, p = pond * k, w = x * k, foot = up + side;
  if (at === 0) {
    const left = 84, inner = side - w;
    return {
      art:
        rect(left, up, inner, inner, PLAIN) + rect(left + inner, up, w, inner, STRIP) + rect(left, up + inner, inner, w, STRIP) + rect(left + inner, up + inner, w, w, SMALL) +
        label(left + side / 2, up - 8, String(each), INK) + label(left - 8, up + side / 2 + 5, String(each), INK, 'end') +
        label(left + inner / 2, up + inner / 2 - 3, 'square of', BLUE) + label(left + inner / 2, up + inner / 2 + 15, 'the slant', BLUE) +
        label(left + side + 7, foot - w / 2 + 5, 'leap', BLUE, 'start') + label(left + side - w / 2, foot + 18, 'leap', BLUE),
      caption: `Each ape goes ${each}. So the slant is ${each} less the leap. For its square, take two strips off a square of ${each}. Each strip is ${each} long and as wide as the leap. They cross in the yellow corner. That takes the corner off twice, so <b>put one yellow square back</b>.`,
    };
  }
  if (at === 1) {
    const left = 50, second = left + t + w + 36;
    return {
      art:
        rect(left, foot - t, t, t, BLOCK) + rect(left, foot - t - w, t, w, STRIP) + rect(left + t, foot - t, w, t, STRIP) + rect(left + t, foot - t - w, w, w, SMALL) +
        rect(second, foot - p, p, p, BLOCK) +
        label(left + t / 2, foot - t / 2 + 5, `${tree}²`, INK) + label(second + p / 2, foot - p / 2 + 5, `${pond}²`, INK) + label(second - 18, foot - t / 2 + 5, '+', INK) +
        label(left - 7, foot - t - w / 2 + 5, 'leap', BLUE, 'end') + label(left + t + w / 2, foot - t - w - 8, 'leap', BLUE),
      caption: `The slant is also the long side of a right triangle. So its square is the square of the upright plus the square of ${pond}. The upright is ${tree} and the leap. Its square is ${tree}², two strips ${tree} long, and <b>one yellow square</b>.`,
    };
  }
  if (at === 2) {
    const left = 74;
    return {
      art:
        rect(left, up, p, p, GONE) + rect(left + p, up + p, t, t, GONE) + rect(left + p, up, t, p, BLOCK) + rect(left, up + p, p, t, BLOCK) +
        label(left + p / 2, up + p / 2 + 5, `${pond}²`, INK) + label(left + p + t / 2, up + p + t / 2 + 5, `${tree}²`, INK) +
        label(left + p / 2, up + p + t / 2 + 5, `${tree} × ${pond}`, RUST) + label(left + side + 6, up + p / 2 + 5, `${tree} × ${pond}`, RUST, 'start') +
        label(left + side / 2, up - 8, String(each), INK) + label(left - 8, up + side / 2 + 5, String(each), INK, 'end'),
      caption: `Both counts have one yellow square, so it <b>cancels</b>. Take ${pond}² and ${tree}² from both too. The first count is then two blocks of ${tree} × ${pond}, less two strips ${each} long. The second is just two strips ${tree} long. So the two blocks equal all four strips.`,
    };
  }
  const left = 48, y = up + t + 38, long = toNumber(m.divisor) * k;
  const tick = (from: number) => line([from, y + w + 10], [from, y + w + 18], `stroke="${INK}" stroke-width="1.5"`);
  const words = text(m.divisor), middle = left + long / 2, gap = wide(words) / 2 + 5, thin = `stroke="${INK}" stroke-width="1.5"`;
  return {
    art:
      rect(left, up, p, t, BLOCK) + label(left + p / 2, up + t / 2 + 5, `${tree} × ${pond}`, RUST) +
      rect(left, y, side, w, STRIP) + rect(left + side, y, t, w, STRIP) +
      label(left + side / 2, y - 7, String(each), INK) + label(left + side + t / 2, y - 7, String(tree), INK) + label(left - 7, y + w / 2 + 5, 'leap', BLUE, 'end') +
      tick(left) + tick(left + long) + line([left, y + w + 14], [middle - gap, y + w + 14], thin) + line([middle + gap, y + w + 14], [left + long, y + w + 14], thin) + label(middle, y + w + 19, words, INK),
    caption: `Divide both sides by 2. One block of ${tree} × ${pond} covers as much as one strip ${each} + ${tree} = ${text(m.divisor)} long. That is twice the tree, plus the distance to the pond. So the strip is ${big(m.product)} ÷ ${text(m.divisor)} = <b>${text(m.leap)}</b> wide. That is the leap, from <b>one division</b>.`,
  };
}

/** The slider's place as a height. */
export const heightOf = (step: number): Frac => mul(step, STEP);
