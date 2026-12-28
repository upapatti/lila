/** Four fountains and one cistern, entries 94 and 95: open them, guess for all four, then see why speeds add. */
import { type Frac, type Num, add, equal, floor, frac, mul, sign, sub, toNumber } from '../maths/fraction.ts';
import { average, filled, quickest, together, total } from '../maths/cistern.ts';
import { html, text } from './show.ts';

/** Bhaskara's four times (95), in parts of a day. */
export const BOOK: readonly Frac[] = [frac(1), frac(1, 2), frac(1, 3), frac(1, 6)];
/** The times people can choose from. Each fills a whole number of cisterns in a day. */
export const TIMES: readonly Frac[] = [frac(1), frac(1, 2), frac(1, 3), frac(1, 4), frac(1, 6)];
export const NAMES = ['first', 'second', 'third', 'fourth'] as const;
export const COLOURS = ['#a8461c', '#2f6e49', '#7a4a9c', '#9a6a00'] as const;
/** How long a day lasts on the screen, in milliseconds. */
export const DAY = 6000;

/** The guess slider goes through 1/30, 1/29, up to 1/1 of a day, so it can meet the answer for every choice of times. */
export const GUESS = { min: 1, max: 30 };
export const guessAt = (at: number) => frac(1, GUESS.min + GUESS.max - at);
export const isRight = (guess: Num, times: readonly Frac[]) => equal(guess, together(times)!.time);
/** Where the slider starts: a quarter of a day, or a third when a quarter is right. */
export const startFor = (times: readonly Frac[]) => { const quarter = GUESS.max - 3; return isRight(guessAt(quarter), times) ? quarter + 1 : quarter; };

export const inDays = (t: Num, write: (x: Num) => string = html) => (equal(t, 1) ? '1 day' : `${write(t)} of a day`);
/** A fraction for screen readers. */
export const plain = (x: Num) => { const { n, d } = add(x, 0); return d === 1n ? `${n}` : `${n}/${d}`; };
/** The same time in hours and minutes, to the nearest minute. Hours are ours: Bhaskara gives parts of a day. */
export function inHours(t: Num): string {
  const exact = mul(t, 1440), minutes = floor(add(exact, frac(1, 2))), h = Math.floor(minutes / 60), m = minutes % 60;
  const say = (n: number, one: string) => (n ? [`${n} ${one}${n === 1 ? '' : 's'}`] : []);
  return `${equal(exact, minutes) ? '' : 'about '}${[...say(h, 'hour'), ...say(m, 'minute')].join(' ')}`;
}
const cisterns = (n: Num) => `${html(n)} ${equal(n, 1) ? 'cistern' : 'cisterns'}`;
const list = (all: readonly string[]) => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`);
const plus = (all: readonly Num[]) => all.map((x) => html(x)).join(' + ');
/** Keeps a sum on one line. */
const sum = (s: string) => `<span class="sum">${s}</span>`;

export const goal = 'Tap the fountains to open them. How long will all four together take to fill the cistern?';
export const opening = 'Open one, two or three, and see how long they take. The cistern is covered for all four until you try a guess.';

const chosen = (times: readonly Frac[], open: readonly boolean[]) => times.filter((_, i) => open[i]);
/** How long the open fountains take, or null when none is open. */
export const timeOf = (times: readonly Frac[], open: readonly boolean[]) => together(chosen(times, open))?.time ?? null;

/** What the open fountains do. All four stay a secret until the guess has been right. */
export function said(times: readonly Frac[], open: readonly boolean[], solved: boolean, running = false): string {
  const names = NAMES.filter((_, i) => open[i]), time = timeOf(times, open);
  if (!time) return opening;
  if (names.length === 4 && !solved) return 'All four are open, and the cistern is covered. Set your guess, then try it.';
  const who = names.length === 4 ? 'All four' : names.length === 1 ? `The ${names[0]} fountain` : `The ${list(names)} fountains`;
  if (running) return `${who} ${names.length === 1 ? 'is' : 'are'} open. The water is rising.`;
  if (names.length === 1) return `${who} alone fills the cistern in <b>${inDays(time)}</b>.`;
  return `${who} together fill the cistern in <b>${inDays(time)}</b>. That is less than any of them takes alone.`;
}

/** The guess setting nearest to the average of the times. */
export const averageAt = (times: readonly Frac[]) => {
  const mean = average(times)!, off = (at: number) => { const d = sub(guessAt(at), mean); return sign(d) < 0 ? sub(0, d) : d; };
  let best = GUESS.min;
  for (let at = GUESS.min; at <= GUESS.max; at++) if (sign(sub(off(at), off(best))) < 0) best = at;
  return best;
};

/** How the guess went. */
export function judge(at: number, times: readonly Frac[]): { right: boolean; state: 'wrong' | 'right'; words: string } {
  const guess = guessAt(at), { quotients, sum: all, time } = together(times)!, fast = quickest(times)!, name = NAMES[times.indexOf(fast)]!;
  if (equal(guess, time)) return { right: true, state: 'right', words: `✓ Solved! Just full, after <b>${inDays(time)}</b>. In a whole day the four would fill ${sum(`${plus(quotients)} = ${html(all)}`)} cisterns, so one cistern takes ${sum(`1 ÷ ${html(all)} = ${html(time)}`)} of a day.` };
  const hint = 'How many cisterns would each fountain fill in a whole day?';
  const alone = `the ${name} fountain alone needs ${equal(guess, fast) ? 'just that long' : `only ${inDays(fast)}`}`;
  if (at === averageAt(times)) return { right: false, state: 'wrong', words: `Too long. ${inDays(guess)} is ${equal(guess, average(times)!) ? '' : 'close to '}the average of the four times, but ${alone}. ${hint}` };
  if (sign(sub(guess, fast)) >= 0) return { right: false, state: 'wrong', words: `Too long. After ${inDays(guess)} the cistern has run over. ${alone.replace('t', 'T')}, and more fountains can only be quicker.` };
  return { right: false, state: 'wrong', words: sign(sub(guess, time)) > 0 ? `Too long. After ${inDays(guess)} the cistern has run over. ${hint}` : `Too short. After ${inDays(guess)} the cistern isn’t full yet. ${hint}` };
}

/** Screen-reader summary of the cistern scene, without Unicode fractions. */
export function spokenScene(times: readonly Frac[], open: readonly boolean[], gone: number | null, guess: Num): string {
  const active = NAMES.filter((_, i) => open[i]);
  const taps = active.length ? `Open: ${list(active)}.` : 'All four fountains are closed.';
  const tank = gone === null ? 'The cistern is covered.' : gone === 0 ? 'The cistern is empty.' : 'Water is in the cistern.';
  return `Four fountains with fill times ${times.map((t) => inDays(t, plain)).join(', ')}. ${taps} ${tank} Current guess: ${inDays(guess, plain)}.`;
}

const INK = '#2a1f2d', WATER = '#3f8fa8', STONE = '#c9a88c', DARK = '#8d6b58';
const rect = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${look}/>`;
const line = (x1: number, y1: number, x2: number, y2: number, look: string) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${look}/>`;
const label = (x: number, y: number, words: string, fill = INK, anchor = 'middle', size = 16) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${words}</text>`;

export const SIZE = { x: 0, y: 0, w: 400, h: 234 };
/** The inside of the cistern. */
export const TANK = { x: 34, y: 98, w: 332, h: 74 };
const BAR = { x: 20, y: 201, w: 360, h: 13 };
/** The middle of each fountain, above the four buttons. */
export const spout = (i: number) => 50 + i * 100;
/** How high the water is drawn. A cistern that is not full always shows a gap. */
export const heightOf = (level: number) => (level >= 1 ? TANK.h : Math.max(0, Math.min(TANK.h - 6, level * TANK.h)));

export interface View {
  times: readonly Frac[]; open: readonly boolean[];
  /** How much of the day has gone by. Null when the cistern is covered. */
  gone: number | null;
  guess: Num;
  /** Writes on the water how many cisterns each fountain fills in a day. Only for a full cistern, once the guess has been right. */
  speeds?: boolean;
}
export function drawing({ times, open, gone, guess, speeds = false }: View): string {
  const sums = together(chosen(times, open)), level = gone === null || !sums ? 0 : gone * toNumber(sums.sum);
  // Rounding must not make a full cistern look as if it ran over.
  const over = level > 1 + 1e-9, h = heightOf(level > 1 - 1e-9 ? 1 : level), top = TANK.y + TANK.h - h, floorY = TANK.y + TANK.h;
  let out = rect(0, 0, 400, SIZE.h, 'fill="#f7dfc4"') + rect(0, 6, 400, 176, 'fill="#e6c7a6"') + [36, 66].map((y) => line(0, y, 400, y, 'stroke="#d5b190" stroke-width="1.5"')).join('') + rect(0, 0, 400, 7, `fill="${STONE}"`)
    + rect(0, 180, 400, 54, 'fill="#f6e9dd"') + line(0, 180, 400, 180, `stroke="${DARK}" stroke-width="2"`)
    + rect(TANK.x - 12, TANK.y, TANK.w + 24, TANK.h + 8, `fill="${STONE}" stroke="${DARK}" stroke-width="2"`) + rect(TANK.x, TANK.y, TANK.w, TANK.h, 'fill="#6d5148"');
  if (h > 0) out += rect(TANK.x, top, TANK.w, h, `fill="${WATER}"`) + line(TANK.x, top + 1.5, TANK.x + TANK.w, top + 1.5, 'stroke="#bfe0e6" stroke-width="3"');
  if (over) out += [TANK.x - 14, TANK.x + TANK.w].map((x) => rect(x, TANK.y - 5, 14, 86, `fill="${WATER}"`)).join('') + rect(6, 179, 388, 5, `fill="${WATER}"`);
  times.forEach((t, i) => {
    const x = spout(i), wide = 3 + 2.2 * toNumber(together([t])!.sum);
    if (open[i]) out += rect(x - wide / 2, 64, wide, Math.max(0, (gone === null ? floorY : top) - 64), `fill="#7fc0cf"`);
    out += rect(x - 41, 11, 82, 25, `fill="#fffaf2" stroke="${COLOURS[i]}" stroke-width="2" rx="5"`) + label(x, 29, `${text(t)} day`, COLOURS[i])
      + rect(x - 17, 41, 34, 15, `fill="${COLOURS[i]}" rx="5"`) + rect(x - 11, 54, 22, 11, `fill="${open[i] ? COLOURS[i] : '#5b4640'}" rx="2"`)
      + (open[i] ? '' : line(x - 15, 67, x + 15, 67, 'stroke="#5b4640" stroke-width="4" stroke-linecap="round"'));
  });
  if (gone === null) out += rect(TANK.x - 6, TANK.y - 8, TANK.w + 12, TANK.h + 10, `fill="#b98a5c" stroke="${DARK}" stroke-width="2"`) + [1, 2, 3].map((i) => line(TANK.x - 6, TANK.y - 8 + i * 21, TANK.x + TANK.w + 6, TANK.y - 8 + i * 21, 'stroke="#94683f" stroke-width="1.5"')).join('') + label(200, TANK.y + 48, '?', '#fffaf2', 'middle', 42);
  if (speeds && sums) {
    out += together(times)!.quotients.map((q, i) => rect(spout(i) - 38, 107, 76, 25, `fill="#fffaf2" stroke="${COLOURS[i]}" stroke-width="2" rx="5"`) + label(spout(i), 125, `${text(q)} a day`, COLOURS[i])).join('')
      + [100, 200, 300].map((x) => label(x, 126, '+', '#fff', 'middle', 20)).join('') + rect(108, 141, 184, 25, `fill="#fffaf2" rx="5"`) + label(200, 159, `= ${text(sums.sum)} cisterns a day`);
  }
  const x = BAR.x + toNumber(guess) * BAR.w, end = x > 340 ? 'end' : x < 60 ? 'start' : 'middle';
  return out + rect(BAR.x, BAR.y, BAR.w, BAR.h, `fill="#fff" stroke="${DARK}" stroke-width="1"`) + rect(BAR.x, BAR.y, Math.min(1, gone ?? 0) * BAR.w, BAR.h, `fill="${WATER}"`)
    + [1, 2, 3].map((i) => line(BAR.x + (i * BAR.w) / 4, BAR.y + 9, BAR.x + (i * BAR.w) / 4, BAR.y + BAR.h, `stroke="${DARK}" stroke-width="1"`)).join('')
    + label(BAR.x, 229, '0', INK, 'middle', 13) + label(BAR.x + BAR.w, 229, '1 day', INK, 'end', 13)
    + line(x, BAR.y - 3, x, BAR.y + BAR.h + 3, 'stroke="#8d2f4f" stroke-width="4"') + label(end === 'middle' ? x : end === 'end' ? 392 : 8, 192, 'your guess', '#8d2f4f', end, 13);
}

export const STEPS = 3;
export const ROOM = { x: 0, y: 0, w: 320, h: 156 };
const ICON = 22;
/** One small cistern, full. */
const icon = (x: number, y: number, colour: string) => rect(x, y, ICON, ICON, `fill="${colour}"`)
  + line(x, y, x, y + ICON, `stroke="${INK}" stroke-width="2"`) + line(x + ICON, y, x + ICON, y + ICON, `stroke="${INK}" stroke-width="2"`) + line(x - 1, y + ICON, x + ICON + 1, y + ICON, `stroke="${INK}" stroke-width="2"`);

/** Bhaskara's three steps (94), each with a picture of one day. */
export function method(times: readonly Frac[], step: number): { art: string; caption: string } {
  const { quotients, sum: all, time } = together(times)!;
  if (step === 0) {
    const art = quotients.map((q, i) => {
      const y = 8 + i * 37;
      return label(4, y + 17, `${text(times[i]!)} day`, COLOURS[i], 'start', 15) + Array.from({ length: Number(q.n) }, (_, j) => icon(82 + j * 30, y, COLOURS[i]!)).join('') + label(316, y + 17, text(q), COLOURS[i], 'end', 17);
    }).join('');
    return { art, caption: `<b>Find each speed.</b> Divide denominator by numerator: ${list(quotients.map((q) => html(q)))} cisterns per day. The second takes ${inDays(times[1]!)} for one, so a full day fills ${html(quotients[1]!)}.` };
  }
  if (step === 1) {
    const each = quotients.flatMap((q, i) => Array<string>(Number(q.n)).fill(COLOURS[i]!)), x0 = 160 - (Math.min(12, each.length) * 26 - 4) / 2;
    const art = each.map((colour, j) => icon(x0 + (j % 12) * 26, (each.length > 12 ? 24 : 46) + Math.floor(j / 12) * 34, colour)).join('') + label(160, 122, `${quotients.map((q) => text(q)).join(' + ')} = ${text(all)}`, INK, 'middle', 18) + label(160, 146, 'cisterns in one day', INK, 'middle', 14);
    return { art, caption: `<b>Add the speeds.</b> Together they fill ${sum(`${plus(quotients)} = <b>${html(all)}</b>`)} cisterns in a day. (Adding the times gives ${sign(sub(total(times), 1)) > 0 ? `${html(total(times))} days` : inDays(total(times))}, which is one after another.)` };
  }
  const n = Number(all.n), w = 300 / n;
  const art = label(10, 26, 'one day', INK, 'start', 14) + Array.from({ length: n }, (_, j) => rect(10 + j * w, 38, w, 40, `fill="${j ? '#d5e8ec' : WATER}" stroke="${INK}" stroke-width="1.2"`)).join('')
    + line(10 + w / 2, 82, 10 + w / 2, 94, `stroke="${INK}" stroke-width="2"`) + label(10, 114, 'one cistern', INK, 'start', 14) + label(10, 140, `1 ÷ ${text(all)} = ${text(time)} of a day`, INK, 'start', 18);
  return { art, caption: `<b>Divide 1 by the sum.</b> One day fills ${cisterns(all)}, so one cistern takes ${sum(`1 ÷ ${html(all)} = <b>${html(time)}</b>`)} of a day.` };
}

/** For tests: the whole amount in the cistern after a guess. */
export const levelOf = (at: number, times: readonly Frac[]) => add(filled(times, guessAt(at))!, 0);
