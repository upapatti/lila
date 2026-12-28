/** The lotus in the lake, entries 151 to 153: the lake whose depth is guessed, and the squares that give the rule. */
import { type Frac, frac, toNumber } from '../maths/fraction.ts';
import { judge, lotus, reach } from '../maths/lotus.ts';
import { html, spoken, text } from './show.ts';

export interface Lake { above: Frac; side: Frac; /** The guess it opens on, in quarters of a cubit, well away from the answer. */ first: number }
/** Bhaskara's lotus, then three of ours whose depths are also whole quarters. */
export const lakes: readonly Lake[] = [
  { above: frac(1, 2), side: frac(2), first: 6 },
  { above: frac(1, 2), side: frac(3, 2), first: 16 },
  { above: frac(1), side: frac(3), first: 7 },
  { above: frac(1), side: frac(2), first: 14 },
];

/** The depth is guessed in quarters of a cubit. */
export const LEAST = 3, MOST = 18;
export const SIZE = { x: 0, y: 0, w: 400, h: 358 };
/** The water line, where the lotus stands, where the bed is dragged, and one cubit. */
export const WATER = 100, STANDS = 120, HOLD = 318, CUBIT = 52;

const depthOf = (quarters: number) => frac(quarters, 4);
const cubits = (x: Frac) => `${html(x)} ${x.n <= x.d ? 'cubit' : 'cubits'}`;
export const depthWords = (quarters: number) => `${text(depthOf(quarters))} ${quarters <= 4 ? 'cubit' : 'cubits'}`;
export const depthSpoken = (quarters: number) => `${spoken(depthOf(quarters))} ${quarters <= 4 ? 'cubit' : 'cubits'}`;
export const setting = ({ above, side }: Lake) => `Lotus ${text(above)} cubit above water, flag ${text(side)} cubits away. Drag the bed until the bud slips under at the flag.`;
/** The depth that a dragged bed stands for. */
export const quartersAt = (y: number) => Math.min(MOST, Math.max(LEAST, Math.round(((y - WATER) / CUBIT) * 4)));

/** Where the lotus goes under. A root that is not a fraction is given as about so many hundredths. */
const away = (quarters: number, above: Frac, write: (x: Frac) => string) => {
  const r = reach(depthOf(quarters), above);
  return r.exact ? write(r.exact) : `about ${(r.hundredths / 100).toFixed(2)}`;
};

export function sceneSpoken(quarters: number, { above, side }: Lake): string {
  const d = depthOf(quarters), r = reach(d, above);
  const unit = r.exact && r.exact.n <= r.exact.d ? 'cubit' : 'cubits';
  return `Lotus ${spoken(above)} cubit above water, flag ${spoken(side)} cubits away. Trying depth ${depthSpoken(quarters)}: lotus goes under ${away(quarters, above, spoken)} ${unit} away.`;
}

export function guess(quarters: number, { above, side }: Lake, idle = false): { right: boolean; words: string; state: 'idle' | 'wrong' | 'right' } {
  const d = depthOf(quarters), j = judge(d, above, side), at = away(quarters, above, html);
  const exact = reach(d, above).exact, unit = exact && exact.n <= exact.d ? 'cubit' : 'cubits';
  if (j === 'exact') {
    return { right: true, state: 'right', words: `✓ The lotus goes under at the flag. The water is <b>${cubits(d)}</b> deep. Open Show the method below.` };
  }
  if (idle) {
    return { right: false, state: 'idle', words: `Starting at ${html(d)} deep, the lotus goes under ${at} ${unit} away. Drag the bed to hit the flag.` };
  }
  return {
    right: false,
    state: 'wrong',
    words: j === 'shallow'
      ? `Too shallow. The lotus goes under ${at} ${unit} away, before the flag. Try deeper.`
      : `Too deep. The lotus goes under ${at} ${unit} away, past the flag. Try shallower.`,
  };
}

const halo = 'stroke="#fff" stroke-width="4" paint-order="stroke" font-weight="700"';
const measure = (x1: number, y1: number, x2: number, y2: number, colour: string) => {
  const [a, b] = x1 === x2 ? [4, 0] : [0, 4];
  return [[x1, y1, x2, y2], [x1 - a, y1 - b, x1 + a, y1 + b], [x2 - a, y2 - b, x2 + a, y2 + b]]
    .map(([p, q, r, s]) => `<line x1="${p}" y1="${q}" x2="${r}" y2="${s}" stroke="${colour}" stroke-width="2"/>`).join('');
};

/** A stalk from the bed to the tip, with the bud at its end. The tip of the bud is the tip of the lotus. */
function flower(bed: number, tip: readonly [number, number]) {
  const turn = (Math.atan2(tip[0] - STANDS, bed - tip[1]) * 180) / Math.PI;
  return `<line x1="${STANDS}" y1="${bed}" x2="${tip[0]}" y2="${tip[1]}" stroke="#4c8a4e" stroke-width="5" stroke-linecap="round"/>`
    + `<g transform="translate(${tip[0]},${tip[1]}) rotate(${turn})"><path d="M0 26C-13 22-13 10-7 3-4 8-1 16 0 26ZM0 26C13 22 13 10 7 3 4 8 1 16 0 26Z" fill="#d9648c"/><path d="M0 26C-9 18-7 8 0 0 7 8 9 18 0 26Z" fill="#f7b3c8"/><path d="M-8 22Q0 31 8 22 5 29 0 30-5 29-8 22Z" fill="#4c8a4e"/></g>`;
}

/** The lake in section. The bed follows the guess, and the leaning lotus shows where that depth would take it under. */
export function drawing(quarters: number, { above, side }: Lake) {
  const depth = depthOf(quarters), up = toNumber(above) * CUBIT;
  const bed = WATER + toNumber(depth) * CUBIT, flag = STANDS + toNumber(side) * CUBIT;
  const under = STANDS + Math.sqrt(toNumber(reach(depth, above).squared)) * CUBIT;
  const top = WATER - up, long = bed - top, line = top - 16, left = STANDS - 26;
  const right = judge(depth, above, side) === 'exact';
  const art = `<rect x="0" y="${bed}" width="400" height="${SIZE.h - bed}" fill="#b98f62"/><rect x="0" y="${bed}" width="400" height="5" fill="#8f6a42"/>`
    + `<g opacity=".5">${flower(bed, [STANDS, top])}</g>`
    + `<path d="M${STANDS} ${top}A${long} ${long} 0 0 1 ${under} ${WATER}" fill="none" stroke="#8d2f4f" stroke-width="2" stroke-dasharray="3 5"/>`
    + flower(bed, [under, WATER])
    + measure(STANDS, line, flag, line, '#8f4513')
    + `<line x1="${flag}" y1="${line}" x2="${flag}" y2="${WATER + 8}" stroke="#8f4513" stroke-width="3"/><polygon points="${flag},${line} ${flag + 20},${line + 7} ${flag},${line + 14}" fill="${right ? '#2f7d4f' : '#c4682a'}"/>`
    + measure(left, top, left, WATER - 1, '#8d2f4f') + measure(left, WATER + 1, left, bed, '#17586b')
    + `<circle cx="${under}" cy="${WATER}" r="4" fill="#8d2f4f" stroke="#fff"/>`
    + `<text x="${(STANDS + flag) / 2}" y="${line - 7}" text-anchor="middle" font-size="15" fill="#7a3a0f" ${halo}>${text(side)} away</text>`
    + `<text x="${left - 8}" y="${WATER - up / 2 + 5}" text-anchor="end" font-size="15" fill="#8d2f4f" ${halo}>${text(above)} above</text>`
    + `<text x="${left - 8}" y="${(WATER + bed) / 2 + 6}" text-anchor="end" font-size="15" fill="#17586b" ${halo}>${text(depth)} deep</text>`
    + `<text x="${under + 12}" y="${WATER + 24}" font-size="15" fill="#8d2f4f" ${halo}>${away(quarters, above, text)}</text>`;
  return { art, handle: [HOLD, bed] as const, under, flag, bed };
}

/** The rule of 151 in four steps. The square of the side is what the square of the stalk has over the square of the depth. */
export function method({ above, side }: Lake): { view: string; steps: { art: string; caption: string }[] } {
  const l = lotus(above, side);
  if (!l) throw new RangeError('this lake has no depth');
  const [d, s, h] = [l.depth, l.stalk, above].map(toNumber) as [number, number, number];
  const k = 150 / s, x0 = 20, y0 = 26, y1 = 206, tall = h * k;
  const stalkFill = '#a9cf95', depthFill = '#8fc7d6', plain = '#f3dfc9';
  const box = (x: number, y: number, w: number, hi: number, fill: string, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${hi}" fill="${fill}" stroke="var(--ink)" stroke-width="1.5" ${more}/>`;
  const say = (x: number, y: number, words: string, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="14" font-weight="600" fill="var(--ink)">${words}</text>`;
  const under = y1 + tall + 19;
  const strips = box(x0, y0, s * k, tall, stalkFill) + box(x0 + d * k, y0 + tall, tall, d * k, depthFill);
  const square = say(x0 + 75, y0 - 9, 'stalk × stalk') + box(x0, y0 + tall, d * k, d * k, plain) + say(x0 + (d * k) / 2, y0 + tall + (d * k) / 2 + 5, d * k > 100 ? 'depth × depth' : 'depth²');
  const beside = (first: string, second: string) => say(x0 + 164, y0 + 60, first, 'start') + say(x0 + 164, y0 + 80, second, 'start');
  const cut = square + strips;
  const area = `${text(side)} × ${text(side)} = ${text(l.squared)}`;
  /** Lengths laid end to end along the oblong. */
  const row = (parts: readonly [number, string, string, string?][]) => {
    let x = x0;
    return parts.map(([n, fill, words, more]) => { const at = x; x += n * k; return box(at, y1, n * k, tall, fill, more) + say(at + (n * k) / 2, under, words); }).join('');
  };
  const gone = 'fill-opacity=".25" stroke-dasharray="4 4"';
  return {
    view: `0 0 340 ${Math.ceil(under + 9)}`,
    steps: [
      {
        art: cut + beside('Left over, in colour:', area),
        caption: `Leaning, the stalk is the longest side of a right triangle. The depth is the upright and ${html(side)} is the side. So take the square of the depth out of the square of the stalk, and what is left is the square of the side: ${html(side)} × ${html(side)} = <b>${html(l.squared)}</b>.`,
      },
      {
        art: cut + beside('The same area,', 'laid out straight') + row([[s, stalkFill, 'stalk'], [d, depthFill, 'depth']]) + say(x0 + (s + d) * k + 7, y1 + tall / 2 + 5, text(above), 'start'),
        caption: `What is left is ${html(above)} wide all along, because the stalk is ${html(above)} longer than the depth. Cut at the corner and laid end to end, it is a rectangle as long as the stalk and the depth together. Its length is ${html(l.squared)} ÷ ${html(above)} = <b>${html(l.sum)}</b>.`,
      },
      {
        art: cut + beside(`${text(l.sum)} − ${text(above)} = ${text(l.less)}`, `half is ${text(l.depth)}`) + row([[d, depthFill, text(l.depth)], [d, depthFill, text(l.depth)], [h, stalkFill, text(above), gone]]),
        caption: `Take away the ${html(above)} that the stalk has over the depth, and two depths remain: ${html(l.sum)} − ${html(above)} = ${html(l.less)}. Half of that is the depth, <b>${cubits(l.depth)}</b>.`,
      },
      {
        art: cut + beside(`${text(l.sum)} + ${text(above)} = ${text(l.more)}`, `half is ${text(l.stalk)}`) + row([[s, stalkFill, text(l.stalk)], [s, stalkFill, text(l.stalk)]]),
        caption: `Or add ${html(above)} to the ${html(l.sum)}, and there are two stalks: ${html(l.more)}. Half of that is the whole stalk, <b>${cubits(l.stalk)}</b>. It is the depth and the ${html(above)} above the water.`,
      },
    ],
  };
}
