/** Entries 201 to 205: a wheel to roll, a circle to cut into slices, and the ball. Words and drawings. */
import { type Frac, div, frac, toNumber } from '../maths/fraction.ts';
import { measures, oblong, roundOf } from '../maths/circle-and-ball.ts';
import { html, spoken, text } from './show.ts';

type Point = readonly [number, number];
const CLAY = '#d58a5c', GOLD = '#f0cf7c', INK = 'var(--ink)', PAINT = '#b8401c', WOOD = '#a87648';

const label = (x: number, y: number, words: string, anchor = 'middle', size = 15, fill = INK) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${words}</text>`;
const line = (a: Point, b: Point, look: string) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${look}/>`;
const list = (points: readonly Point[]) => points.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');
const shape = (points: readonly Point[], look: string) => `<polygon points="${list(points)}" ${look}/>`;
const nowrap = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
/** A measured length on the level, with a bar at each end. */
const span = (x1: number, x2: number, y: number) => line([x1, y], [x2, y], `stroke="${INK}" stroke-width="1.5"`) + [x1, x2].map((x) => line([x, y - 5], [x, y + 5], `stroke="${INK}" stroke-width="1.5"`)).join('');

// The wheel

/** Bhaskara's wheel, 7 across (202), and one of ours, half as wide. */
export const wheels: readonly Frac[] = [frac(7), frac(7, 2)];
/** The places for the flag, counted from where the mark starts. */
export const FLAG = { min: 4, max: 27, start: 14 } as const;
export const rollGoal = (across: Frac) => `The painted rim of this wheel is wet, and the wheel is ${html(across)} across. How far does it roll in one turn? Put the flag where you think it stops, then roll it.`;
export const flagWords = (flag: number) => `${flag} from the start`;
export type Rolling = 'before' | 'rolling' | 'done';

export function rollSpoken(flag: number, state: Rolling, across: Frac): string {
  const base = `Wheel ${spoken(across)} across, flag at ${flag} from the start.`;
  if (state === 'before') return `${base} Wheel has not rolled yet.`;
  if (state === 'rolling') return `${base} Wheel is rolling.`;
  const stop = roundOf(across, 'rough'), gap = flag - toNumber(stop);
  return `${base} Paint ends ${gap === 0 ? 'at the flag' : gap < 0 ? 'beyond the flag' : 'before the flag'}, about ${spoken(stop)} from the start.`;
}

export function rollGuess(flag: number, state: Rolling, across: Frac): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  if (state === 'before') return { right: false, state: 'idle', words: 'The ground is marked in ones. Each light or dark band is one diameter wide. Set the flag, then roll the wheel.' };
  if (state === 'rolling') return { right: false, state: 'idle', words: 'Rolling. The rim leaves its paint on the ground.' };
  const stop = roundOf(across, 'rough'), gap = flag - toNumber(stop);
  if (gap) return { right: false, state: 'wrong', words: `One turn, and the paint ends ${gap < 0 ? 'beyond' : 'before'} your flag. Move the flag ${gap < 0 ? 'right' : 'left'} to the end of the paint.` };
  return { right: true, state: 'right', words: `✓ One turn is about <b>${html(stop)}</b>: three times the way across, plus a seventh more (everyday rule). Bhāskara’s closer rule gives <b>${html(roundOf(across, 'close'))}</b>.` };
}

export const ROLL = { x: 0, y: 0, w: 400, h: 196 };
const ROAD = 128, X0 = 50, UNIT = 12.5;
/** The place of the flag for a point dragged in the drawing. */
export const flagAt = (px: number) => Math.min(FLAG.max, Math.max(FLAG.min, Math.round((px - X0) / UNIT)));

/** The wheel after `turn` of one full turn, from 0 to 1. The rim still to be unrolled is painted, and so is the ground behind it. */
export function rollDrawing(flag: number, turn: number, across: Frac) {
  const d = toNumber(across), r = (d / 2) * UNIT, gone = Math.PI * d * turn * UNIT, x = X0 + gone, y = ROAD - r, angle = 2 * Math.PI * turn;
  /** A point on the wheel, by its angle clockwise from the bottom. */
  const on = (a: number, far = r): Point => [x - Math.sin(a) * far, y + Math.cos(a) * far];
  let art = `<rect x="0" y="${ROAD}" width="400" height="14" fill="#d9b48a"/>`;
  for (let i = 0; i * d * UNIT + X0 < 400; i++) {
    const from = X0 + i * d * UNIT;
    art += `<rect x="${from}" y="${ROAD}" width="${Math.min(d * UNIT, 400 - from)}" height="14" fill="${i % 2 ? '#d9b48a' : '#f6e3c2'}"/>`;
  }
  for (let u = 0; u <= 28; u++) art += line([X0 + u * UNIT, ROAD + (u ? 8 : 0)], [X0 + u * UNIT, ROAD + 14], `stroke="#7a5a44" stroke-width="${u ? 1 : 2}"`);
  art += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fbf1da" stroke="none"/>`;
  for (let i = 0; i < 4; i++) art += line(on(angle + (i * Math.PI) / 4, r - 3), on(angle + (i * Math.PI) / 4 + Math.PI, r - 3), `stroke="${WOOD}" stroke-width="3"`);
  art += `<circle cx="${x}" cy="${y}" r="${r - 3}" fill="none" stroke="${WOOD}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${r / 6}" fill="${WOOD}"/>`;
  // Clockwise from the bottom, the rim up to the mark has been on the ground. The rest still has its paint.
  if (turn < 1) {
    const rest: Point[] = Array.from({ length: 49 }, (_, i) => on(angle + ((2 * Math.PI - angle) * i) / 48, r - 1.5));
    art += `<polyline points="${list(rest)}" fill="none" stroke="${PAINT}" stroke-width="4"/>`;
  }
  if (turn > 0) art += line([X0, ROAD], [x, ROAD], `stroke="${PAINT}" stroke-width="5"`);
  const mark = on(angle, r - 3);
  art += `<circle cx="${mark[0]}" cy="${mark[1]}" r="6" fill="${PAINT}" stroke="#fff" stroke-width="1.5"/>`;
  const top = y - r - 12;
  art += span(x - r, x + r, top) + label(x, top - 7, text(across), 'middle', 15);
  const f = X0 + flag * UNIT;
  art += label(X0, ROAD + 32, 'start', 'middle', 13);
  art += line([f, ROAD], [f, ROAD + 46], `stroke="${INK}" stroke-width="2"`) + shape([[f, ROAD + 18], [f - 24, ROAD + 25], [f, ROAD + 32]], 'fill="var(--mark)"');
  // Beside the handle, clear of its arrows.
  const near = flag > 24 ? -1 : 1;
  art += label(f + near * 27, ROAD + 52, String(flag), near < 0 ? 'end' : 'start', 17);
  return { art, handle: [f, ROAD + 46] as const, end: x, flag: f };
}

// The slices

/** The circle of the pictures, 7 across. */
const ACROSS = 7, half = oblong(ACROSS, 'rough'), fine = oblong(ACROSS, 'close'), round = roundOf(ACROSS, 'rough');
/** How many slices each place of the slider makes. Always even, so that the two halves of the circle get the same number. */
export const COUNTS = [4, 6, 8, 12, 16, 24, 32, 48, 64] as const;
export const FIRST = 2;
export const answers = ['The way across', 'Half the way round', 'The whole way round'] as const;
const RIGHT = 1;

export const sliceGoal = 'Cut the circle into thinner slices pointing down and up in turn. They approach a rectangle—how long is its long side?';

export function sliceSpoken(n: number, answer: number | null): string {
  return `Circle of diameter 7 cut into ${n} slices laid out in two interlocking rows.${answer === RIGHT ? ` Matches a rectangle ${spoken(half.short)} by ${spoken(half.long)}.` : ''}`;
}

const look = (n: number) => n <= 8 ? 'The long sides are bumpy and the ends lean.' : n <= 24 ? 'The bumps are getting small.' : 'The long sides look almost straight, and the ends almost upright.';
export function sliceGuess(n: number, answer: number | null): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  if (answer === null) return { right: false, state: 'idle', words: `${n} slices. ${look(n)} Now choose how long the long side is.` };
  if (answer === RIGHT) return { right: true, state: 'right', words: `✓ Yes! The rectangle is <b>${html(half.short)}</b> by <b>${html(half.long)}</b>: half the diameter, and half the way round. ${n <= 24 ? 'Try thinner slices to match the dashed rectangle.' : 'The slices nearly fill the dashed rectangle.'}` };
  return { right: false, state: 'wrong', words: answer === 0 ? 'No. Compare it with the circle above. The long side is more than the diameter.' : 'No. The whole rim is in the picture, but split between top and bottom. Look at the two colours.' };
}

/** One slice: its point, then its piece of the rim. `aim` is the way it faces, clockwise from straight up. */
export function slice(point: Point, aim: number, n: number, r: number): Point[] {
  const parts = Math.max(2, Math.ceil(48 / n)), wide = (2 * Math.PI) / n;
  return [point, ...Array.from({ length: parts + 1 }, (_, i): Point => {
    const a = aim - wide / 2 + (wide * i) / parts;
    return [point[0] + Math.sin(a) * r, point[1] - Math.cos(a) * r];
  })];
}
const thin = (n: number) => `stroke="#5d3a22" stroke-width="${n > 32 ? 0.6 : n > 12 ? 0.9 : 1.3}" stroke-linejoin="round"`;
/** Where each slice of the circle lies: the upper half first, from the left, then the lower half. */
export const circleSlices = (centre: Point, n: number, r: number, apart = 0) => Array.from({ length: n }, (_, i) => {
  const upper = i < n / 2, at: Point = [centre[0], centre[1] + (upper ? -apart : apart)];
  return { upper, points: slice(at, -Math.PI / 2 + (Math.PI / n) * (2 * i + 1), n, r) };
});
/** The same slices with the rim of each half opened out. `apart` is the room between the rows, and at 0 they fit together. */
export function rowSlices(middle: Point, n: number, r: number, apart = 0) {
  const chord = 2 * r * Math.sin(Math.PI / n), high = r * Math.cos(Math.PI / n), each = n / 2;
  const first = middle[0] - (each * chord) / 2 + chord / 4;
  return Array.from({ length: n }, (_, i) => {
    const upper = i < each, j = i % each;
    // The upper half keeps its rim on top. Its points hang down between the points of the lower half.
    return upper
      ? { upper, points: slice([first + j * chord, middle[1] + high / 2 - apart / 2], 0, n, r) }
      : { upper, points: slice([first + (j + 0.5) * chord, middle[1] - high / 2 + apart / 2], Math.PI, n, r) };
  });
}
const paint = (slices: { upper: boolean; points: Point[] }[], n: number) => slices.map((s) => shape(s.points, `fill="${s.upper ? CLAY : GOLD}" ${thin(n)}`)).join('');

export const CUT = { x: 0, y: 0, w: 400, h: 352 };
export function sliceDrawing(n: number, answer: number | null): string {
  const unit = 26, r = 3.5 * unit, centre: Point = [200, 118], middle: Point = [200, 274], solved = answer === RIGHT;
  const wide = Math.PI * r;
  let art = span(200 - r, 200 + r, 18) + `<rect x="184" y="8" width="32" height="20" fill="var(--sky)"/>` + label(200, 23, '7');
  art += paint(circleSlices(centre, n, r), n) + paint(rowSlices(middle, n, r), n);
  art += label(12, 78, 'upper half', 'start', 14) + label(12, 170, 'lower half', 'start', 14) + label(388, 118, `${n} slices`, 'end', 15);
  if (solved) art += `<rect x="${200 - wide / 2}" y="${274 - r / 2}" width="${wide}" height="${r}" fill="none" stroke="${PAINT}" stroke-width="2.5" stroke-dasharray="7 5"/>`;
  const y = 340;
  art += span(200 - wide / 2, 200 + wide / 2, y) + `<rect x="${solved ? 180 : 186}" y="${y - 10}" width="${solved ? 40 : 28}" height="20" fill="var(--sky)"/>` + label(200, y + 6, solved ? text(half.long) : '?', 'middle', 17);
  return art;
}

export const STEPS = 4, ROOM = { x: 0, y: 0, w: 320, h: 244 };
/** Note 3 to 203 in pictures, with Bhaskara's circle in place of the note's. */
export function method(n: number, step: number): { art: string; caption: string } {
  const unit = 22, r = 3.5 * unit, long = text(half.long), wide = Math.PI * r;
  const captions = [
    `Cut the circle into two halves, and each half into the same number of slices. The whole way round is about ${html(round)}, so each half has <b>${html(half.long)}</b> of the rim.`,
    `Open each half until its rim is nearly a straight line. No rim is lost, so each row is still about ${html(half.long)} long. A slice reaches from the rim to the centre, so each row is half the way across: <b>${html(half.short)}</b>.`,
    `Slide the rows together. The gaps are nearly the same shape as the slices, so the points of one row fill the gaps of the other. Nothing is added or lost, so this shape has the same area as the circle. The thinner the slices, the closer it comes to the dashed rectangle.`,
    `Now multiply the sides: ${nowrap(`${html(half.short)} × ${html(half.long)} = <b>${html(half.area)}</b>`)} squares. Half of one times half of the other is a quarter of both together. So the rule takes a quarter of the way across, times the way round. With the closer number it gives <b>${html(fine.area)}</b>.`,
  ];
  let art: string;
  if (step === 0) art = paint(circleSlices([160, 122], n, r, 10), n) + label(160, 18, `rim ${long}`) + label(160, 238, `rim ${long}`);
  else if (step === 1) {
    const rows = 2 * r + 12;
    // Each row stands clear of the other: the room between them is one row and a little more.
    art = paint(rowSlices([160, 122], n, r, rows - r * Math.cos(Math.PI / n)), n) + label(160, 18, long) + label(160, 238, long) + label(4, 78, text(half.short), 'start') + label(316, 178, text(half.short), 'end');
  } else {
    const at = 118, x = 160 - wide / 2, y = at - r / 2;
    art = paint(rowSlices([160, at], n, r), n);
    if (step === 3) {
      art = `<rect x="${x}" y="${y}" width="${wide}" height="${r}" fill="#f7dfae"/>`;
      const w = wide / toNumber(half.long);
      for (let i = 1; i < 11; i++) art += line([x + i * w, y], [x + i * w, y + r], 'stroke="#a87648" stroke-width="1"');
      for (let i = 1; i < 4; i++) art += line([x, y + i * unit], [x + wide, y + i * unit], 'stroke="#a87648" stroke-width="1"');
    }
    art += `<rect x="${x}" y="${y}" width="${wide}" height="${r}" fill="none" stroke="${PAINT}" stroke-width="2.5"${step === 3 ? '' : ' stroke-dasharray="7 5"'}/>`;
    art += span(x, x + wide, y + r + 34) + label(160, y + r + 54, `${long}, half the way round`) + label(160, y - 32, `${text(half.short)} high, half the way across`);
  }
  return { art, caption: captions[step]! };
}

// The ball

export const BALL = { x: 0, y: 0, w: 400, h: 150 };
/** Left, the net of a ball beside four circles. Right, one of the needles that fill it. */
export function ballDrawing(): string {
  const ball = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" stroke="#5d3a22" stroke-width="2"/>`;
  const net = [0.35, 0.75].map((k) => `<ellipse cx="36" cy="64" rx="${23 * k}" ry="23" fill="none" stroke="#5d3a22"/><ellipse cx="36" cy="64" rx="23" ry="${23 * k}" fill="none" stroke="#5d3a22"/>`).join('');
  let art = ball(36, 64, 23) + net + label(80, 71, '=', 'middle', 22);
  for (const x of [124, 174]) for (const y of [39, 89]) art += `<circle cx="${x}" cy="${y}" r="23" fill="${CLAY}" stroke="#5d3a22" stroke-width="2"/>`;
  art += ball(332, 62, 46) + shape([[332, 62], [371, 38], [377, 52]], `fill="${PAINT}" stroke="#5d3a22"`) + `<circle cx="332" cy="62" r="2.5" fill="${INK}"/>`;
  return art + label(105, 136, 'net: four circles', 'middle', 14) + label(332, 136, 'one needle', 'middle', 14);
}
export const ballWords = `The net round the ball covers as much as four circles of the same width. One thin needle runs from the skin of the ball to its centre, ${text(div(ACROSS, 2))} deep.`;

/** The sums for 7 across, in the closer and the rough way. */
export const table = (['close', 'rough'] as const).map((by) => measures(ACROSS, by));
export const rows = [['Round the circle', 'round'], ['Inside the circle', 'area'], ['Net round the ball', 'net'], ['Inside the ball', 'ball']] as const;
