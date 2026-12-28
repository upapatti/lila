/** Two hidden numbers, entries 55 to 58: a strip to cut in two, and an L-shape of tiles between two squares. */
import { type Num, equal, frac, toNumber } from '../maths/fraction.ts';
import { border, concurrence, cut, dissimilar } from '../maths/sum-and-difference.ts';
import { html as stacked, text } from './show.ts';

type Point = readonly [number, number];
/** Keeps 6 and 1/2 on one line. */
const html = (x: Num) => `<span style="white-space:nowrap">${stacked(x)}</span>`;
/** For screen readers, which stumble over small fractions. */
const plain = (x: Num) => String(toNumber(x));

const GOLD = '#e8b75c', CLAY = '#d98a5b', GREEN = '#a9bf6b', CREAM = '#fbf1d8', GAP = '#8a7146';
const box = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${look}/>`;
const solid = (fill: string) => `fill="${fill}" stroke="var(--ink)" stroke-width="1.5"`;
const empty = `fill="none" stroke="${GAP}" stroke-width="1.5" stroke-dasharray="4 4"`;
const label = (x: number, y: number, words: string, anchor = 'middle', size = 15, fill = 'var(--ink)') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${words}</text>`;

// The strip

/** The cut moves in steps of one part of a unit out of `parts`. */
export interface Strip { total: number; apart: number; parts: 1 | 2; /** The first cut, counted in those steps. It is always wrong. */ start: number }
/** The first is Bhaskara's (56). The others are ours, and the last two have halves. */
export const strips: readonly Strip[] = [
  { total: 101, apart: 25, parts: 1, start: 20 },
  { total: 44, apart: 10, parts: 1, start: 35 },
  { total: 20, apart: 7, parts: 2, start: 8 },
  { total: 9, apart: 4, parts: 2, start: 7 },
];
/** The slider's last step. The first is 1. */
export const lastCut = (c: Strip) => c.total * c.parts - 1;
export const stripGoal = (c: Strip) => `This strip is ${c.total} long. Move the cut until one part is ${c.apart} longer than the other.${c.parts > 1 ? ' The cut can fall on a half.' : ''}`;

export const STRIP_HIGH = 232;
/** The left end of the strip, its length in the 400-wide drawing, and the height of the cut. */
const LEFT = 20, LONG = 360, CUT_Y = 62;
export const cutAt = (x: number, c: Strip) => Math.min(lastCut(c), Math.max(1, Math.round(((x - LEFT) / LONG) * c.total * c.parts)));

export function stripGuess(at: number, c: Strip, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const s = cut(c.total, frac(at, c.parts), c.apart), pair = `${html(s.first)} and ${html(s.second)}`;
  if (idle && s.close !== 'on') return { right: false, state: 'idle', words: `The parts are ${pair}: ${html(s.gap)} apart. The goal is ${c.apart} apart.` };
  const words = s.close === 'on' ? `That’s it. <b>${pair}</b> add up to ${c.total}, and they are ${c.apart} apart.`
    : equal(s.gap, 0) ? `Level. ${pair} are not apart at all, and they should be ${c.apart} apart.`
      : `${s.close === 'under' ? 'Too close' : 'Too far apart'}. ${pair} are ${html(s.gap)} apart, not ${c.apart}.`;
  return { right: s.close === 'on', state: s.close === 'on' ? 'right' : 'wrong', words };
}

/** The strip with its cut, and its two parts laid one under the other. */
export function stripDrawing(at: number, c: Strip) {
  const k = LONG / c.total, s = cut(c.total, frac(at, c.parts), c.apart);
  const a = toNumber(s.first) * k, b = toNumber(s.second) * k, short = Math.min(a, b), long = Math.max(a, b);
  const rows = [110, 148] as const, high = 30, row = a <= b ? rows[0] : rows[1];
  const from = LEFT + short, to = LEFT + long, wanted = from + c.apart * k;
  let art = `<path d="M${LEFT} 40v-7H${LEFT + LONG}v7" fill="none" stroke="var(--soft)" stroke-width="1.5"/>${label(200, 26, `${c.total} in all`)}`;
  art += box(LEFT, 46, a, 32, solid(GOLD)) + box(LEFT + a, 46, b, 32, solid(CLAY));
  art += box(LEFT, rows[0], a, high, solid(GOLD)) + box(LEFT, rows[1], b, high, solid(CLAY));
  if (long > short) art += box(from, row, long - short, high, empty);
  // Where the longer part should end.
  art += `<path d="M${wanted} 102V192M${from} 186v6H${wanted}" fill="none" stroke="var(--mark)" stroke-width="2.5"/>`;
  art += label((from + wanted) / 2, 211, `${c.apart} wanted`, 'middle', 15, 'var(--mark-ink)');
  art += label(LEFT + 8, rows[0] + 21, text(s.first), 'start') + label(LEFT + 8, rows[1] + 21, text(s.second), 'start');
  const wide = long - short > 56;
  art += label(wide ? (from + to) / 2 : to + 9, row + 21, text(s.gap), wide ? 'middle' : 'start', 15, 'var(--soft)');
  return { art, cut: [LEFT + a, CUT_Y] as Point, first: text(s.first), second: text(s.second), spoken: `${plain(s.first)} and ${plain(s.second)}, ${plain(s.gap)} apart` };
}

export const LEVEL_STEPS = 4, LEVEL_HIGH = 122;

/** Why the rule works: make the two parts level, by adding to the shorter or by cutting the longer. */
export function level(c: Strip, step: number): { art: string; caption: string } {
  const p = concurrence(c.total, c.apart)!, x = 20, k = 236 / toNumber(p.larger);
  const long = toNumber(p.larger) * k, short = toNumber(p.smaller) * k, gap = long - short, top = 10, under = 46, h = 30;
  const larger = html(p.larger), smaller = html(p.smaller);
  const cutOff = step === 2, name = (words: string, y: number) => label(x + 8, y + 21, words, 'start');
  let art = box(x, top, cutOff ? short : long, h, solid(CLAY)) + box(x, under, short, h, solid(GOLD));
  if (cutOff) art += box(x + short, top, gap, h, empty) + label(x + short + gap / 2, top + 21, `− ${c.apart}`);
  else art += box(x + short, under, gap, h, step === 1 ? solid(GREEN) : empty) + label(x + short + gap / 2, under + 21, step === 1 ? `+ ${c.apart}` : String(c.apart));
  art += name(step === 3 ? text(p.larger) : cutOff ? text(p.smaller) : 'longer', top) + name(step > 1 ? text(p.smaller) : 'shorter', under);
  if (step === 1) art += label(x + long + 8, top + 21, text(p.larger), 'start') + label(x + long + 8, under + 21, text(p.larger), 'start');
  art += label(x + long / 2, 104, [`${c.total} in all`, `${c.total} + ${c.apart} = ${text(p.more)}`, `${c.total} − ${c.apart} = ${text(p.less)}`, `${text(p.larger)} + ${text(p.smaller)} = ${c.total}`][step]!);
  const caption = [
    `<b>Line up the two parts.</b> Together they total ${c.total}, and the longer sticks out by <b>${c.apart}</b>.`,
    `<b>Add ${c.apart} to the shorter part.</b> Both now match the longer: ${c.total} + ${c.apart} = <b>${html(p.more)}</b>, so the longer part is half of that: <b>${larger}</b>.`,
    `<b>Or cut ${c.apart} off the longer part.</b> Both now match the shorter: ${c.total} − ${c.apart} = <b>${html(p.less)}</b>, so the shorter part is half of that: <b>${smaller}</b>.`,
    `<b>Check both numbers.</b> ${larger} + ${smaller} = ${c.total}, and ${larger} − ${smaller} = ${c.apart}.`,
  ][step]!;
  return { art, caption };
}

// The L-shape

/** Two squares. The side of the smaller moves from `low` to `high`, in steps of one part of a unit out of `parts`. */
export interface Corner { apart: number; squares: number; parts: 1 | 2; low: number; high: number; start: number }
/** The first is Bhaskara's (58). The second is the example in Vija-ganita 148, 7 and 5. The third is ours, with halves. */
export const corners: readonly Corner[] = [
  { apart: 8, squares: 400, parts: 1, low: 8, high: 27, start: 10 },
  { apart: 2, squares: 24, parts: 1, low: 2, high: 8, start: 3 },
  { apart: 3, squares: 36, parts: 2, low: 5, high: 16, start: 14 },
];
export const cornerGoal = (c: Corner) => `The sides of the two squares are the two numbers, ${c.apart} apart. Drag the corner until the L-shape, the difference of the squares, holds ${c.squares} tiles.${c.parts > 1 ? ' The sides can end in a half, and two half tiles count as one.' : ''}`;

export const CORNER_HIGH = 244;
const CX = 44, CY = 30, ROOM = 196;
const scale = (c: Corner) => ROOM / (c.high / c.parts + c.apart);
/** The step that a dragged corner stands for. */
export const cornerAt = (x: number, y: number, c: Corner) =>
  Math.min(c.high, Math.max(c.low, Math.round(((x - CX + y - CY) / 2 / scale(c) - c.apart) * c.parts)));

export function cornerGuess(at: number, c: Corner, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const s = frac(at, c.parts), b = border(s, c.apart, c.squares);
  const sums = `${html(b.larger)} × ${html(b.larger)} is ${html(b.large)}, and ${html(s)} × ${html(s)} is ${html(b.small)}.`;
  if (idle && b.close !== 'on') return { right: false, state: 'idle', words: `${sums} The L-shape holds ${html(b.left)} tiles. The goal is ${c.squares}.` };
  return {
    right: b.close === 'on',
    state: b.close === 'on' ? 'right' : 'wrong',
    words: b.close === 'on' ? `That’s it: <b>${html(s)} and ${html(b.larger)}</b>. ${sums} The L-shape holds ${html(b.left)}.`
      : `${b.close === 'under' ? 'Too few' : 'Too many'} tiles. ${sums} That leaves ${html(b.left)}, not ${c.squares}. Try ${b.close === 'under' ? 'larger' : 'smaller'} squares.`,
  };
}

/** Lines between the tiles of a block that is w by h units, counted from its top left corner. */
function tiles(x: number, y: number, w: number, h: number, k: number): string {
  let d = '';
  for (let i = 1; i < w; i++) d += `M${x + i * k} ${y}v${h * k}`;
  for (let j = 1; j < h; j++) d += `M${x} ${y + j * k}h${w * k}`;
  return `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="0.7" opacity="0.4"/>`;
}

export function cornerDrawing(at: number, c: Corner) {
  const s = frac(at, c.parts), b = border(s, c.apart, c.squares), k = scale(c);
  const small = toNumber(s), large = toNumber(b.larger), side = large * k, wide = c.apart * k;
  let art = box(CX, CY, side, side, solid(GOLD));
  art += tiles(CX, CY, large, c.apart, k) + tiles(CX, CY + wide, c.apart, small, k);
  art += box(CX + wide, CY + wide, small * k, small * k, solid(CREAM));
  art += label(CX + side / 2, 21, text(b.larger)) + label(CX - 8, CY + wide / 2 + 5, String(c.apart), 'end');
  art += label(CX + wide + (small * k) / 2, CY + wide + (small * k) / 2 + 5, text(s));
  art += label(326, 72, 'The L-shape holds', 'middle', 14) + label(326, 106, text(b.left), 'middle', 30);
  art += label(326, 148, 'It should hold', 'middle', 14, 'var(--mark-ink)') + label(326, 182, String(c.squares), 'middle', 30, 'var(--mark-ink)');
  return { art, corner: [CX + side, CY + side] as Point, small: text(s), large: text(b.larger), spoken: `${plain(s)} and ${plain(b.larger)}, ${plain(b.left)} tiles` };
}

export const UNFOLD_STEPS = 4;
const unfoldScale = (c: Corner) => 270 / toNumber(dissimilar(c.apart, c.squares)!.sum);
/** The height of the unfolding, enough for the larger square. */
export const unfoldHigh = (c: Corner) => Math.ceil(28 + toNumber(dissimilar(c.apart, c.squares)!.larger) * unfoldScale(c) + 8);

/** The L-shape cut in two and laid out as one rectangle, then the first rule. Both shapes are in Vija-ganita 148. The cut between them is ours. */
export function unfold(c: Corner, step: number): { art: string; caption: string } {
  const p = dissimilar(c.apart, c.squares)!, k = unfoldScale(c), x = 34, y = 28;
  const L = toNumber(p.larger), S = toNumber(p.smaller), long = L * k, short = S * k, wide = c.apart * k;
  const larger = html(p.larger), smaller = html(p.smaller), sum = html(p.sum), done = step === 3;
  let art = label(x - 7, y + wide / 2 + 5, String(c.apart), 'end');
  if (step === 0) {
    art += box(x, y, long, wide, solid(CLAY)) + tiles(x, y, L, c.apart, k) + box(x, y + wide, wide, short, solid(GOLD)) + tiles(x, y + wide, c.apart, S, k);
    art += box(x + wide, y + wide, short, short, solid(CREAM));
    art += label(x + long / 2, y - 9, 'larger') + label(x + wide + short / 2, y + wide + short / 2 + 5, 'smaller');
  } else {
    art += box(x, y, long, wide, solid(CLAY)) + tiles(x, y, L, c.apart, k) + box(x + long, y, short, wide, solid(GOLD)) + tiles(x + long, y, S, c.apart, k);
    if (step === 1) art += box(x, y + wide, wide, short, empty) + label(x + long / 2, y - 9, 'larger') + label(x + long + short / 2, y - 9, 'smaller');
    else art += label(x + (long + short) / 2, y - 9, text(p.sum));
    art += label(x + (long + short) / 2, y + wide / 2 + 5, String(c.squares));
    if (done) {
      const a = y + wide + 14, b = a + 28;
      art += box(x, a, long, 24, solid(CLAY)) + box(x, b, short, 24, solid(GOLD)) + box(x + short, b, wide, 24, empty);
      art += label(x + 8, a + 17, text(p.larger), 'start') + label(x + 8, b + 17, text(p.smaller), 'start') + label(x + short + wide / 2, b + 17, String(c.apart));
    }
  }
  const caption = [
    `<b>Remove the smaller square.</b> The L-shaped border holds <b>${c.squares}</b> tiles and is ${c.apart} wide all along.`,
    `<b>Unfold into a rectangle.</b> Lay the two arms end to end: length equals the <b>sum</b> of both numbers, width stays ${c.apart}.`,
    `<b>Divide area by width.</b> ${c.squares} ÷ ${c.apart} = <b>${sum}</b> — the sum of the two numbers.`,
    `<b>Finish with rule 1.</b> ${sum} + ${c.apart} = ${html(p.more)}, and half is <b>${larger}</b>. ${sum} − ${c.apart} = ${html(p.less)}, and half is <b>${smaller}</b>.`,
  ][step]!;
  return { art, caption };
}
