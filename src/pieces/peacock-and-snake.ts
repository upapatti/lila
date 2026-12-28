/** The peacock and the snake, entries 149 and 150: the drawing, the two paths, and the L that becomes a strip. */
import { type Frac, type Num, add, div, equal, frac, toNumber } from '../maths/fraction.ts';
import { meeting, paths } from '../maths/peacock-and-snake.ts';
import type { Point } from '../maths/triangle.ts';
import { html as stacked, spoken, text } from './show.ts';

/** A number that never breaks between its whole part and its fraction. */
const html = (x: Num) => `<span style="white-space:nowrap">${stacked(x)}</span>`;

/** The choices. Every pair gives a meeting point with a small denominator, and the snake is always farther off than the pillar is high. */
export const pillars = [6, 9, 12, 15] as const, snakes = [18, 27] as const;

/** Where the hole is in the 400 by 356 drawing, and how long one cubit is drawn. */
export const X = 56, Y = 222, CUBIT = 296 / 27;

export const solve = (pillar: number, snake: number) => {
  const m = meeting(pillar, snake);
  if (!m) throw new RangeError(`no meeting for ${pillar} and ${snake}`);
  return m;
};

/** The point moves in whole cubits, or in the parts of a cubit that this pair needs. It starts well past the answer. */
export function steps(pillar: number, snake: number) {
  const parts = Number(solve(pillar, snake).meets.d);
  return { parts, max: snake * parts, start: ((snake * 2) / 3) * parts, words: parts === 1 ? '' : `Here the point moves in steps of ${text(frac(1, parts))} of a cubit.` };
}
/** The step that a dragged point stands for. */
export const stepAt = (x: number, parts: number) => Math.round(((x - X) / CUBIT) * parts);

export const cubits = (x: Num) => `${text(x)} ${equal(x, 1) ? 'cubit' : 'cubits'}`;
/** For words in HTML: a stacked fraction that doesn’t break, or a plain whole number. */
const mixed = (x: Num) => (add(x, 0).d === 1n ? text(x) : html(x));
const cubitsHtml = (x: Num) => `${mixed(x)} ${equal(x, 1) ? 'cubit' : 'cubits'}`;
export const cubitsSpoken = (x: Num) => `${spoken(x)} ${equal(x, 1) ? 'cubit' : 'cubits'}`;
export const setting = (pillar: number, snake: number) => `Pillar ${pillar} cubits high; snake ${snake} cubits from its hole. Drag the meeting point until both paths match.`;
/** The peacock's path, as "15" or "about 20.1". */
const flight = (p: { exact: Frac | null; tenths: bigint }) => (p.exact ? text(p.exact) : `about ${p.tenths / 10n}.${p.tenths % 10n}`);
const flightHtml = (p: { exact: Frac | null; tenths: bigint }) => (p.exact ? mixed(p.exact) : flight(p));
const flightSpoken = (p: { exact: Frac | null; tenths: bigint }) => (p.exact ? spoken(p.exact) : `about ${p.tenths / 10n}.${p.tenths % 10n}`);

export function sceneSpoken(pillar: number, snake: number, at: Num): string {
  const p = paths(pillar, snake, at);
  return `Pillar ${pillar} cubits tall, snake ${snake} cubits from the hole. Meeting point ${cubitsSpoken(at)} from the hole: snake goes ${cubitsSpoken(p.snake)}, peacock ${flightSpoken(p.peacock)} cubits.`;
}

export function guess(pillar: number, snake: number, at: Num, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const p = paths(pillar, snake, at);
  if (p.longer === 'neither') return { right: true, state: 'right', words: `✓ They meet! The snake and the peacock each go ${cubitsHtml(p.snake)}. Open Show the method below.` };
  if (idle) return { right: false, state: 'idle', words: `Starting at ${cubitsHtml(at)}: snake goes ${mixed(p.snake)}, peacock ${flightHtml(p.peacock)}. Drag the point to make them equal.` };
  const both = `The snake goes ${mixed(p.snake)} and the peacock ${flightHtml(p.peacock)}.`;
  return { right: false, state: 'wrong', words: `${both} ${p.longer === 'peacock' ? 'The snake’s path is shorter, so it slips past before the peacock lands. Try nearer the hole.' : 'The peacock’s path is shorter, so it lands before the snake arrives. Try farther from the hole.'}` };
}

const label = ([x, y]: Point, words: string, fill: string, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="15" font-weight="700" fill="${fill}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;
const line = ([x1, y1]: Point, [x2, y2]: Point, look: string) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${look}/>`;
const rect = (x: number, y: number, width: number, height: number, look: string) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" ${look}/>`;

/** About how wide some words are drawn. */
export const wide = (words: string, size = 15) => words.length * size * 0.56;
const BLUE = '#0f5670', RUST = '#983f10', INK = '#1a2436';

/** A line that measures a length, with its words in a gap in the middle. */
const span = (from: number, to: number, y: number, words: string, ink: string) => {
  const mid = (from + to) / 2, gap = wide(words) / 2 + 5, look = `stroke="${ink}" stroke-width="1.5"`;
  return line([from, y], [mid - gap, y], look) + line([mid + gap, y], [to, y], look) + label([mid, y + 5], words, ink);
};

/** The two paths to the point, the lengths along the ground, and the two bars that must come out equal. */
export function drawing(pillar: number, snake: number, at: Num) {
  const p = paths(pillar, snake, at);
  const top: Point = [X, Y - pillar * CUBIT], start: Point = [X + snake * CUBIT, Y], point: Point = [X + toNumber(at) * CUBIT, Y];
  const onGround = (from: number, to: number, words: string, fill: string) => (to - from > wide(words) + 8 ? label([(from + to) / 2, Y + 21], words, fill) : '');
  const bar = 7, long = toNumber(p.snake) * bar, slant = Math.sqrt(toNumber(p.peacock.square)) * bar;
  const row = (y: number, name: string, width: number, words: string, fill: string, ink: string) =>
    label([80, y + 14], name, ink, 'end') + rect(88, y, width, 18, `rx="3" fill="${fill}"`) + label([94 + width, y + 14], words, ink, 'start');
  const behind =
    rect(X - 9, top[1], 18, Y - top[1], 'fill="#c98f5a" stroke="#7a5230"') +
    rect(X - 5, top[1] + 8, 4, Y - top[1] - 8, 'fill="#e2b483"') +
    rect(X - 15, top[1], 30, 8, 'rx="2" fill="#a96f3f" stroke="#7a5230"') +
    label([X - 15, Math.max((Y + top[1]) / 2 + 20, top[1] + 62)], String(pillar), INK, 'end'); // below the tail
  const front =
    line(point, start, 'stroke="#b8501a" stroke-width="5" stroke-linecap="round"') +
    line(top, point, 'stroke="#17728c" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 7"') +
    onGround(X + 6, point[0], text(at), INK) + onGround(point[0], start[0], text(p.snake), RUST) +
    span(X, start[0], Y + 36, `${snake} cubits`, INK) + line([X, Y + 31], [X, Y + 41], `stroke="${INK}"`) + line([start[0], Y + 31], [start[0], Y + 41], `stroke="${INK}"`) +
    row(Y + 66, 'Snake', long, text(p.snake), '#b8501a', RUST) + row(Y + 96, 'Peacock', slant, flight(p.peacock), '#17728c', BLUE);
  return { top, start, point, behind, front };
}

/** Bhaskara's steps with his numbers, or yours. */
export function method(pillar: number, snake: number): string[] {
  const m = solve(pillar, snake);
  return [
    `Square the pillar: ${pillar} × ${pillar} = <b>${html(m.square)}</b>.`,
    `Divide by the snake’s distance: ${html(m.square)} ÷ ${snake} = <b>${html(m.quotient)}</b>.`,
    `Subtract that from the distance: ${snake} − ${html(m.quotient)} = <b>${html(m.remainder)}</b>.`,
    `Divide by 2: <b>${html(m.meets)}</b>. They meet ${html(m.meets)} cubits from the hole.`,
    `Check: the snake goes ${snake} − ${html(m.meets)} = <b>${html(m.path)}</b>. The peacock’s path is the square root of ${html(m.square)} + ${html(paths(0, snake, m.meets).peacock.square)}, which is also <b>${html(m.path)}</b>.`,
  ];
}

/** How many pictures the reason takes. */
export const PICTURES = 4;

/** The square of the path less the square of the ground part, cut and laid out as a strip as long as the snake's distance. */
export function reason(pillar: number, snake: number, at: number): { art: string; caption: string; height: number } {
  const m = solve(pillar, snake);
  const x = toNumber(m.meets), path = toNumber(m.path), gap = path - x;
  const k = 252 / snake, left = 54, up = 26;
  // The same height for all the pictures of a pair, so the buttons don't move.
  const height = Math.ceil(Math.max(up + path * k + 10, 60 + gap * k + 30, 150));
  const [ground, slant, thin] = [html(m.meets), html(m.path), html(m.quotient)];
  const [g, s, t] = [text(m.meets), text(m.path), text(m.quotient)];
  const A = 'fill="#f0b27e" stroke="var(--ink)"', B = 'fill="#f6d08a" stroke="var(--ink)"', C = 'fill="#dbe6f5" stroke="var(--ink)" stroke-dasharray="4 4"';
  if (at < 2) {
    // The L: a strip as long as the path along the top, and one as long as the ground part down the right side.
    const size = path * k, cut = x * k, w = gap * k;
    const whole = `<polygon points="${left},${up} ${left + size},${up} ${left + size},${up + size} ${left + cut},${up + size} ${left + cut},${up + w} ${left},${up + w}" ${A}/>`;
    const art =
      rect(left, up + w, cut, cut, C) +
      (at ? rect(left, up, size, w, A) + rect(left + cut, up + w, w, cut, B) : whole) +
      label([left + size / 2, up - 8], s, BLUE) + label([left + cut / 2, up + w + cut / 2 + 5], cut > 60 ? `${g} × ${g}` : g, INK) +
      label([left - 7, up + w / 2 + 5], t, RUST, 'end') + (at ? label([left + size + 7, up + w + cut / 2 + 5], g, INK, 'start') : label([left + size + 7, up + size / 2 + 5], s, BLUE, 'start'));
    return {
      art, height,
      caption: at
        ? `Cut the L into two strips. Both are ${thin} wide, the difference between ${slant} and ${ground}. One is ${slant} long and the other ${ground}.`
        : `The big square is ${slant} wide, like the peacock’s path. Take away a square as wide as the ground part, ${ground}. In a right triangle, what is left is the square of the upright. So the L covers <b>${html(m.square)}</b>, the square of the pillar.`,
    };
  }
  if (at === 2) {
    const w = gap * k, y = 60;
    return {
      height,
      art:
        rect(left, y, path * k, w, A) + rect(left + path * k, y, x * k, w, B) +
        label([left + (path * k) / 2, y - 8], s, BLUE) + label([left + (path + x / 2) * k, y - 8], g, INK) +
        label([left - 7, y + w / 2 + 5], t, RUST, 'end') +
        span(left, left + snake * k, y + w + 14, String(snake), INK),
      caption: `Lay them end to end. The strip is ${slant} + ${ground} long. The snake also goes ${slant}, so that is its whole distance, <b>${snake}</b>. The strip still covers ${html(m.square)}, so its width is ${html(m.square)} ÷ ${snake} = <b>${thin}</b>. You can find this before you know where they meet.`,
    };
  }
  const y = 60, d = gap * k, half = x * k;
  return {
    height,
    art:
      rect(left, y, d, 26, 'fill="#f0b27e" stroke="var(--ink)"') + rect(left + d, y, half, 26, 'fill="#b9d9e2" stroke="var(--ink)"') + rect(left + d + half, y, half, 26, 'fill="#dbe6f5" stroke="var(--ink)"') +
      label([left + d / 2, y - 8], t, RUST) + label([left + d + half / 2, y - 8], g, INK) + label([left + d + half * 1.5, y - 8], g, INK) +
      span(left, left + d + half, y + 44, `path ${s}`, BLUE) +
      span(left, left + snake * k, y + 72, String(snake), INK),
    caption: `So the path is ${thin} longer than the ground part. Take ${thin} from ${snake}, and two equal parts are left: ${html(m.remainder)}. Half of that is the ground part, <b>${ground}</b>.`,
  };
}

/** The slider's place as a distance from the hole. */
export const placeOf = (step: number, parts: number): Frac => div(step, parts);
