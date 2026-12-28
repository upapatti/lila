/** Doubling every day, entries 127 to 129: the guess, the climb by squaring, Bhaskara's notes, and the picture of the sum. */
import { toNumber } from '../maths/fraction.ts';
import { COINS, type Coin, type Note, coins, daily, fewest, power, progression } from '../maths/doubling.ts';
import { text } from './show.ts';

export interface Choice { name: string; first: number; by: number; days: number; own?: true }
/** Bhaskara's two examples, then doubling for any number of days, which is ours. */
export const choices: readonly Choice[] = [
  { name: 'Doubled, 30 days', first: 2, by: 2, days: 30 },
  { name: 'Tripled, 7 days', first: 2, by: 3, days: 7 },
  { name: 'Doubled, your days', first: 2, by: 2, days: 20, own: true },
];
/** Days to choose from. Fewer than 5 leave nothing to plan. */
export const DAYS = [5, 30] as const;

const INK = '#22261f', TEAL = '#0f625f', RED = '#b5401f', GOLD = '#f0bd3c';
const label = (x: number, y: number, s: string, { size = 14, fill = INK, anchor = 'middle', weight = 700 } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}">${s}</text>`;
const small = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const count = (n: number) => small[n] ?? String(n);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** The multiplier as a thing that can be counted. */
const things = (by: number, n: number) => `${by === 2 ? 'two' : 'three'}${n === 1 ? '' : 's'}`;

/* The guess. */

/** Guesses go up ten times at a step, from 10² to 10¹². */
export const GUESS = { min: 2, max: 12, start: 4 } as const;
const sizes = ['', ' thousand', ' million', ' billion', ' trillion'];
export const guessWords = (g: number) => `${10 ** (g % 3)}${sizes[Math.floor(g / 3)]}`;
const gift = '2 shells today, 4 tomorrow, and double again every day.';
export const guessGoal = `${gift} Guess the total after 30 days.`;
/** Above the picture once the guess has been tried. */
export const guessDone = `${gift} Here are the 30 days.`;
export const guessStart = 'How many shells is that in all? Move the slider, then see the thirty days.';

const story = choices[0]!;
const table = daily(story.first, story.by, story.days), total = table.at(-1)!.total;
/** The first day when everything given so far is at least the guess. Undefined when 30 days are not enough. */
export const passed = (g: number): number | undefined => { const i = table.findIndex((d) => d.total.n >= 10n ** BigInt(g)); return i < 0 ? undefined : i + 1; };

const coinWords: Record<Coin, readonly [string, string]> = { nishka: ['nishka', 'nishkas'], dramma: ['dramma', 'drammas'], pana: ['paṇa', 'paṇas'], kakini: ['kākiṇī', 'kākiṇīs'], shell: ['shell', 'shells'] };
const money = coins(total.n), amounts = (Object.keys(COINS) as Coin[]).map((c) => `${money[c]} ${coinWords[c][money[c] === 1n ? 0 : 1]}`);
export const moneyWords = `${amounts.slice(0, -1).join(', ')} and ${amounts.at(-1)}`;

/** Right when the guess has as many digits as the total. */
export function judge(g: number): { right: boolean; state: 'wrong' | 'right'; words: string } {
  const day = passed(g), right = g + 1 === String(total.n).length;
  const how = right ? `Good guess: it has the right number of digits. The total passed it on day ${day}`
    : day === undefined ? 'Too high. Even thirty days don’t get there'
      : `${day <= 24 ? 'Far too low' : 'Too low'}. The total passed your guess on day ${day}`;
  return { right, state: right ? 'right' : 'wrong', words: `${how}. In all he gives <b>${total.n}</b> shells. As money that is ${moneyWords}.` };
}

export const SIZE = { x: 0, y: 0, w: 400, h: 206 };
const ground = (y: number) => `<rect x="0" y="0" width="400" height="206" fill="#fbe8b8"/><rect x="0" y="${y}" width="400" height="${206 - y}" fill="#e3b878"/><line x1="0" y1="${y}" x2="400" y2="${y}" stroke="#a56a3a" stroke-width="2"/>`;
const shell = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="5.4" fill="#fffaf0" stroke="#a8804c" stroke-width="1.2"/><path d="M${x - 4} ${y}h8" stroke="#a8804c" stroke-width="1.2" stroke-dasharray="1.4 1"/>`;
/** A heap of shells, widest at the bottom. */
function heap(n: number, x: number, y: number, wide: number): string {
  let art = '', left = n;
  for (let row = 0; left > 0; row++) {
    const here = Math.min(left, Math.max(1, wide - row));
    for (let i = 0; i < here; i++) art += shell(x + (i - (here - 1) / 2) * 15, y - 6 - row * 9.5);
    left -= here;
  }
  return art;
}

/** The first four days as heaps, and a mound for the guess. The mound grows with the guess but is not to scale. */
export function guessing(g: number): string {
  const y = 172, days = [[26, 2, 2], [76, 4, 3], [142, 8, 4], [228, 16, 6]] as const;
  const s = (g - GUESS.min) / (GUESS.max - GUESS.min), w = 14 + 40 * s, h = 12 + 84 * s, x = 338;
  let art = ground(y);
  for (let i = 0; i < 10; i++) art += `<path d="M${i * 40} 0h40v18a20 10 0 0 1-40 0Z" fill="${i % 2 ? '#fff6e0' : '#c4452f'}"/>`;
  days.forEach(([at, n, wide], i) => { art += heap(n, at, y, wide) + label(at, 192, `day ${i + 1}`, { size: 13 }) + label(at, y - 16 - 9.5 * Math.ceil(i === 3 ? 4 : i === 2 ? 3 : i ? 2 : 1), String(n), { size: 16 }); });
  art += `<path d="M${x - w} ${y}Q${x - w * 0.55} ${y - h * 0.95} ${x} ${y - h}Q${x + w * 0.55} ${y - h * 0.95} ${x + w} ${y}Z" fill="#fffaf0" stroke="#a8804c" stroke-width="2" stroke-dasharray="6 4"/>`;
  art += label(x, 192, '30 days', { size: 13 }) + label(x, y - h - 26, 'your guess', { size: 13, fill: TEAL }) + label(x, y - h - 9, guessWords(g), { size: 16, fill: TEAL });
  return art;
}

/** Everything given so far, day by day, up to day `upto`. The heights are to scale, and so is the line of the guess. */
export function thirty(g: number, upto: number): string {
  const y = 176, high = 146, step = 372 / story.days, all = toNumber(total);
  let art = ground(y);
  table.slice(0, upto).forEach((d, i) => {
    const h = Math.max(1, (toNumber(d.total) / all) * high);
    art += `<rect x="${14 + i * step + 1}" y="${y - h}" width="${step - 2}" height="${h}" fill="${i + 1 >= (passed(g) ?? Infinity) ? RED : '#c98a12'}"/>`;
  });
  for (const d of [1, 10, 20, 30]) art += label(d === 1 ? 14 : d === 30 ? 386 : 14 + (d - 0.5) * step, 194, `day ${d}`, { size: 13, anchor: d === 1 ? 'start' : d === 30 ? 'end' : 'middle' });
  if (upto < story.days) art += label(14, 26, `Day ${upto}: ${table[upto - 1]!.total.n} shell${table[upto - 1]!.total.n === 1n ? '' : 's'} so far`, { size: 16, anchor: 'start' });
  else {
    art += label(14, 26, `${total.n} shells`, { size: 20, anchor: 'start' });
    [`${amounts[0]},`, `${amounts[1]}, ${amounts[2]},`, `${amounts[3]} and ${amounts[4]}`].forEach((s, i) => { art += label(14, 47 + i * 18, s, { anchor: 'start', weight: 600 }); });
  }
  const line = (10 ** g / all) * high;
  if (line > high) return art + label(14, 108, 'Your guess is off the top.', { size: 13, anchor: 'start', fill: TEAL });
  return art + `<line x1="6" y1="${y - line}" x2="394" y2="${y - line}" stroke="${TEAL}" stroke-width="2.5" stroke-dasharray="7 4"/>` + label(14, y - line - 7, `your guess: ${guessWords(g)}`, { size: 13, anchor: 'start', fill: TEAL });
}

/* The climb. */

export interface Press { note: Note; /** How many of the multiplier there are after it. */ count: number }
export const now = (trail: readonly Press[]) => trail.at(-1)?.count ?? 1;
/** Adds a press, or gives null when it would go past the last day. */
export function press(trail: readonly Press[], note: Note, days: number): Press[] | null {
  const to = note === 'square' ? 2 * now(trail) : now(trail) + 1;
  return to > days ? null : [...trail, { note, count: to }];
}
export const climbGoal = (c: Choice) => `To find the total, first multiply ${c.days} ${things(c.by, 2)} together, in as few presses as you can.`;
export const presses = (trail: readonly Press[]) => `Presses: ${trail.length}`;

const twice = (n: number, by: number) => `${count(n)} ${things(by, n)}`;
/** The last press as a sum, and what it did to the count. */
function did(c: Choice, trail: readonly Press[]): string {
  const last = trail.at(-1)!, before = now(trail.slice(0, -1)), was = text(power(c.by, before).value), is = text(power(c.by, last.count).value);
  return last.note === 'square'
    ? `<b>${was} × ${was} = ${is}</b>. ${capital(twice(before, c.by))} times ${twice(before, c.by)} makes ${twice(last.count, c.by)}.`
    : `<b>${was} × ${c.by} = ${is}</b>. One more ${things(c.by, 1)} makes ${twice(last.count, c.by)}.`;
}
export function climbed(c: Choice, trail: readonly Press[]): { right: boolean; done: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const at = now(trail), n = trail.length, best = fewest(c.days);
  if (!n) return { right: false, done: false, state: 'idle', words: `Why ${c.days} ${things(c.by, 2)}? They take the first gift to the gift of day ${c.days + 1}, and the total is a short step from there. You start with a single ${c.by}. Each bead is one ${things(c.by, 1)}.` };
  if (at < c.days) return { right: false, done: false, state: 'idle', words: did(c, trail) + (2 * at > c.days ? ` Squaring again would go past ${c.days}.` : '') };
  if (n > best) return { right: false, done: true, state: 'wrong', words: `${did(c, trail)} You are there, in ${n} presses. It can be done in ${best}. Take some back, or start again.` };
  const made = `Yes, ${n} presses, the fewest with these two buttons. ${c.days} ${things(c.by, 2)} multiplied together make <b>${text(power(c.by, c.days).value)}</b>.`, sum = text(progression(c.first, c.by, c.days)!.sum);
  // Bhaskara's first gift is 2, so with doubling it counts as one of the twos.
  return { right: true, done: true, state: 'right', words: c.by === 2
    ? `${made} That is the gift of day ${c.days}, because the first gift is itself a two. Double it for the gift of day ${c.days + 1}, take off the first gift, 2, and you have the total: <b>${sum}</b>.`
    : `${made} Times the first gift, 2, that is the gift of day ${c.days + 1}. Take off the first gift, halve the rest, and you have the total: <b>${sum}</b>.` };
}

const place = (days: number) => { const step = Math.min(44, 356 / (days - 1)), x0 = 200 - (step * (days - 1)) / 2; return { step, r: Math.min(11, step * 0.42), at: (n: number) => x0 + (n - 1) * step }; };
/** One bead for each time the multiplier is taken. The last press shows as two groups: two equal ones for a square, and one bead more for a multiplication. */
export function climbing(c: Choice, trail: readonly Press[]): string {
  const { r, at } = place(c.days), here = now(trail), last = trail.at(-1), before = last ? now(trail.slice(0, -1)) : 1, y = 142;
  let art = ground(188) + label(200, 34, text(power(c.by, here).value), { size: 27 }) + label(200, 55, `${here} of ${c.days} ${things(c.by, c.days)}`);
  art += `<line x1="${at(1)}" y1="${y}" x2="${at(c.days)}" y2="${y}" stroke="#a56a3a" stroke-width="2"/>`;
  trail.forEach((p, i) => {
    const a = at(now(trail.slice(0, i))), b = at(p.count), high = Math.min(100, 16 + (b - a) * 0.62);
    art += `<path d="M${a} ${y - r - 2}Q${(a + b) / 2} ${y - r - 2 - high} ${b} ${y - r - 2}" fill="none" stroke="${p.note === 'square' ? RED : TEAL}" stroke-width="${i === trail.length - 1 ? 3.5 : 1.8}" stroke-linecap="round"/>`;
  });
  for (let n = 1; n <= c.days; n++) {
    const fill = n > here ? '#fff8e6' : !last || n <= before ? GOLD : last.note === 'square' ? '#e58a63' : '#5fb3a8';
    art += `<circle cx="${at(n)}" cy="${y}" r="${r}" fill="${fill}" stroke="${n > here ? '#c49a5c' : '#6b4326'}" stroke-width="1.4"/>` + (r > 9 && n <= here ? label(at(n), y + 5, String(c.by)) : '');
  }
  const group = (from: number, to: number, fill: string) => {
    const a = at(from) - r * 0.8, b = at(to) + r * 0.8, top = y + r + 5;
    return `<path d="M${a} ${top}v5H${b}v-5" fill="none" stroke="${fill}" stroke-width="2"/>` + label((a + b) / 2, top + 20, String(to - from + 1), { fill });
  };
  if (last) art += group(1, before, INK) + group(before + 1, here, last.note === 'square' ? RED : TEAL);
  return art;
}
/** The drawing in words. */
export const climbWords = (c: Choice, trail: readonly Press[]) => `The number is ${text(power(c.by, now(trail)).value)}, which is ${now(trail)} of the ${c.days} ${things(c.by, c.days)}.`;

/* Bhaskara's method. */

export const ROOM = { x: 0, y: 0, w: 400, h: 232 };
/** The notes, one row each. `down` rows are written, and the lowest `up` of them have been followed. */
function notes(c: Choice, down: number, up: number, lit: readonly number[]): string {
  const rows = power(c.by, c.days).notes, y = (i: number) => 44 + i * 23;
  let art = `<rect x="0" y="0" width="400" height="232" fill="#fbe8b8"/>` + label(60, 18, 'count') + label(165, 18, 'note') + label(310, 18, up ? 'the climb' : '');
  rows.slice(0, down).forEach((n, i) => {
    if (lit.includes(i)) art += `<rect x="12" y="${y(i) - 16}" width="376" height="22" rx="5" fill="#fff6dc"/>`;
    art += label(60, y(i), String(n.count), { size: 16 });
    art += `<rect x="124" y="${y(i) - 14}" width="82" height="18" rx="9" fill="${n.note === 'square' ? RED : TEAL}"/>` + label(165, y(i), n.note, { size: 13, fill: '#fff' });
    if (i >= rows.length - up) art += label(310, y(i), text(n.value), { size: 16 });
  });
  if (down === rows.length) art += label(60, y(down), '0', { size: 16, fill: '#6b5a3a' });
  // The way to read: down while the notes are written, up when they are followed.
  const x = up ? 235 : 100, from = up ? y(rows.length - 1) : 30, to = up ? y(rows.length - up) - 12 : y(down - 1), d = up ? -1 : 1;
  return art + `<line x1="${x}" y1="${from}" x2="${x}" y2="${to - 6 * d}" stroke="#a56a3a" stroke-width="2.5"/><polygon points="${x},${to} ${x - 5},${to - 8 * d} ${x + 5},${to - 8 * d}" fill="#a56a3a"/>`;
}

/** How many gifts the picture of the sum has room for. */
const shown = (by: number) => (by === 2 ? 4 : 3);
const colours = [['#0f625f', '#fff'], ['#f0bd3c', INK], ['#b5401f', '#fff'], ['#7a2f55', '#fff']] as const;
/** The first gifts as bars. Each needs its own length again, once less than the multiplier, to reach the next. `together` drops those pieces into the bar of the next gift. */
export function gifts(c: Choice, together: boolean): string {
  const n = shown(c.by), days = daily(c.first, c.by, n), next = toNumber(progression(c.first, c.by, n)!.next), k = 326 / next, x0 = 62, row = 38;
  const bar = (x: number, y: number, size: number, fill: string, ink: string, s: string, ghost = false) =>
    `<rect x="${x}" y="${y}" width="${size * k}" height="26" fill="${fill}" stroke="${INK}" stroke-width="1"${ghost ? ' fill-opacity="0.35" stroke-dasharray="4 3"' : ''}/>` + label(x + (size * k) / 2, y + 18, s, { fill: ghost ? INK : ink, size: size * k < 14 ? 13 : 14 });
  let art = `<rect x="0" y="0" width="400" height="232" fill="#fbe8b8"/>`, y = 12;
  days.forEach(({ gift }, i) => {
    const g = toNumber(gift), [fill, ink] = colours[i]!;
    art += label(8, y + 18, `day ${i + 1}`, { size: 13, anchor: 'start' }) + bar(x0, y, g, fill, ink, String(g));
    for (let m = 1; m < c.by; m++) art += bar(x0 + m * g * k, y, g, fill, ink, String(g), true);
    y += row;
  });
  art += label(8, y + 18, 'next', { size: 13, anchor: 'start' });
  if (!together) return art + bar(x0, y, next, '#fff8e6', INK, String(next));
  art += bar(x0, y, c.first, '#fff8e6', INK, String(c.first));
  days.forEach(({ gift }, i) => { const g = toNumber(gift), [fill, ink] = colours[i]!; for (let m = 1; m < c.by; m++) art += bar(x0 + m * g * k, y, g, fill, ink, String(g)); });
  const a = x0 + c.first * k + 1, b = x0 + 326, top = y + 30;
  return art + `<path d="M${a} ${top}v5H${b}v-5" fill="none" stroke="${INK}" stroke-width="2"/>` + label((a + b) / 2, top + 22, `all the gifts${c.by === 2 ? '' : ', twice'}`);
}
/** The last step of the rule: the power less one, counted in first gifts. Not to scale, because 1 would be too thin to see. */
export function counted(c: Choice): string {
  const s = progression(c.first, c.by, c.days)!, two = c.by === 2;
  const bar = (x: number, wide: number, fill: string, ink: string, words: string) => `<rect x="${x}" y="50" width="${wide}" height="34" fill="${fill}" stroke="${INK}" stroke-width="1"/>` + label(x + wide / 2, 73, words, { fill: ink, size: 16 });
  return `<rect x="0" y="0" width="400" height="232" fill="#fbe8b8"/>` + label(200, 34, `${c.days} ${things(c.by, 2)} multiplied together: ${text(s.power.value)}`, { size: 15 })
    + bar(20, 32, '#fff8e6', INK, '1') + bar(52, 328, TEAL, '#fff', text(s.lessened))
    + `<path d="M53 90v6H380v-6" fill="none" stroke="${INK}" stroke-width="2"/>` + label(216, 116, `all ${c.days} gifts${two ? '' : ', twice'}, counted in first gifts`)
    + label(200, 162, `${text(s.lessened)} ÷ ${c.by - 1} × ${c.first} =`, { size: 16 }) + label(200, 188, `${text(s.sum)} shells`, { size: 20 }) + label(200, 218, 'The bar is not to scale.', { size: 13, weight: 500 });
}

/** Bhaskara's steps with these numbers: the notes on the way down, the climb, and then the sum. */
export function method(c: Choice): { art: string; caption: string }[] {
  const s = progression(c.first, c.by, c.days)!, rows = s.power.notes, all = rows.length, n = shown(c.by), few = progression(c.first, c.by, n)!, two = things(c.by, 2), one = things(c.by, 1);
  const write = (i: number) => {
    const { count: k, note, left } = rows[i]!;
    return note === 'square'
      ? `${k} is even: ${k} ${things(c.by, k)} are ${left} ${things(c.by, left)} times ${left} ${things(c.by, left)}. So halve it, and note <b>square</b>.`
      : `${k} is odd, so one ${one} is left without a partner. Take it off, which leaves ${left}, and note <b>multiply</b>.`;
  };
  const follow = (i: number) => {
    const { count: k, note, value } = rows[i]!, below = text(rows[i + 1]!.value);
    return `<b>${note}</b>: ${below} × ${note === 'square' ? below : c.by} = ${text(value)}, which is ${twice(k, c.by)}`;
  };
  const rest = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i);
  const again = c.by === 2 ? 'as much again' : 'twice as much again', every = c.by === 2 ? 'every gift so far' : 'twice every gift so far', small = daily(c.first, c.by, n);
  return [
    { art: notes(c, 1, 0, [0]), caption: `Start with the ${c.days} days. ${write(0)}` },
    { art: notes(c, 2, 0, [1]), caption: write(1) },
    { art: notes(c, all, 0, rest(2, all)), caption: `Go on until nothing is left. The last note is always <b>multiply</b>, because the count always comes down to 1, and 1 is odd.` },
    { art: notes(c, all, 3, rest(all - 3, all)), caption: `Now follow the notes from the last back to the first, because the way up undoes the way down. The lowest sets down a single ${c.by}. The next says ${follow(all - 2)}. The next says ${follow(all - 3)}.` },
    { art: notes(c, all, all, rest(0, all - 3)), caption: `Follow the rest to the top. The counts come back in turn and end at ${c.days}, so all the ${two} are in. The number there is <b>${text(s.power.value)}</b>.` },
    { art: gifts(c, false), caption: `Now the sum. These are the first ${count(n)} gifts, and the one that would come next. Each gift needs ${again} to reach the next, because the next is ${c.by === 2 ? 'twice' : 'three times'} as big.` },
    { art: gifts(c, true), caption: `Drop those pieces down. The next gift is one extra first gift plus ${every}. So take off the extra one, and divide by ${c.by} − 1 = ${c.by - 1}: (${text(few.next)} − ${c.first}) ÷ ${c.by - 1} = ${text(few.sum)}, which is ${small.map((d) => text(d.gift)).join(' + ')}.` },
    { art: counted(c), caption: `For ${c.days} days the rule does the same, with 1 in place of the first gift: ${text(s.power.value)} − 1 = ${text(s.lessened)}. Divide by ${c.by} − 1, which gives ${text(s.quotient)}. Multiply by the first gift, ${c.first}, at the end. The total is <b>${text(s.sum)}</b> shells.` },
  ];
}
