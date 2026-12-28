/** Gifts that grow, entries 119 to 126: stairs to level, and the three questions that read them backwards. */
import { type Frac, type Num, add, equal, sub, toNumber } from '../maths/fraction.ts';
import { daysOf, firstOf, gift, increaseOf, level, lineAt, middleDays, progression, settings } from '../maths/growing-gifts.ts';
import { html, spoken, text } from './show.ts';

export interface Numbers { first: number; increase: number; days: number }
export interface Choice extends Numbers { name: string; own?: true }
/** Entries 120 and 121, then any numbers, which is ours. */
export const choices: readonly Choice[] = [
  { name: '15 days', first: 4, increase: 5, days: 15 },
  { name: '8 days', first: 7, increase: 5, days: 8 },
  { name: 'Your own', first: 5, increase: 2, days: 12, own: true },
];
/** What can be typed. Fewer than 2 days leave nothing to level. */
export const LIMITS = { first: [1, 30], increase: [1, 20], days: [2, 20] } as const;
export const notUsable = `Use whole numbers: a first gift from ${LIMITS.first.join(' to ')}, an increase from ${LIMITS.increase.join(' to ')}, and ${LIMITS.days.join(' to ')} days.`;

const INK = '#22261f', TEAL = '#0f625f', BASE = '#c98a12', GOLD = '#f0bd3c', RED = '#d8603a', EDGE = '#7a4c12';
const halo = 'stroke="#fdf0cc" stroke-width="4" paint-order="stroke"';
const label = (x: number, y: number, s: string, { size = 14, fill = INK, anchor = 'middle' } = {}) =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}" ${halo}>${s}</text>`;
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Keeps a sum on one line. */
const sum = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const of = (x: Num, one: string) => `${html(x)} ${equal(x, 1) ? one : `${one}s`}`;
const coins = (x: Num) => of(x, 'coin');
const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));

/* Stairs, drawn as piles of coins. */

interface Plan { left: number; wide: number; floor: number; k: number }
/** Part of one pile, from `low` to `high`, with a thin line for every coin and a thick one where a new increase starts. */
function pile({ left, wide, floor, k }: Plan, day: number, low: number, high: number, s: { first: number; increase: number }, colour?: string, fine = true): string {
  if (high - low < 1e-9) return '';
  const x = left + (day - 1) * wide + 0.8, w = wide - 1.6, y = (v: number) => floor - v * k;
  const block = (a: number, b: number, fill: string) => (b - a > 1e-9 ? `<rect x="${x.toFixed(2)}" y="${y(b).toFixed(2)}" width="${w.toFixed(2)}" height="${((b - a) * k).toFixed(2)}" fill="${fill}" stroke="${EDGE}" stroke-width=".9"/>` : '');
  let art = block(low, Math.min(high, s.first), colour ?? BASE) + block(Math.max(low, s.first), high, colour ?? GOLD), thin = '', thick = '';
  const inside = (v: number) => v > low + 1e-6 && v < high - 1e-6, at = (v: number) => `M${x.toFixed(2)} ${y(v).toFixed(2)}h${w.toFixed(2)}`;
  if (fine && k > 2.2) for (let v = Math.ceil(low); v < high; v++) if (inside(v)) thin += at(v);
  if (s.increase * k > 3) for (let v = s.first; v < high; v += s.increase) if (inside(v)) thick += at(v);
  if (thin) art += `<path d="${thin}" stroke="${EDGE}" stroke-width=".6" stroke-opacity=".45"/>`;
  return art + (thick ? `<path d="${thick}" stroke="${EDGE}" stroke-width="1.3"/>` : '');
}
const dayNumbers = ({ left, wide }: Plan, days: number, y: number, every = true) =>
  label(4, y, 'day', { size: 13, anchor: 'start' }) + upTo(days).filter((i) => every || i === 0 || i === days - 1).map((i) => label(left + (i + 0.5) * wide, y, String(i + 1), { size: 13 })).join('');
/** Marks the middle day, or the two days beside the middle place, and says what was given then. */
function middleMark({ left, wide, floor, k }: Plan, s: { first: Num; increase: Num; days: number }, y: number): string {
  const mid = middleDays(s.days), high = toNumber(progression(s)!.mean) * k, given = mid.map((d) => text(gift(s, d)));
  const frame = `<rect x="${(left + (mid[0] - 1) * wide).toFixed(2)}" y="${(floor - high).toFixed(2)}" width="${(mid.length * wide).toFixed(2)}" height="${high.toFixed(2)}" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
  return frame + label(clamp(left + (s.days / 2) * wide, 100, 300), y, mid.length === 1 ? `day ${mid[0]}, the middle: ${given[0]}` : `no middle day: half of ${given[0]} + ${given[1]}`);
}

/* The level line. */

export const SIZE = { x: 0, y: 0, w: 400, h: 280 };
export const goal = (c: Numbers) => `${coins(c.first)} on day 1 and ${c.increase} more each day, for ${c.days} days. Level the stairs to count them. Where should the line go?`;
/** Where the line opens. It is always below the mean. */
export const opening = (days: number) => 2 * Math.floor((days - 1) / 4);
export const last = settings;
export const lineWords = (c: Numbers, at: number) => `${coins(lineAt(c, at))} a day`;

/** The handle and the number of the line have the space left of the stairs to themselves. */
const FLOOR = 222, TOP = 48, HANDLE = 21;
function plan(c: Numbers): Plan {
  const wide = Math.min(44, 349 / c.days);
  return { wide, left: 43 + (349 - wide * c.days) / 2, floor: FLOOR, k: (FLOOR - TOP) / toNumber(progression(c)!.last) };
}
/** The setting that a dragged handle stands for. */
export function settingAt(c: Numbers, y: number): number {
  const { k, floor } = plan(c);
  return clamp(Math.round((((floor - y) / k - c.first) * 2) / c.increase), 0, last(c.days));
}
const awning = upTo(10).map((i) => `<path d="M${i * 40} 0h40v12a20 9 0 0 1-40 0Z" fill="${i % 2 ? '#fff6e0' : '#c4452f'}"/>`).join('');
/** Each part above the line stands where it was given. With the class `poured` on the drawing, it moves by --dx and --dy into its gap. */
export function drawing(c: Numbers, at: number): { art: string; handle: readonly [number, number]; moves: { x: number; y: number }[] } {
  const p = plan(c), line = lineAt(c, at), v = level(c, line), l = toNumber(line), y = p.floor - l * p.k, x = (day: number) => p.left + (day - 1) * p.wide;
  let art = `<rect x="0" y="0" width="400" height="${SIZE.h}" fill="#fbe8b8"/>${awning}<rect x="0" y="${p.floor}" width="400" height="${SIZE.h - p.floor}" fill="#e3b878"/><line x1="0" y1="${p.floor}" x2="400" y2="${p.floor}" stroke="#a56a3a" stroke-width="2"/>`;
  v.heights.forEach((h, i) => {
    const day = i + 1, high = toNumber(h);
    const empty = (low: number, up: number, look: string) => `<rect x="${(x(day) + 0.8).toFixed(2)}" y="${(p.floor - up * p.k).toFixed(2)}" width="${(p.wide - 1.6).toFixed(2)}" height="${((up - low) * p.k).toFixed(2)}" ${look}/>`;
    if (high < l) art += empty(high, l, `fill="#fffaf0" fill-opacity=".75" stroke="${TEAL}" stroke-width="1" stroke-dasharray="3 3" data-gap`);
    if (high > l) art += empty(l, high, `fill="none" stroke="${EDGE}" stroke-opacity=".5" stroke-width="1" stroke-dasharray="3 3"`);
    art += pile(p, day, 0, Math.min(high, l), c);
  });
  // What stands above the line, in the pieces that will move, and what will be left.
  const gone = new Map<number, number>(), moves = v.moves.map((m, i) => {
    const low = toNumber(m.bottom), size = toNumber(m.size), dx = (m.to - m.from) * p.wide, dy = (low - toNumber(m.onto)) * p.k;
    gone.set(m.from, (gone.get(m.from) ?? 0) + size);
    art += `<g class="move" style="--dx:${dx.toFixed(2)}px;--dy:${dy.toFixed(2)}px;--n:${i}">${pile(p, m.from, low, low + size, c, RED)}</g>`;
    return { x: x(m.from) + dx, y: p.floor - (low + size) * p.k + dy };
  });
  v.over.forEach((o, i) => { art += pile(p, i + 1, l, l + toNumber(o) - (gone.get(i + 1) ?? 0), c, RED); });
  // The number of the line stands clear of the handle's arrows: above them, or below where the awning is in the way.
  const number = y < 64 ? y + 38 : y - 28;
  art += `<line x1="${HANDLE}" y1="${y.toFixed(2)}" x2="396" y2="${y.toFixed(2)}" stroke="${TEAL}" stroke-width="2.5"/>` + label(HANDLE, number, text(line), { fill: TEAL }) + dayNumbers(p, c.days, 242);
  if (v.isLevel) art += `<g class="after">${middleMark(p, c, 267)}</g>`;
  return { art, handle: [HANDLE, y], moves };
}

/** Before the stairs are levelled, nothing is said about the guess. */
export function waiting(c: Numbers, at: number): string {
  if (at === 0) return 'The line is at the first gift. There are no gaps below it to fill.';
  if (at === last(c.days)) return 'The line is at the last gift. There are no coins above it to fill the gaps.';
  return 'Will the red coins above the line exactly fill the gaps below it?';
}
export function judge(c: Numbers, at: number): { right: boolean; state: 'wrong' | 'right'; words: string } {
  const v = level(c, lineAt(c, at)), r = progression(c)!, n = c.days;
  if (toNumber(v.left)) return { right: false, state: 'wrong', words: `Too low. ${at ? 'The gaps are full' : 'There are no gaps to fill'}, and ${coins(v.left)} ${equal(v.left, 1) ? 'is' : 'are'} still above the line.` };
  if (toNumber(v.room)) return { right: false, state: 'wrong', words: `Too high. ${at < last(n) ? 'All the red coins are used' : 'No coin stands above the line'}, and the gaps have room for ${html(v.room)} more.` };
  const pairs = n < 4 ? `Day ${n} fills the gap of day 1.` : n < 6 ? `Day ${n} fills the gap of day 1, and day ${n - 1} that of day 2.` : `Day ${n} fills the gap of day 1, day ${n - 1} that of day 2, and so on.`;
  return { right: true, state: 'right', words: `Level. ${pairs} The whole is ${sum(`${n} × ${html(r.mean)} = <b>${html(r.sum)}</b>`)} coins.` };
}
export function spokenLevel(c: Numbers, at: number): string {
  return `Stairs for ${c.days} days starting at ${c.first} with ${c.increase} more each day. Level line at ${spoken(lineAt(c, at))} coins a day.`;
}

/** Bhaskara's steps, entry 119. */
export function steps(c: Numbers): string[] {
  const r = progression(c)!, n = c.days, mid = middleDays(n);
  return [
    `The last day: ${sum(`${c.increase} × (${n} − 1) + ${c.first} = <b>${html(r.last)}</b>`)}. The gift grows once for each day after the first, so ${r.steps === 1 ? 'once' : `${r.steps} times`} in ${n} days. The dark coins at the bottom are the first gift.`,
    `The mean: ${sum(`(${html(r.last)} + ${c.first}) ÷ 2 = <b>${html(r.mean)}</b>`)}. The first and last days are over and short by the same amount, so half of both together is the level. ${mid.length === 1 ? `Day ${mid[0]} has just that.` : `With ${n} days no day has just that. It is also half of days ${mid[0]} and ${mid[1]} together: ${sum(`(${html(gift(c, mid[0]))} + ${html(gift(c, mid[1]))}) ÷ 2`)}.`}`,
    `The whole: ${sum(`${html(r.mean)} × ${n} = <b>${html(r.sum)}</b>`)}. After levelling, every day has the mean.`,
  ];
}

/* The stairs read backwards. */

export type Kind = 'first' | 'increase' | 'days';
interface Question { kind: Kind; name: string; goal: string; first?: number; increase?: number; days?: number; sum: number; unit: 'coin' | 'yojana'; min: number; max: number; start: number; less: string; more: string }
/** Entries 123, 124 and 126. In the second, the slider counts sevenths, because 80 is divided by 7 days. */
export const questions: readonly Question[] = [
  { kind: 'first', name: 'First gift', goal: '105 coins in 7 days, 3 more each day. Set the first gift so that the stairs hold just 105.', increase: 3, days: 7, sum: 105, unit: 'coin', min: 1, max: 12, start: 3, less: 'A smaller first gift', more: 'A larger first gift' },
  { kind: 'increase', name: 'Daily increase', goal: 'A king marches 2 yojanas on day 1. Set the daily increase so that he covers just 80 in 7 days.', first: 2, days: 7, sum: 80, unit: 'yojana', min: 7, max: 35, start: 10, less: 'A smaller daily increase', more: 'A larger daily increase' },
  { kind: 'days', name: 'Number of days', goal: '3 coins on day 1 and 2 more each day. Set the days so that the stairs hold just 360.', first: 3, increase: 2, sum: 360, unit: 'coin', min: 1, max: 24, start: 8, less: 'One day less', more: 'One day more' },
];
/** The stairs for a setting of the slider. */
export function guessed(q: Question, at: number): { first: number; increase: Num; days: number } {
  return { first: q.kind === 'first' ? at : q.first!, increase: q.kind === 'increase' ? { n: BigInt(at), d: 7n } : q.increase!, days: q.kind === 'days' ? at : q.days! };
}
const inUnits = (q: Question, x: Num) => of(x, q.unit === 'coin' ? 'coin' : 'yojana');
export function guessWords(q: Question, at: number): string {
  if (q.kind === 'days') return `${at} ${at === 1 ? 'day' : 'days'}`;
  return q.kind === 'first' ? coins(at) : `${inUnits(q, reduced(at))} more`;
}
const reduced = (at: number): Frac => add(guessed(questions[1]!, at).increase, 0);
export const sliderWords: Record<Kind, string> = { first: 'First gift:', increase: 'Each day:', days: 'He gives for' };

export function told(q: Question, at: number, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const s = guessed(q, at), r = progression(s)!, off = sub(r.sum, q.sum), n = toNumber(off), hold = q.kind === 'increase' ? 'This march covers' : 'These stairs hold';
  if (n && idle) return { right: false, state: 'idle', words: `${hold} ${inUnits(q, r.sum)}. The goal is ${q.sum}.` };
  if (n) return { right: false, state: 'wrong', words: `${hold} ${inUnits(q, r.sum)}. That is ${html(n < 0 ? sub(0, off) : off)} too ${n < 0 ? 'few' : 'many'}.` };
  if (q.kind === 'first') return { right: true, state: 'right', words: `Yes, <b>${coins(at)}</b>. Levelled, 105 coins are ${html(r.mean)} a day, and that is day 4. Go down 3 steps of 3 from there, and you are at ${at}.` };
  if (q.kind === 'increase') return { right: true, state: 'right', words: `Yes, <b>${html(reduced(at))}</b>, or ${sum('22 ÷ 7')}. Levelled, the way is ${html(r.mean)} a day, and that is day 4. It takes 3 equal steps to climb there from 2. (22/7 is exact here. It isn’t π.)` };
  return { right: true, state: 'right', words: `Yes, <b>${at} days</b>. Levelled, 360 coins are ${html(r.mean)} a day, and ${sum(`${at} × ${html(r.mean)} = 360`)}.` };
}
export function spokenBack(q: Question, at: number): string {
  const s = guessed(q, at), r = progression(s)!;
  return `Stairs total ${spoken(r.sum)} against target ${q.sum}.`;
}

export const BACK = { x: 0, y: 0, w: 400, h: 246 };
export function backDrawing(q: Question, at: number): string {
  const s = guessed(q, at), r = progression(s)!, most = progression(guessed(q, q.max))!, floor = 200, top = 74, now = toNumber(r.sum), right = now === q.sum;
  const wide = q.kind === 'days' ? 356 / q.max : 40, p: Plan = { wide, left: q.kind === 'days' ? 34 : 72, floor, k: (floor - top) / toNumber(most.last) };
  const scale = 368 / toNumber(most.sum), end = 16 + now * scale, want = 16 + q.sum * scale, bar = (from: number, to: number, fill: string) => `<rect x="${from.toFixed(2)}" y="24" width="${(to - from).toFixed(2)}" height="14" fill="${fill}"/>`;
  let art = `<rect x="0" y="0" width="400" height="${BACK.h}" fill="#fbe8b8"/><rect x="0" y="${floor}" width="400" height="${BACK.h - floor}" fill="#e3b878"/><line x1="0" y1="${floor}" x2="400" y2="${floor}" stroke="#a56a3a" stroke-width="2"/>`;
  // The bar says how much the stairs hold, and the mark how much they should.
  art += bar(16, 384, '#fffaf0') + bar(16, Math.min(end, want), right ? TEAL : BASE) + (end > want ? bar(want, end, RED) : '') + `<rect x="16" y="24" width="368" height="14" fill="none" stroke="${EDGE}" stroke-width="1"/>`;
  art += `<line x1="${want.toFixed(2)}" y1="19" x2="${want.toFixed(2)}" y2="43" stroke="${INK}" stroke-width="3"/>` + label(clamp(want, 40, 350), 14, `wanted ${q.sum}`) + label(clamp(end, 26, 374), 56, text(r.sum), { fill: right ? TEAL : INK });
  for (const i of upTo(s.days)) art += pile(p, i + 1, 0, toNumber(gift(s, i + 1)), { first: s.first, increase: toNumber(s.increase) }, undefined, q.unit === 'coin');
  art += dayNumbers(p, s.days, 218, q.kind !== 'days');
  if (!right) return art;
  const y = floor - toNumber(r.mean) * p.k;
  return art + `<line x1="16" y1="${y.toFixed(2)}" x2="396" y2="${y.toFixed(2)}" stroke="${TEAL}" stroke-width="2.5"/>` + label(20, y - 7, `level: ${text(r.mean)}`, { fill: TEAL, anchor: 'start' }) + middleMark(p, s, 239);
}

/** Bhaskara's steps for each question: entry 122, the rule after 123, and entry 125. */
export function backSteps(q: Question): string[] {
  if (q.kind === 'first') {
    const r = firstOf({ increase: q.increase!, days: q.days!, sum: q.sum })!;
    return [
      `Divide the sum by the days: ${sum(`105 ÷ 7 = <b>${html(r.mean)}</b>`)}. That undoes the last multiplication, and gives the middle day.`,
      `Half of the increase, times the days less one: ${sum(`${html(r.half)} × (7 − 1) = <b>${html(r.climb)}</b>`)}. That is the climb from day 1 to the middle, because the middle is half of the way up.`,
      `Take the climb off the middle: ${sum(`${html(r.mean)} − ${html(r.climb)} = <b>${html(r.first)}</b>`)}, the first gift.`,
    ];
  }
  if (q.kind === 'increase') {
    const r = increaseOf({ first: q.first!, days: q.days!, sum: q.sum })!;
    return [
      `Divide the way by the days: ${sum(`80 ÷ 7 = <b>${html(r.mean)}</b>`)}, the march of the middle day.`,
      `Take off the first day: ${sum(`${html(r.mean)} − 2 = <b>${html(r.climb)}</b>`)}, the climb from day 1 to the middle.`,
      `Divide by half of the days less one: ${sum(`(7 − 1) ÷ 2 = ${html(r.steps)}`)}, and ${sum(`${html(r.climb)} ÷ ${html(r.steps)} = <b>${html(r.increase)}</b>`)}. The climb to the middle is ${html(r.steps)} equal steps, so one step is the increase.`,
    ];
  }
  const r = daysOf({ first: q.first!, increase: q.increase!, sum: q.sum })!, side = html(r.grown!);
  return [
    `Multiply the sum by twice the increase: ${sum(`360 × ${html(r.twice)} = <b>${html(r.product)}</b>`)}.`,
    `Take half of the increase from the first gift, square it, and add: ${sum(`(3 − ${html(r.half)})² = ${html(r.square)}`)}, and ${sum(`${html(r.product)} + ${html(r.square)} = <b>${html(r.squared)}</b>`)}. That is a square number.`,
    `Its square root is <b>${html(r.root!)}</b>.`,
    `Take off the first gift and add half of the increase: ${sum(`${html(r.root!)} − 3 + ${html(r.half)} = <b>${side}</b>`)}.`,
    `Divide by the increase: ${sum(`${side} ÷ 2 = <b>${html(r.days!)}</b>`)} days.`,
  ];
}
