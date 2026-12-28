/** The bees of entry 54 and the whole-vs-rest supposition problems of entries 52 and 53. */
import { type Frac, div, equal, floor, frac, sign, sub, toNumber } from '../maths/fraction.ts';
import { lotuses, purse, scaled } from '../maths/suppose-a-number.ts';
import { supposition, swarm54 } from '../maths/supposition.ts';
import type { Place } from './scene.ts';
import { html, spoken, text } from './show.ts';

export const MOST = 60;
export const SIZE = 1;
/** Kadamba, Silindhri, Kutaja, and the air. */
export const places: readonly Place[] = [
  { x: 95, y: 62, gap: 8, hole: 21 }, { x: 300, y: 62, gap: 8, hole: 21 },
  { x: 95, y: 200, gap: 8, hole: 21 }, { x: 300, y: 200, gap: 14, hole: 6 },
];

export interface Guess { counts: Record<string, string>; bees: Frac[]; verdict: { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string }; steps: string[] }

/** Live screen-reader summary for the bees garden scene (uses spoken(), never Unicode fractions). */
export function swarmSpoken(n: number): string {
  const s = swarm54(n);
  return `Swarm of ${n} ${n === 1 ? 'bee' : 'bees'}: ${spoken(s.fifth)} on Kadamba, ${spoken(s.third)} on Silindhri, ${spoken(s.triple)} on Kutaja, and ${spoken(s.left)} in the air.`;
}

export function guess(n: number, want: number, idle = false): Guess {
  const s = swarm54(n), right = equal(s.left, want);
  const broken = !equal(s.fifth, floor(s.fifth)) || !equal(s.third, floor(s.third));
  const { product, answer } = supposition(want, n, (x) => swarm54(x).left);
  const dir = sign(sub(s.left, want)) > 0 ? 'smaller' : 'bigger';
  const beeWord = n === 1 ? 'bee leaves' : 'bees leave';
  const words = right
    ? `✓ Solved! ${n} bees leave exactly ${want} in the air. Open Show the method to see Bhāskara’s shortcut.`
    : idle
      ? `Starting with ${n} ${beeWord} ${html(s.left)} in the air. The puzzle needs ${want}. Try a ${dir} swarm.`
      : `${n} ${beeWord} ${html(s.left)} in the air. You need ${want}—try a ${dir} swarm.${broken ? ' This guess splits some bees into parts, so it can’t be the swarm.' : ''}`;
  return {
    counts: { fifth: text(s.fifth), third: text(s.third), triple: text(s.triple), left: text(s.left) },
    bees: [s.fifth, s.third, s.triple, s.left],
    verdict: { right, state: right ? 'right' : idle ? 'idle' : 'wrong', words },
    steps: [
      `Start with a guess of <b>${n}</b> ${n === 1 ? 'bee' : 'bees'}.`,
      `1/5 is ${html(s.fifth)} and 1/3 is ${html(s.third)}. Their difference is ${html(s.difference)}, so 3 × ${html(s.difference)} = ${html(s.triple)} fly to the Kutaja.`,
      `That leaves <b>${html(s.left)}</b> in the air, but we want ${want}.`,
      `Multiply what you want (${want}) by your guess (${n}): ${want} × ${n} = ${text(product)}. Divide by what your guess left (${html(s.left)}): ${text(product)} ÷ ${html(s.left)} = <b>${html(answer)} bees</b>.`,
    ],
  };
}

/** Entries 52 and 53: of the whole (lotuses) vs of the rest (pilgrim's purse). */
export type ContrastWhich = 'lotuses' | 'purse';
interface ContrastProblem {
  /** One notch of the slider. Multiples of 60 keep the flowers whole. */ notch: number;
  /** The notch it opens on, which is never the answer. */ first: number;
  /** What may be left. The first is Bhaskara's, the others are ours. */ wants: readonly number[];
}
export const contrastProblems: Record<ContrastWhich, ContrastProblem> = {
  lotuses: { notch: 60, first: 4, wants: [6, 9, 15] },
  purse: { notch: 180, first: 1, wants: [63, 84, 105] },
};
export const CONTRAST_NOTCHES = 6;
/** Trials that no heap or purse would have. The book tries 1. */
export const contrastOdd = [1, 7] as const;
export const CONTRAST_SIZE = { x: 0, y: 0, w: 400, h: 324 };

const leftOf = { lotuses: (x: Parameters<typeof lotuses>[0]) => lotuses(x).left, purse: (x: Parameters<typeof purse>[0]) => purse(x).left };
const NAMES = { lotuses: ['flower', 'flowers'], purse: ['nishka', 'nishkas'] } as const;

const unit = (which: ContrastWhich, x: Frac) => (x.n < x.d && sign(x) > 0 ? `of a ${NAMES[which][0]}` : NAMES[which][equal(x, 1) ? 0 : 1]);
const many = (which: ContrastWhich, x: Frac, write = html) => `${write(x)} ${unit(which, x)}`;
export const contrastTrialWords = (which: ContrastWhich, trial: number) => many(which, frac(trial), spoken);
export const contrastGoal = (which: ContrastWhich, want: number) => which === 'lotuses' ? `Your goal: Leave exactly ${want} flowers for the teacher.` : `Your goal: Bring home exactly ${want} nishkas.`;

export function contrastGuess(which: ContrastWhich, trial: number, want: number, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const { result, times } = scaled(want, trial, leftOf[which]), right = equal(result, want);
  const thing = which === 'lotuses' ? 'heap' : 'purse';
  const start = which === 'lotuses' ? `A heap of <b>${many(which, frac(trial))}</b> leaves` : `A purse of <b>${many(which, frac(trial))}</b> brings home`;
  if (right) return { right, state: 'right', words: `✓ Solved! ${start} exactly ${want}. Open Show the method to see how any guess scales here.` };
  const dir = sign(sub(result, want)) > 0 ? 'smaller' : 'bigger';
  if (idle) return { right, state: 'idle', words: `Starting at ${many(which, frac(trial))} ${which === 'lotuses' ? 'leaves' : 'brings home'} <b>${html(result)}</b>. You need ${want}—try a ${dir} ${thing}.` };
  const off = sign(sub(times, frac(1, 9))) < 0 ? `far less than ${want}` : equal(times, 2) ? `twice the ${want} you need`
    : sign(sub(times, 1)) > 0 ? `${html(times)} times the ${want} you need` : `${html(times)} of the ${want} you need`;
  const cue = trial % contrastProblems[which].notch ? ' Even this tiny guess scales cleanly below.' : ` Try a ${dir} ${thing}, or scale it below.`;
  return { right, state: 'wrong', words: `${start} <b>${html(result)}</b> (${off}).${cue}` };
}

/** Everything in the whole-vs-rest drawing, in words (uses spoken(), never Unicode fractions). */
export function contrastSpoken(which: ContrastWhich, trial: number): string {
  if (which === 'lotuses') {
    const l = lotuses(trial);
    return `Śiva gets ${spoken(l.siva)}, Viṣṇu ${spoken(l.vishnu)}, the Sun ${spoken(l.sun)} and Bhavānī ${spoken(l.bhavani)}. The teacher gets the ${spoken(l.left)} left. The heap is ${trial}. Each square is 1/60 of it: ${many('lotuses', inSquare(trial), spoken)}.`;
  }
  const p = purse(trial);
  const parts = ['1/2', '2/9', '1/4', '6/10'] as const;
  return p.stops.map((s, i) => `${CONTRAST_STOPS[i]!.name}: ${parts[i]} of ${spoken(s.had)} is ${spoken(s.gave)}, and ${spoken(s.kept)} ${s.kept.n <= s.kept.d ? 'remains' : 'remain'}.`).join(' ');
}

const INK = '#1c2b20';
const say = (x: number, y: number, words: string, more = '') => `<text x="${x}" y="${y}" font-size="14" fill="${INK}" ${more}>${words}</text>`;
const bold = 'font-weight="700"', middle = 'text-anchor="middle"';

/** Part of a disc, for less than one whole thing. */
const wedge = (x: number, y: number, r: number, part: number, fill: string) => {
  const a = part * 2 * Math.PI;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${fill}" stroke-dasharray="2 2"/><path d="M${x} ${y}V${y - r}A${r} ${r} 0 ${part > 0.5 ? 1 : 0} 1 ${x + r * Math.sin(a)} ${y - r * Math.cos(a)}Z" fill="${fill}"/>`;
};

/** The heap in 60 equal squares: 20, 12, 10 and 15 are given, and 3 are left, whatever the heap. */
const CELL = 27;
export const contrastTrays = [
  { key: 'siva', name: 'Śiva', part: 'a third', x: 12, y: 46, across: 5, squares: 20, fill: '#c9d5ec', edge: '#4d679c' },
  { key: 'vishnu', name: 'Viṣṇu', part: 'a fifth', x: 160, y: 46, across: 4, squares: 12, fill: '#f6dfa0', edge: '#a87a14' },
  { key: 'sun', name: 'The Sun', part: 'a sixth', x: 12, y: 200, across: 5, squares: 10, fill: '#f7cba8', edge: '#b9551f' },
  { key: 'bhavani', name: 'Bhavānī', part: 'a quarter', x: 160, y: 200, across: 5, squares: 15, fill: '#ecc5d3', edge: '#8d2f4f' },
  { key: 'left', name: 'The teacher', part: 'left', x: 308, y: 46, across: 3, squares: 3, fill: '#cfe5c4', edge: '#3f7d4a' },
] as const;

const inSquare = (heap: Frac | number) => div(heap, 60);
const squareWords = (heap: number) => `The heap is ${heap}. Each square is a 60th of it: ${many('lotuses', inSquare(heap), text)}.`;

/** A square of a tray, with its flowers in up to three rows of two. */
function cell(x: number, y: number, each: Frac, fill: string, edge: string, ghost = false) {
  const box = `<rect x="${x + 0.75}" y="${y + 0.75}" width="${CELL - 1.5}" height="${CELL - 1.5}" rx="3" fill="${fill}" stroke="${edge}" ${ghost ? 'stroke-dasharray="3 2"' : 'stroke-opacity=".55"'}/>`;
  if (each.n < each.d) return box + wedge(x + CELL / 2, y + CELL / 2, 9, toNumber(each), '#d9648c');
  const count = Number(each.n), rows = Math.ceil(count / 2);
  return box + Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / 2), alone = i === count - 1 && count % 2 === 1;
    return `<use href="#suppose-lotus" x="${x + CELL / 2 + (alone ? 0 : i % 2 ? 6 : -6)}" y="${y + CELL / 2 + (row - (rows - 1) / 2) * 8}"/>`;
  }).join('');
}

function heapDrawing(heap: number, want: number) {
  const l = lotuses(heap), each = inSquare(heap), targetEach = inSquare(scaled(want, 1, leftOf.lotuses).answer);
  const squares = (x: number, y: number, across: number, count: number, held: Frac, fill: string, edge: string, ghost = false) =>
    Array.from({ length: count }, (_, i) => cell(x + (i % across) * CELL, y + Math.floor(i / across) * CELL, held, fill, edge, ghost)).join('');
  return `<rect x="0" y="0" width="400" height="${CONTRAST_SIZE.h}" fill="#fbead6"/><rect x="0" y="292" width="400" height="32" fill="#b5dce2"/><path d="M0 292H400" stroke="#3f8ca0" stroke-width="2"/>`
    + `<rect x="301" y="6" width="95" height="162" rx="8" fill="#fff" fill-opacity=".6"/>`
    + contrastTrays.map((t) => say(t.x, t.y - 24, t.name, bold) + say(t.x, t.y - 7, `${t.part}: <tspan font-weight="700">${text(l[t.key])}</tspan>`)
      + squares(t.x, t.y, t.across, t.squares, each, t.fill, t.edge)).join('')
    + say(308, 109, 'there', '') + say(308, 126, `should be <tspan font-weight="700">${want}</tspan>`) + squares(308, 133, 3, 3, targetEach, '#fff', '#3f7d4a', true)
    + say(200, 313, squareWords(heap), middle);
}

/** The four stops of the pilgrim, in the book's order, with its fractions as printed: 6/10, not 3/5. */
export const CONTRAST_STOPS = [
  { name: 'Prayāga', part: '¹⁄₂', fill: '#c9d5ec', edge: '#4d679c' }, { name: 'Kāśī', part: '²⁄₉', fill: '#f7cba8', edge: '#b9551f' },
  { name: 'Road taxes', part: '¹⁄₄', fill: '#d8d0cf', edge: '#6f6063' }, { name: 'Gayā', part: '⁶⁄₁₀', fill: '#ecc5d3', edge: '#8d2f4f' },
] as const;
const GOLD = '#f3cf6a', RIM = '#a87a14';
const LONG = 372, ACROSS = 21;

function purseDrawing(money: number, want: number) {
  const p = purse(money), whole = purse(1), x0 = 14, high = 32, pitch = 39;
  const rows = p.stops.map((s, i) => {
    const y = 26 + i * pitch, { name, fill, edge } = CONTRAST_STOPS[i]!, had = toNumber(whole.stops[i]!.had) * LONG, kept = toNumber(whole.stops[i]!.kept) * LONG;
    const at = i === 0 ? x0 + kept + 7 : x0 + had + 8;
    // Dashed lines carry what remains down to the next bar, which is only that long.
    return `<rect x="${x0}" y="${y}" width="${kept}" height="${high}" fill="${GOLD}" stroke="${RIM}"/><rect x="${x0 + kept}" y="${y}" width="${had - kept}" height="${high}" fill="${fill}" stroke="${edge}"/>`
      + `<line x1="${x0 + kept}" y1="${y + high}" x2="${x0 + kept}" y2="${y + pitch}" stroke="${RIM}" stroke-width="1.5" stroke-dasharray="2 2"/>`
      + say(x0 + kept / 2, y + 21, i < 2 ? `${text(s.kept)} left` : text(s.kept), `${middle} ${bold}`)
      + say(at, y + 13, name, bold) + say(at, y + 28, `${CONTRAST_STOPS[i]!.part} of ${text(s.had)} = <tspan font-weight="700">${text(s.gave)}</tspan>`);
  }).join('');
  const left = toNumber(p.left), top = 206, step = 17.5;
  const at = (i: number) => [x0 + 11 + (i % ACROSS) * step, top + 10 + Math.floor(i / ACROSS) * step] as const;
  const coins = Array.from({ length: Math.max(want, Math.ceil(left)) }, (_, i) => {
    const [x, y] = at(i), part = left - i;
    const slot = i < want ? `<circle cx="${x}" cy="${y}" r="7.5" fill="#fff" stroke="${RIM}" stroke-dasharray="2 2"/>` : '';
    if (part <= 0) return slot;
    return part < 1 ? wedge(x, y, 7.5, part, '#d79a1e') : `${slot}<circle cx="${x}" cy="${y}" r="7.5" fill="${i < want ? '#e9b53a' : '#d8693f'}" stroke="${i < want ? RIM : '#8f3d1c'}"/><circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="#fff" stroke-opacity=".6"/>`;
  }).join('');
  return `<rect x="0" y="0" width="400" height="${CONTRAST_SIZE.h}" fill="#fbead6"/><rect x="0" y="182" width="400" height="${CONTRAST_SIZE.h - 182}" fill="#efd3ae"/>`
    + say(x0, 18, `He sets out with <tspan font-weight="700">${text(frac(money))}</tspan>`) + rows
    + say(x0, 200, `${left > want ? 'Home' : 'He comes home'} with <tspan font-weight="700">${text(p.left)}</tspan>. There should be <tspan font-weight="700">${want}</tspan>.${left > want ? ' Red is too many.' : ''}`) + coins;
}

export const contrastDrawing = (which: ContrastWhich, trial: number, want: number) => (which === 'lotuses' ? heapDrawing : purseDrawing)(trial, want);

/** The method: one bar for the trial, and one for the true number, cut in the same places. */
export const CONTRAST_FIGURE = { x: 0, y: 0, w: 360, h: 178 };
/** How high the figure is at a step. The first step has only the bar of the trial. */
export const contrastHigh = (at: number) => (at === 0 ? 76 : CONTRAST_FIGURE.h);
export function contrastMethod(which: ContrastWhich, trial: number, want: number): { art: string; caption: string }[] {
  const s = scaled(want, trial, leftOf[which]), heap = which === 'lotuses', thing = heap ? 'heap' : 'purse';
  const partsOf = (x: Frac) => {
    if (!heap) return purse(x).stops.map((stop, i) => ({ value: stop.gave, ...CONTRAST_STOPS[i]! }));
    const l = lotuses(x);
    return contrastTrays.slice(0, 4).map((t) => ({ value: l[t.key], fill: t.fill, edge: t.edge }));
  };
  const X = 10, W = 340, unitParts = partsOf(frac(1)), share = toNumber(s.share), end = X + W - (share * W) / 2;
  const bar = (y: number, whole: string, left: string, values: readonly Frac[] | null) => {
    let x = X;
    return say(X, y - 8, whole, bold) + say(X + W, y - 8, left, `text-anchor="end" ${bold}`) + unitParts.map((p, i) => {
      const w = toNumber(p.value) * W, here = x;
      x += w;
      return `<rect x="${here}" y="${y}" width="${w}" height="34" fill="${p.fill}" stroke="${p.edge}"/>${values ? say(here + w / 2, y + 22, text(values[i]!), middle) : ''}`;
    }).join('') + `<rect x="${x}" y="${y}" width="${share * W}" height="34" fill="${heap ? '#6fae62' : GOLD}" stroke="${heap ? '#2f6b3a' : RIM}" stroke-width="2"/>`;
  };
  const values = (x: Frac) => partsOf(x).map((p) => p.value), t = frac(trial);
  const top = bar(26, `Trial ${thing}: ${trial}`, `left: ${text(s.result)}`, values(t));
  const below = (whole: string, parts: readonly Frac[] | null) => bar(136, `True ${thing}: ${whole}`, `left: ${want}`, parts);
  const arrow = (x: number) => `<line x1="${x}" y1="66" x2="${x}" y2="104" stroke="${INK}" stroke-width="2"/><polygon points="${x - 5},100 ${x + 5},100 ${x},110" fill="${INK}"/>`;
  const by = `× ${text(s.scale)}`;
  const arrows = arrow(X + 150) + say(X + 160, 90, by, bold) + arrow(end) + say(end - 12, 90, by, `text-anchor="end" ${bold}`);
  const l = lotuses(trial), p = purse(trial);
  const same = equal(s.scale, 1);
  return [
    {
      art: top,
      caption: heap
        ? `<b>Test your guess.</b> Start with <b>${trial}</b> flowers: ${html(l.siva)}, ${html(l.vishnu)}, ${html(l.sun)}, and ${html(l.bhavani)} go to shrines (${html(l.given)} total), leaving <b>${html(s.result)}</b>.`
        : `<b>Test your guess.</b> Start with <b>${trial}</b> nishkas: ${html(p.stops[0]!.gave)} at Prayāga, ${html(p.stops[1]!.gave)} at Kāśī, ${html(p.stops[2]!.gave)} in taxes, ${html(p.stops[3]!.gave)} at Gayā, leaving <b>${html(s.result)}</b>.`,
    },
    {
      art: top + below('?', null),
      caption: `<b>Same share every time.</b> Every step takes a fraction of ${heap ? 'the heap' : 'what remains'}, so the leftover is always <b>${html(s.share)}</b> of the ${thing}. We want ${want}.`,
    },
    {
      art: top + arrows + below(text(s.answer), null),
      caption: `<b>Scale to match the goal.</b> ${same ? `Your guess already leaves ${want}.` : `Multiply ${html(s.result)} by ${html(s.scale)} to get ${want}, so scale the ${thing} by ${html(s.scale)}.`} By the rule: ${want} × ${trial} = ${html(s.product)}, and ${html(s.product)} ÷ ${html(s.result)} = <b>${html(s.answer)}</b>.`,
    },
    {
      art: top + arrows + below(text(s.answer), values(s.answer)),
      caption: `<b>Check the answer.</b> ${many(which, s.answer)} splits into ${values(s.answer).map((v) => html(v)).join(', ')}, leaving ${want}. Try another guess above—the answer stays fixed.`,
    },
  ];
}
