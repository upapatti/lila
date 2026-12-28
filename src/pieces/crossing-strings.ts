/** The crossing strings, entries 159 and 160: a bamboo to move, a crossing to guess, and the triangles that show why. */
import { type Num, equal, frac, sign, sub, toNumber } from '../maths/fraction.ts';
import { against, byProportion, crossing, groundParts } from '../maths/crossing-strings.ts';
import { html as stacked, spoken, text } from './show.ts';

type Point = readonly [number, number];
/** Keeps 3 and 3/4 on one line. */
const html = (x: Num) => `<span style="white-space:nowrap">${stacked(x)}</span>`;
const unitOf = (x: Num) => (sign(sub(x, 1)) > 0 ? 'cubits' : 'cubit');
export const cubits = (x: Num) => `${text(x)} ${unitOf(x)}`;
export const cubitsSpoken = (x: Num) => `${spoken(x)} ${unitOf(x)}`;
const several = (x: Num) => `<span style="white-space:nowrap">${stacked(x)} ${unitOf(x)}</span>`;

const INK = 'var(--ink)', MARK = 'var(--mark)', DARK = 'var(--mark-ink)';
/** One string is red-brown and the other blue, in every drawing. */
const STRINGS = ['#a8432a', '#1b6480'] as const;

const label = (x: number, y: number, words: string, anchor = 'middle', fill = INK, size = 15) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
const line = ([x1, y1]: Point, [x2, y2]: Point, stroke: string, width: number, more = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"${more}/>`;
const dot = ([x, y]: Point, r: number, look: string) => `<circle cx="${x}" cy="${y}" r="${r}" ${look}/>`;
/** About how wide some words are drawn. */
export const wide = (words: string, size = 15) => words.length * size * 0.56;

/** A bamboo standing on the ground at x. The leaves are on its outer side, away from the strings. */
function bamboo(x: number, ground: number, tall: number, side: 1 | -1): string {
  let art = `<rect x="${x - 4}" y="${ground - tall}" width="8" height="${tall}" rx="2" fill="#86a648" stroke="#4d6a26"/>`;
  for (let i = 1; i < 5; i++) art += line([x - 4, ground - (tall * i) / 5], [x + 4, ground - (tall * i) / 5], '#3f5a1c', 2);
  const leaf = (y: number) => `<path d="M${x + side * 4} ${y}q${side * 10} -8 ${side * 23} 3q${-side * 13} 3 ${-side * 23} -3Z" fill="#5f9140"/>`;
  return art + leaf(ground - tall * 0.8) + leaf(ground - tall * 0.6);
}

/** The ground of both main drawings, which are 400 by 236. */
export const HIGH = 236, Y = 190;

/* The first piece: move one bamboo. */

/** Bhaskara's bamboos (160). */
export const LEFT = 15, RIGHT = 10;
/** The distances. The book tries 5, 10 and 15 (160), and 20 in the Vija-ganita (127). */
export const NEAR = 5, FAR = 20;
export const X = 90, CUBIT = 11;
export const groundAt = (x: number) => Math.min(FAR, Math.max(NEAR, Math.round((x - X) / CUBIT)));

export const picks = [
  { key: 'down', name: 'It goes down' },
  { key: 'level', name: 'It stays level' },
  { key: 'up', name: 'It goes up' },
] as const;
export type Pick = (typeof picks)[number]['key'];

export function apartSpoken(ground: number, far: number, watching: boolean): string {
  const base = `Bamboos of ${LEFT} and ${RIGHT} cubits standing ${cubitsSpoken(ground)} apart.`;
  if (!watching || far <= NEAR) return `${base} Strings cross between them.`;
  const { height } = crossing(LEFT, RIGHT), p = groundParts(LEFT, RIGHT, ground);
  return `${base} Crossing stays ${cubitsSpoken(height)} up, splitting the ground into ${spoken(p.left)} and ${spoken(p.right)}.`;
}

/** `far` is the farthest the bamboo has been. Nothing is given away until it has moved. */
export function answer(pick: Pick | null, ground: number, far: number): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  if (!pick) return { right: false, state: 'idle', words: 'Pick a prediction first. Then move the bamboo to test it.' };
  if (far <= NEAR) return { right: false, state: 'idle', words: 'Now find out. Drag the right bamboo away and watch the crossing against the dashed line.' };
  const { height } = crossing(LEFT, RIGHT), p = groundParts(LEFT, RIGHT, ground);
  const seen = { down: 'It doesn’t go down.', level: '✓ Right!', up: 'It doesn’t go up.' }[pick];
  return {
    right: pick === 'level',
    state: pick === 'level' ? 'right' : 'wrong',
    words: `${seen} The crossing moves sideways, but it stays <b>${several(height)}</b> up. The ground here is ${ground}, in parts of ${html(p.left)} and ${html(p.right)}.`,
  };
}

/** `watching` is true once an answer is picked. The dots are the crossings so far. */
export function apart(ground: number, far: number, watching: boolean) {
  const height = toNumber(crossing(LEFT, RIGHT).height), p = groundParts(LEFT, RIGHT, ground);
  const right = X + ground * CUBIT, level = Y - height * CUBIT, moved = far > NEAR;
  const across = (g: number) => X + toNumber(groundParts(LEFT, RIGHT, g).left) * CUBIT;
  const at: Point = [across(ground), level], tips: [Point, Point] = [[X, Y - LEFT * CUBIT], [right, Y - RIGHT * CUBIT]];
  let art = bamboo(X, Y, LEFT * CUBIT, -1) + bamboo(right, Y, RIGHT * CUBIT, 1);
  if (watching) art += line([12, level], [388, level], MARK, 2, ' stroke-dasharray="2 6"');
  art += line(tips[0], [right, Y], STRINGS[0], 2.5) + line([X, Y], tips[1], STRINGS[1], 2.5);
  if (moved) {
    art += line(at, [at[0], Y], MARK, 2.5);
    for (let g = NEAR; g <= far; g++) art += dot([across(g), level], 2.5, `fill="${MARK}"`);
    art += label(44, level - 6, text(crossing(LEFT, RIGHT).height), 'middle', DARK, 17);
    art += label((X + at[0]) / 2, Y + 17, text(p.left), 'middle', INK, 14) + label((at[0] + right) / 2, Y + 17, text(p.right), 'middle', INK, 14);
  }
  art += dot(at, 5.5, `fill="${MARK}" stroke="#fff" stroke-width="2"`);
  art += label(X, tips[0][1] - 9, cubits(LEFT)) + label(right, tips[1][1] - 16, cubits(RIGHT));
  art += label((X + right) / 2, Y + 37, `${ground} apart`);
  return { art, at, handle: tips[1] };
}

/* The second piece: other bamboos, with the strings hidden. */

export interface Pair { left: number; right: number; /** The guess moves in steps of one part of a cubit out of `parts`. */ parts: number; /** The first guess, in those steps. It is always wrong. */ start: number }
/** All of these are ours. */
export const pairs: readonly Pair[] = [
  { left: 12, right: 4, parts: 1, start: 8 },
  { left: 5, right: 20, parts: 1, start: 9 },
  { left: 12, right: 12, parts: 1, start: 9 },
  { left: 15, right: 3, parts: 2, start: 12 },
];
export const pairName = (p: Pair) => `${p.left} and ${p.right}`;
/** The highest guess: the tip of the taller bamboo. */
export const last = (p: Pair) => Math.max(p.left, p.right) * p.parts;
export const goal = (p: Pair) => `Bamboos of ${p.left} and ${p.right} cubits. Drag the dashed line to where their strings will cross. They appear when you find it.`;

const A = 80, B = 280, KNOB = 334, STEP = 8;
export const guessAt = (y: number, p: Pair) => Math.min(last(p), Math.max(1, Math.round(((Y - y) / STEP) * p.parts)));

export function heightsSpoken(at: number, p: Pair): string {
  const g = frac(at, p.parts), found = against(p.left, p.right, g) === 0;
  return `Bamboos of ${p.left} and ${p.right} cubits. Dashed line at ${cubitsSpoken(g)} up${found ? ', where the strings cross.' : '.'}`;
}

export function guess(at: number, p: Pair, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const g = frac(at, p.parts), where = against(p.left, p.right, g), shorter = Math.min(p.left, p.right);
  if (where === 0) return { right: true, state: 'right', words: `✓ That’s it! The strings cross <b>${several(g)}</b> up, at any distance.${p.left === p.right ? ' With equal bamboos it is half their height.' : ''}` };
  if (idle) return { right: false, state: 'idle', words: `Starting at ${several(g)} up. Drag the dashed line to where the strings will cross.` };
  if (where < 0) return { right: false, state: 'wrong', words: 'Too low. The strings cross higher than this.' };
  if (sign(sub(g, shorter)) < 0) return { right: false, state: 'wrong', words: 'Too high. The strings cross lower than this.' };
  return { right: false, state: 'wrong', words: `Too high. One string climbs only to the tip ${p.left === p.right ? 'of a bamboo' : 'of the shorter bamboo'}, ${several(shorter)} up, so they must cross below that.` };
}

export function heights(at: number, p: Pair) {
  const g = frac(at, p.parts), y = Y - toNumber(g) * STEP, found = against(p.left, p.right, g) === 0;
  const tips: [Point, Point] = [[A, Y - p.left * STEP], [B, Y - p.right * STEP]];
  let art = bamboo(A, Y, p.left * STEP, -1) + bamboo(B, Y, p.right * STEP, 1);
  if (found) art += line(tips[0], [B, Y], STRINGS[0], 2.5) + line([A, Y], tips[1], STRINGS[1], 2.5);
  art += line([A, y], [KNOB, y], MARK, 2.5, ' stroke-dasharray="2 6"');
  if (found) art += dot([A + (toNumber(groundParts(p.left, p.right, 1).left)) * (B - A), y], 5.5, `fill="${MARK}" stroke="#fff" stroke-width="2"`);
  art += label(A, tips[0][1] - 9, cubits(p.left)) + label(B, tips[1][1] - 9, cubits(p.right));
  art += label(KNOB + 16, y + 6, text(g), 'start', DARK, 17);
  return { art, handle: [KNOB, y] as Point, words: cubits(g), spoken: cubitsSpoken(g) };
}

/** The rule of 159 with these numbers. */
export function method(p: Pair): string[] {
  const c = crossing(p.left, p.right);
  return [
    `Multiply the heights: ${p.left} × ${p.right} = <b>${html(c.product)}</b>.`,
    `Add them: ${p.left} + ${p.right} = <b>${html(c.sum)}</b>.`,
    `Divide the product by the sum: ${html(c.product)} ÷ ${html(c.sum)} = <b>${html(c.height)}</b>. The strings cross ${several(c.height)} up.`,
  ];
}

/* Why the crossing stays level: Ganesa's two proportions (note 1 to 160), on the ground of Vija-ganita 127. */

export const WHY = 5, WHY_HIGH = 246;
/** The ground in the first four pictures, and the book's three grounds in the last. */
export const GROUND = 20, GROUNDS = [5, 10, 15] as const;

export function why(step: number): { art: string; caption: string } {
  const { height, sum, product } = crossing(LEFT, RIGHT), p = groundParts(LEFT, RIGHT, GROUND), by = byProportion(LEFT, RIGHT, GROUND);
  if (!equal(by.fromLeft, by.fromRight)) throw new Error('the two triangles disagree');
  const base = 204;
  /** The two bamboos and strings at x, with k for one cubit. */
  const figure = (x: number, ground: number, k: number, shade: string) => {
    const right = x + ground * k, mid = x + toNumber(groundParts(LEFT, RIGHT, ground).left) * k, up = base - toNumber(height) * k;
    return {
      right, mid, up,
      art: shade + line([x, base], [right, base], '#8a6d2a', 2) + line([x, base], [x, base - LEFT * k], '#5f7f2c', 6) + line([right, base], [right, base - RIGHT * k], '#5f7f2c', 6) +
        line([x, base - LEFT * k], [right, base], STRINGS[0], 2.5) + line([x, base], [right, base - RIGHT * k], STRINGS[1], 2.5),
    };
  };
  const plumb = (x: number, y: number) => line([x, y], [x, base], MARK, 3) + dot([x, y], 5, `fill="${MARK}" stroke="#fff" stroke-width="1.5"`);

  if (step === 4) {
    const k = 8, level = base - toNumber(height) * k;
    let art = line([4, level], [316, level], MARK, 2, ' stroke-dasharray="2 6"'), x = 24;
    for (const g of GROUNDS) {
      const f = figure(x, g, k, ''), q = groundParts(LEFT, RIGHT, g);
      art += f.art + plumb(f.mid, f.up) + label((x + f.mid) / 2, base + 18, text(q.left)) + label((f.mid + f.right) / 2, base + 18, text(q.right)) + label((x + f.right) / 2, base + 38, `of ${g}`, 'middle', INK, 14);
      x = f.right + 20;
    }
    return {
      art,
      caption: `Put the two steps together: ${LEFT} × (${GROUND} × ${RIGHT} ÷ ${html(sum)}) ÷ ${GROUND}. The ground is multiplied in and divided out, so it drops out. What is left is ${LEFT} × ${RIGHT} ÷ ${html(sum)} = ${html(product)} ÷ ${html(sum)} = <b>${html(height)}</b>. These are the book’s own grounds: 5, 10 and 15. The parts change, and the height does not.`,
    };
  }

  const x = 40, k = 12, right = x + GROUND * k, mid = x + toNumber(p.left) * k, up = base - toNumber(height) * k;
  const shape = (points: Point[], fill: string) => `<polygon points="${points.map((q) => q.join(',')).join(' ')}" fill="${fill}"/>`;
  const RED = ['#f3d3c4', '#e39f86'] as const, BLUE = ['#cfe3ea', '#8fbccb'] as const;
  const shade = [
    shape([[x, base], [x, base - LEFT * k], [mid, up]], RED[0]) + shape([[right, base], [right, base - RIGHT * k], [mid, up]], BLUE[0]),
    shape([[x, base], [x, base - LEFT * k], [mid, up]], RED[0]) + shape([[right, base], [right, base - RIGHT * k], [mid, up]], BLUE[0]),
    shape([[x, base], [x, base - LEFT * k], [right, base]], RED[0]) + shape([[mid, base], [mid, up], [right, base]], RED[1]),
    shape([[right, base], [right, base - RIGHT * k], [x, base]], BLUE[0]) + shape([[mid, base], [mid, up], [x, base]], BLUE[1]),
  ][step]!;
  let art = figure(x, GROUND, k, shade).art + plumb(mid, up) + label(x - 8, base - (LEFT * k) / 2, String(LEFT), 'end') + label(right + 8, base - (RIGHT * k) / 2, String(RIGHT), 'start');
  if (step !== 3 && step > 0) art += label((mid + right) / 2, base + 18, text(p.right));
  if (step === 1 || step === 3) art += label((x + mid) / 2, base + 18, text(p.left));
  art += label((x + right) / 2, base + 38, `ground ${GROUND}`, 'middle', INK, 14);
  if (step === 2) art += label(mid + 8, base - 14, text(height), 'start', DARK);
  if (step === 3) art += label(mid - 8, base - 14, text(height), 'end', DARK);
  const caption = [
    `Say the bamboos stand ${GROUND} apart. Look at the two shaded triangles. Both bamboos are upright, so the triangles have the same shape. One is ${LEFT} tall on its upright side and the other ${RIGHT}, so their widths are also as ${LEFT} to ${RIGHT}. Those widths are the two parts of the ground.`,
    `Share the ground in that proportion. The bamboos together are ${html(sum)}, and the ground is ${GROUND}. The part beside the shorter one is ${GROUND} × ${RIGHT} ÷ ${html(sum)} = <b>${html(p.right)}</b>. The other is ${GROUND} × ${LEFT} ÷ ${html(sum)} = <b>${html(p.left)}</b>.`,
    `Now follow the red string, down from the taller bamboo’s tip. The large triangle is ${GROUND} wide and ${LEFT} high. The small one in its corner has the same slope and is ${html(p.right)} wide. So its height is ${LEFT} × ${html(p.right)} ÷ ${GROUND} = <b>${html(by.fromLeft)}</b>. That is the crossing.`,
    `The blue string, from the shorter bamboo’s tip, says the same. Its large triangle is ${GROUND} wide and ${RIGHT} high, and the small one is ${html(p.left)} wide. ${RIGHT} × ${html(p.left)} ÷ ${GROUND} = <b>${html(by.fromRight)}</b>.`,
  ][step]!;
  return { art, caption };
}
