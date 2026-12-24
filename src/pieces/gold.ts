/** Mixing gold, entries 101 to 109: one beam with the lumps standing at their fineness. What is hidden is chosen, set, and tested by letting go of the beam. */
import { type Frac, type Num, add, div, equal, floor, frac, mul, sign, sub, toNumber } from '../maths/fraction.ts';
import { KNOWN105, LUMPS102, type Lump, MIX105, PAIR109, REFINED103, WEIGHT105, mix, plainAverage, refinedFineness, refinedWeight, turning, twoWeights, unknownFineness } from '../maths/gold.ts';
import { total } from '../maths/fair-shares.ts';
import { html as stacked, text } from './show.ts';

const keep = (s: string) => `<span class="sum">${s}</span>`;
const html = (x: Num) => keep(stacked(x));
const list = (all: readonly string[]) => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`);
const size = (x: Num) => (sign(x) < 0 ? sub(0, x) : add(x, 0));
/** 1 māṣa, but 0 māṣas and 2 māṣas. */
export const mashas = (x: Num, write: (x: Num) => string = html) => `${write(x)} māṣa${equal(x, 1) ? '' : 's'}`;

/* The puzzles. */

export const HIDES = ['mix', 'fineness', 'weights'] as const;
export type Hide = (typeof HIDES)[number];
export const NAMES: Record<Hide, { words: string; entry: number }> = {
  mix: { words: 'the fineness of the mix', entry: 102 },
  fineness: { words: 'the fineness of one lump', entry: 105 },
  weights: { words: 'the weights of both lumps', entry: 109 },
};

interface Common { readonly known: readonly Lump[]; /** Where the sliders start, never at an answer. */ readonly start: readonly number[] }
export type Puzzle = Common & (
  | { readonly hide: 'mix' }
  | { readonly hide: 'fineness'; readonly weight: number; readonly mixed: number }
  | { readonly hide: 'weights'; readonly high: number; readonly low: number; readonly mixed: number });

const lumps = (...pairs: [number, number][]): Lump[] => pairs.map(([weight, fineness]) => ({ weight, fineness }));
const upward = (all: readonly Lump[]) => [...all].sort((a, b) => sign(sub(a.fineness, b.fineness)));
/** The first of each kind has Bhaskara's numbers. The second is ours. */
export const puzzles: Record<Hide, readonly Puzzle[]> = {
  mix: [
    { hide: 'mix', known: upward(LUMPS102), start: [26] },
    { hide: 'mix', known: lumps([2, 11], [2, 13], [8, 15]), start: [24] },
  ],
  fineness: [
    { hide: 'fineness', known: KNOWN105, weight: WEIGHT105, mixed: MIX105, start: [13] },
    { hide: 'fineness', known: lumps([6, 15], [2, 16]), weight: 5, mixed: 14, start: [13] },
  ],
  weights: [
    { hide: 'weights', known: [], high: PAIR109.high, low: PAIR109.low, mixed: PAIR109.mix, start: [3, 3] },
    { hide: 'weights', known: [], high: 15, low: 11, mixed: 14, start: [4, 4] },
  ],
};
/** The ends of the sliders. The mix goes in halves, because half a step is where the plain average of 102 stands. */
export const RANGE: Record<Hide, { min: number; max: number }> = { mix: { min: 20, max: 32 }, fineness: { min: 10, max: 16 }, weights: { min: 1, max: 12 } };
/** What a slider's place stands for. */
export const valueAt = (hide: Hide, at: number): Frac => frac(at, hide === 'mix' ? 2 : 1);

export interface Setting { /** On the beam, from the left. */ readonly lumps: readonly Lump[]; readonly support: Num; /** Which lumps people set. */ readonly open: readonly number[] }
export function settingOf(p: Puzzle, at: readonly number[]): Setting {
  if (p.hide === 'mix') return { lumps: p.known, support: valueAt('mix', at[0]!), open: [] };
  if (p.hide === 'weights') return { lumps: [{ weight: at[0]!, fineness: p.low }, { weight: at[1]!, fineness: p.high }], support: p.mixed, open: [0, 1] };
  // The lump that people set comes last, so that it lies on top where two stand at one place.
  return { lumps: [...p.known, { weight: p.weight, fineness: at[0]! }], support: p.mixed, open: [p.known.length] };
}
/** The answer by the rules of 101, 104 and 108, as numbers for the sliders. For two weights it is the first of many. */
export function answerOf(p: Puzzle): readonly Frac[] {
  if (p.hide === 'mix') return [mix(p.known)!.fineness];
  if (p.hide === 'fineness') return [unknownFineness(p.known, p.weight, p.mixed)!.answer];
  const w = twoWeights(p.high, p.low, p.mixed)!;
  return [w.low, w.high];
}

/* The words. */

export const goalOf = (p: Puzzle): string => {
  if (p.hide === 'mix') return 'How fine will the mix be? Slide the support there, then let go of the beam.';
  if (p.hide === 'fineness') return `The mix is ${p.mixed}. How fine are the ${p.weight} māṣas? Slide them there, then let go.`;
  return `How much gold of ${p.low} and of ${p.high} makes the mix ${p.mixed}? Set both, then let go.`;
};
export const sliderWords = (p: Puzzle): readonly string[] => {
  if (p.hide === 'mix') return ['Fineness of the mix:'];
  if (p.hide === 'fineness') return [`Fineness of the ${p.weight} māṣas:`];
  return [`At ${p.low}:`, `At ${p.high}:`];
};
export const valueWords = (p: Puzzle, at: number): string => (p.hide === 'mix' || p.hide === 'fineness' ? html(valueAt(p.hide, at)) : mashas(at));

export const heldOf = (p: Puzzle): string => `Two props hold the beam level. When you let go it tips, unless ${p.hide === 'mix' ? 'its support stands at the fineness of the mix' : `these lumps really make a mix of ${p.mixed}`}.`;
export const FALLING = 'The props are gone.';

/** The half step nearest to the plain average, where people tend to put the mix. */
export const averageAt = (p: Puzzle) => floor(add(mul(plainAverage(p.known)!, 2), frac(1, 2)));

/** What the beam does. `found` holds the pairs of weights that balanced before, written "4 and 2". */
export function judge(p: Puzzle, at: readonly number[], found: readonly string[] = []): { right: boolean; words: string } {
  const s = settingOf(p, at), { left, right } = turning(s.lumps, s.support), off = sign(sub(right, left)), value = at[0]!;
  if (off === 0) {
    const both = `Weight times distance is ${html(left)} on each side.`;
    if (p.hide === 'mix') return { right: true, words: `It balances, so the mix has fineness <b>${html(s.support)}</b>. ${both} What the finer lumps have over ${html(s.support)}, the others have under it.` };
    if (p.hide === 'fineness') return { right: true, words: `It balances, so the ${p.weight} māṣas have fineness <b>${value}</b>. ${both}${equal(plainAverage(s.lumps)!, p.mixed) ? ` The plain average gives ${value} here too, but only by luck.` : ''}` };
    const [low, high] = answerOf(p) as [Frac, Frac], ratio = keep(`${text(low)} to ${text(high)}`);
    const pairs = found.includes(pair(at)) ? found : [...found, pair(at)];
    return { right: true, words: `It balances with <b>${mashas(value)}</b> of fineness ${p.low} and <b>${html(at[1]!)}</b> of ${p.high}. ${pairs.length > 1 ? `There is no end to the right pairs, all in the ratio ${ratio}. Found so far: ${pairs.join('; ')}.` : `${both} Only the ratio is fixed, ${ratio}. Find another right pair.`}` };
  }
  const way = off > 0 ? 'right' : 'left', sums = `Weight times distance is ${html(left)} on the left, and ${html(right)} on the right.`;
  if (p.hide === 'mix') {
    const mean = plainAverage(p.known)!, tempted = at[0] === averageAt(p) ? ` ${equal(s.support, mean) ? 'This is' : 'This is close to'} the plain average, which forgets how much each lump weighs.` : '';
    return { right: false, words: `It tips to the ${way}, so ${html(s.support)} is too ${off > 0 ? 'low' : 'high'}.${tempted} ${sums}` };
  }
  if (p.hide === 'fineness') return { right: false, words: `It tips to the ${way}, so the ${p.weight} māṣas are ${off > 0 ? 'less fine' : 'finer'} than ${value}. ${sums}` };
  return { right: false, words: `It tips to the ${way}, so there is too much of the ${off > 0 ? 'finer' : 'less fine'} gold.${at[0] === at[1] ? ' Equal weights balance only halfway between the two.' : ''} ${sums}` };
}
export const pair = (at: readonly number[]) => `${at[0]} and ${at[1]}`;

/** What the drawing shows, for a screen reader. */
export function spoken(p: Puzzle, at: readonly number[], state: 'held' | 'free'): string {
  const s = settingOf(p, at), { left, right } = turning(s.lumps, s.support), off = sign(sub(right, left));
  const beam = state === 'held' ? 'held level by two props' : off === 0 ? 'level' : `tipped to the ${off > 0 ? 'right' : 'left'}`;
  return `A beam marked with fineness from 10 to 16. On it stand ${list(s.lumps.map((l) => `${mashas(l.weight)} at ${html(l.fineness)}`))}. The support is at ${html(s.support)}. The beam is ${beam}.`;
}

/* The beam. */

type Point = readonly [number, number];
const n = (x: number) => +x.toFixed(2);
const INK = '#33221a', RIM = '#7d4f12', WOOD = '#7a4a2a';
/** The left of the support, and the right of it. The same two colours mean under the mix and over it in the method. */
export const LEFT = '#a03c14', RIGHT = '#1f6355';
/** Finer gold is drawn richer. */
const SHADES: Record<number, string> = { 10: '#efe3b8', 11: '#efda9f', 12: '#eecf85', 13: '#edc36b', 14: '#ebb651', 15: '#e7a738', 16: '#e09620' };
const shade = (f: Num) => SHADES[Math.round(toNumber(f))]!;
const polygon = (points: readonly Point[], look: string) => `<polygon points="${points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" ${look}/>`;
const rect = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${look}/>`;
const line = (x1: number, y1: number, x2: number, y2: number, look: string) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${look}/>`;
const label = (x: number, y: number, words: string, fill = INK, anchor = 'middle', font = 14, more = '') => `<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}" font-size="${font}" font-weight="700" fill="${fill}" ${more}>${words}</text>`;

export const SIZE = { x: 0, y: 34, w: 400, h: 218 };
const STEP = 52, ENDS = [9.35, 16.65] as const, TOP = 162, UNDER = 184, GROUND = 208;
const BAR = { w: 21, h: 11.5 };
export const xOf = (fineness: number) => 200 + (fineness - 13) * STEP;
/** The slider's place under a finger. */
export const placeAt = (hide: 'mix' | 'fineness', x: number) => {
  const { min, max } = RANGE[hide], f = 13 + (x - 200) / STEP;
  return Math.min(max, Math.max(min, Math.round(hide === 'mix' ? f * 2 : f)));
};

/** How far the beam leans when it is let go, in radians: until the heavier end touches the ground. More than nothing is down to the right. */
export function leanOf(s: Setting): number {
  const { left, right } = turning(s.lumps, s.support), off = sign(sub(right, left)), at = toNumber(s.support);
  return off === 0 ? 0 : off * Math.asin((GROUND - UNDER) / (off > 0 ? (ENDS[1] - at) * STEP : (at - ENDS[0]) * STEP));
}
/** A point of the level beam, after it has leaned around the top of its support. */
export const turned = ([x, y]: Point, support: number, lean: number): Point => {
  const dx = x - xOf(support), dy = y - UNDER, c = Math.cos(lean), s = Math.sin(lean);
  return [xOf(support) + dx * c - dy * s, UNDER + dx * s + dy * c];
};
const rowsOf = (weight: number) => Math.ceil(weight / 2);
/** How high the bars already stand where each lump is put down. */
const footOf = (all: readonly Lump[], i: number) => all.slice(0, i).reduce((h, l) => h + (equal(l.fineness, all[i]!.fineness) ? rowsOf(toNumber(l.weight)) * BAR.h : 0), 0);

export interface View { setting: Setting; lean: number; held: boolean; /** Writes weight times distance above each lump. */ told: boolean }
export function drawing({ setting: { lumps: all, support, open }, lean, held, told }: View): string {
  const at = toNumber(support), x0 = xOf(at), turn = (p: Point) => turned(p, at, lean), degrees = n((lean * 180) / Math.PI);
  const box = (x: number, y: number, w: number, h: number, look: string) => polygon([[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map((p) => turn(p as unknown as Point)), look);
  const write = (x: number, y: number, words: string, fill: string, font: number, more = '') => { const [a, b] = turn([x, y]); return label(a, b, words, fill, 'middle', font, `${degrees ? `transform="rotate(${degrees} ${n(a)} ${n(b)})" ` : ''}${more}`); };
  let out = '';
  if (held) for (const x of [xOf(ENDS[0]) + 2, xOf(ENDS[1]) - 11]) out += rect(x, UNDER, 9, GROUND - UNDER, 'fill="#b98a5c" stroke="#7a4a2a" stroke-width="1.5"');
  out += polygon([[x0, UNDER], [x0 + 19, GROUND], [x0 - 19, GROUND]], `fill="#5d6b7a" stroke="${INK}" stroke-width="1.5"`);
  out += box(xOf(ENDS[0]), TOP, (ENDS[1] - ENDS[0]) * STEP, UNDER - TOP, `fill="${WOOD}" stroke="${INK}" stroke-width="1.5"`);
  for (let f = 10; f <= 16; f++) out += write(xOf(f), TOP + 16.5, String(f), '#fff6e4', 15);
  all.forEach((l, i) => {
    const w = toNumber(l.weight), x = xOf(toNumber(l.fineness)), foot = TOP - footOf(all, i), mine = open.includes(i);
    for (let k = 0; k < w; k++) {
      const row = Math.floor(k / 2), alone = k === w - 1 && w % 2 === 1;
      out += box(x - (alone ? BAR.w / 2 : k % 2 ? 0 : BAR.w), foot - (row + 1) * BAR.h, BAR.w, BAR.h, `fill="${shade(l.fineness)}" stroke="${mine ? '#8a1c1c' : RIM}" stroke-width="${mine ? 1.8 : 1.2}"`);
    }
  });
  // The labels come last, so that no lump covers one. Lumps at one place share theirs.
  all.forEach((l, i) => {
    if (all.slice(i + 1).some((o) => equal(o.fineness, l.fineness))) return;
    const here = all.filter((o) => equal(o.fineness, l.fineness)).map((o) => o.weight), away = sub(l.fineness, support), side = sign(away);
    const h = footOf(all, i) + rowsOf(toNumber(l.weight)) * BAR.h;
    out += write(xOf(toNumber(l.fineness)), TOP - h - 5, told ? `${text(total(here))} × ${text(size(away))}` : here.map((w) => text(w)).join(' + '), told && side ? (side < 0 ? LEFT : RIGHT) : INK, told ? 13 : 16, 'stroke="#faecd6" stroke-width="3" stroke-linejoin="round" paint-order="stroke"');
  });
  return out;
}
/** What stands still: the words under the ground, and the two sums after the beam is let go. */
export function signs(p: Puzzle, s: Setting, told: boolean): string {
  const x = Math.min(340, Math.max(60, xOf(toNumber(s.support)))), { left, right } = turning(s.lumps, s.support);
  return label(x, 226, `${p.hide === 'mix' ? 'your guess' : 'the mix'}: ${text(s.support)}`, '#7d2f12', 'middle', 15) + label(200, 245, 'Each bar is 1 māṣa. The beam shows the fineness.', '#5f4636', 'middle', 13)
    + (told ? label(10, 52, `left: ${text(left)}`, LEFT, 'start', 15) + label(390, 52, `right: ${text(right)}`, RIGHT, 'end', 15) : '');
}
/** Where the thing that can be dragged is drawn: the support, or the lump of unknown fineness. */
export function handleAt(p: Puzzle, s: Setting, lean: number): Point | null {
  if (p.hide === 'mix') return [xOf(toNumber(s.support)), 202];
  if (p.hide !== 'fineness') return null;
  const i = s.open[0]!, l = s.lumps[i]!;
  return turned([xOf(toNumber(l.fineness)), TOP - footOf(s.lumps, i) - (rowsOf(p.weight) * BAR.h) / 2], toNumber(s.support), lean);
}

/* The method: every lump as wide as its weight and as tall as its fineness, so that its area is the product. */

export const ROOM = { x: 0, y: 0, w: 320, h: 208 };
const BASE = 160, TALL = 8.4;
interface Column { readonly w: Num; readonly f: Num; readonly inside: string; /** Its height is not known yet: two sides without a top. */ readonly open?: boolean }
/** Columns side by side, with the level of the mix if there is one. What is over it and what is missing under it are marked. `span` is the weight that fills the whole width, to draw several pictures to one scale. */
function columns(all: readonly Column[], level: Num | null, foot: string, span?: Num): string {
  const total = all.reduce((t, c) => t + toNumber(c.w), 0), unit = span ? 268 / toNumber(span) : Math.min(48, 268 / total);
  let x = 14 + (268 - total * unit) / 2, out = '';
  const m = level === null ? null : toNumber(level) * TALL, from = x;
  for (const c of all) {
    const w = toNumber(c.w) * unit, h = toNumber(c.f) * TALL, tone = c.inside.startsWith('−') ? LEFT : c.inside.startsWith('+') ? RIGHT : INK;
    out += c.open ? [x, x + w].map((a) => line(a, BASE, a, BASE - h, `stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"`)).join('') : rect(x, BASE - h, w, h, `fill="${shade(c.f)}" stroke="${RIM}" stroke-width="1.2"`);
    if (m !== null && h > m) out += rect(x, BASE - h, w, h - m, `fill="${RIGHT}" fill-opacity=".8" stroke="${RIGHT}" stroke-width="1.5"`);
    if (m !== null && h < m) out += rect(x, BASE - m, w, m - h, `fill="${LEFT}" fill-opacity=".32" stroke="${LEFT}" stroke-width="1.5" stroke-dasharray="3 2"`);
    out += label(x + w / 2, BASE - Math.max(h, m ?? 0) - 5, c.open ? '?' : text(c.f)) + label(x + w / 2, BASE + 16, text(c.w)) + label(x + w / 2, BASE - 48, c.inside, tone, 'middle', 15, 'stroke="#fff6e4" stroke-width="3" stroke-linejoin="round" paint-order="stroke"');
    x += w;
  }
  if (m !== null) out += line(from - 6, BASE - m, x + 6, BASE - m, `stroke="${INK}" stroke-width="2"`) + label(x + 8, BASE - m + 5, text(level!), INK, 'start');
  return `${out}${line(from - 6, BASE, x + 6, BASE, `stroke="${INK}" stroke-width="2"`)}${label(160, 199, foot, INK, 'middle', 15)}`;
}
const LEGEND = 'wide: māṣas · tall: fineness';
export interface Step { art: string; caption: string }
const times = (l: Lump) => keep(`${stacked(l.weight)} × ${stacked(l.fineness)}`), product = (l: Lump) => mul(l.weight, l.fineness);
const plus = (all: readonly Num[]) => all.map((x) => text(x)).join(' + ');
/** Each lump against the level: +10 over it, −8 under it. */
const against = (l: Lump, level: Num): Column => {
  const d = mul(l.weight, sub(l.fineness, level)), way = sign(d);
  return { w: l.weight, f: l.fineness, inside: `${way > 0 ? '+' : way < 0 ? '−' : ''}${text(size(d))}` };
};
const columnOf = (l: Lump): Column => ({ w: l.weight, f: l.fineness, inside: text(product(l)) });

export function method(p: Puzzle): readonly Step[] {
  if (p.hide === 'mix') {
    const m = mix(p.known)!, level = m.fineness, over = turning(p.known, level).right;
    const steps: Step[] = [
      { art: columns(p.known.map(columnOf), null, LEGEND), caption: `Multiply each weight by its fineness: ${list(p.known.map((l, i) => keep(`${stacked(l.weight)} × ${stacked(l.fineness)} = ${stacked(m.products[i]!)}`)))}. Each lump is drawn as wide as its weight and as tall as its fineness. Its area stands for the gold in it.` },
      { art: columns(p.known.map(columnOf), null, `${plus(m.products)} = ${text(m.sum)}`), caption: `Add them: <b>${html(m.sum)}</b>. Melting makes no gold and loses none, so the mix has all of this area.` },
      { art: columns(p.known.map((l) => against(l, level)), level, `${text(m.sum)} ÷ ${text(m.weight)} = ${text(level)}`), caption: `Divide by the whole weight: ${keep(`${stacked(m.sum)} ÷ ${stacked(m.weight)} = <b>${stacked(level)}</b>`)}. The mix is ${html(m.weight)} wide, so it can only be ${html(level)} tall. What stands over that line (green), ${html(over)}, just fills what is missing under it (red).` },
    ];
    // Entry 103 goes with the book's lumps only.
    if (p === puzzles.mix[0]) {
      const f = refinedFineness(m, REFINED103.weight)!, w = refinedWeight(m, REFINED103.fineness)!;
      steps.push({ art: refined(m.weight, level, REFINED103.weight, f, `${text(m.sum)} ÷ ${REFINED103.weight} = ${text(f)}`), caption: `Refining is different (103). It takes weight away, but no gold, so the area stays ${html(m.sum)}. If ${REFINED103.weight} māṣas are left, their fineness is ${html(f)}. If the gold is refined to fineness ${REFINED103.fineness}, ${mashas(w)} are left.` });
    }
    return steps;
  }
  if (p.hide === 'fineness') {
    const u = unknownFineness(p.known, p.weight, p.mixed)!, all = mix([...p.known, { weight: p.weight, fineness: u.answer }])!.weight;
    const last = { weight: p.weight, fineness: u.answer };
    return [
      { art: columns([{ w: all, f: p.mixed, inside: text(u.whole) }], null, LEGEND), caption: `Multiply the fineness of the mix by the whole weight: ${keep(`${p.mixed} × ${stacked(all)} = ${stacked(u.whole)}`)}. This area stands for all the gold in the mix, and melting has not changed it.` },
      { art: columns([...p.known.map(columnOf), { w: p.weight, f: 16, inside: text(u.left), open: true }], null, `${text(u.whole)} − ${text(u.known)} = ${text(u.left)}`), caption: `Take away the lumps you know: ${list(p.known.map(times))}, together ${html(u.known)}. The other lump must have brought the rest, ${keep(`${stacked(u.whole)} − ${stacked(u.known)} = ${stacked(u.left)}`)}.` },
      { art: columns([...p.known, last].map((l) => against(l, p.mixed)), p.mixed, `${text(u.left)} ÷ ${p.weight} = ${text(u.answer)}`), caption: `Divide that by its weight: ${keep(`${stacked(u.left)} ÷ ${p.weight} = <b>${stacked(u.answer)}</b>`)}. The lump is ${p.weight} wide, so it is ${html(u.answer)} tall. What is over the line of the mix (green) fills what is missing under it (red).` },
    ];
  }
  const w = twoWeights(p.high, p.low, p.mixed)!, over = p.high - p.mixed, under = p.mixed - p.low, both = mul(w.low, under);
  const two = (low: Num, high: Num, foot: string, span?: Num) => columns([{ weight: low, fineness: p.low }, { weight: high, fineness: p.high }].map((l) => against(l, p.mixed)), p.mixed, foot, span), wide = mul(add(w.low, w.high), 2);
  const [a, b, c, d] = [2, frac(1, 2)].flatMap((t) => { const x = twoWeights(p.high, p.low, p.mixed, t)!; return [x.low, x.high]; }) as [Frac, Frac, Frac, Frac];
  return [
    { art: two(1, 1, `${p.high} − ${p.mixed} = ${over}`), caption: `Subtract the mix from the finer gold: ${keep(`${p.high} − ${p.mixed} = ${over}`)}. Each māṣa of it has ${over} too much (green). This will be the weight of the <b>less fine</b> gold.` },
    { art: two(1, 1, `${p.mixed} − ${p.low} = ${under}`), caption: `Subtract the less fine gold from the mix: ${keep(`${p.mixed} − ${p.low} = ${under}`)}. Each māṣa of it has ${under} too little (red). This will be the weight of the <b>finer</b> gold.` },
    { art: two(w.low, w.high, `${text(w.low)} × ${under} = ${text(w.high)} × ${over}`, wide), caption: `So take ${mashas(w.low)} of ${p.low} and ${html(w.high)} of ${p.high}. That is why the numbers change places: ${keep(`${stacked(w.low)} × ${under}`)} is missing and ${keep(`${stacked(w.high)} × ${over}`)} is over, both ${html(both)}.` },
    { art: two(a, b, `twice as wide: ${text(mul(both, 2))} and ${text(mul(both, 2))}`, wide), caption: `Multiply both by any number you like. Twice as much gives ${html(a)} and ${html(b)}, and half as much gives ${html(c)} and ${html(d)}. Both areas grow alike, so there is no end of answers. Only the ratio is fixed.` },
  ];
}
/** The mix before refining as an outline, and what is left of it: narrower and taller, with the same area. */
function refined(w0: Num, f0: Num, w1: Num, f1: Num, foot: string): string {
  const unit = 268 / toNumber(w0), h0 = toNumber(f0) * TALL, h1 = toNumber(f1) * TALL, wide = toNumber(w0) * unit, narrow = toNumber(w1) * unit;
  return rect(14, BASE - h1, narrow, h1, `fill="${shade(f1)}" stroke="${RIM}" stroke-width="1.5"`) + rect(14, BASE - h0, wide, h0, `fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"`)
    + label(14 + narrow / 2, BASE - h1 - 5, text(f1)) + label(14 + narrow / 2, BASE + 16, text(w1)) + label(14 + wide + 6, BASE - h0 + 5, text(f0), INK, 'start') + label(14 + wide, BASE + 16, text(w0), INK, 'end')
    + label(14 + narrow / 2, BASE - 48, text(mul(w1, f1)), INK, 'middle', 15) + line(8, BASE, 288, BASE, `stroke="${INK}" stroke-width="2"`) + label(160, 199, foot, INK, 'middle', 15);
}
