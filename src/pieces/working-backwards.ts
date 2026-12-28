/** Working backwards, entries 47 to 49: the chain of steps, the choices at each one, and the bars that show how a part is undone. */
import { type Frac, div, frac, mul, sub } from '../maths/fraction.ts';
import { type Step, attempt, backwards, book, undo } from '../maths/working-backwards.ts';
import { html, spoken, text } from './show.ts';

export interface Chain { name: string; steps: readonly Step[]; end: number; /** Endings to choose from. Without it the ending is fixed. */ ends?: readonly [number, number] }
/** Bhaskara's chain, then two of ours that give whole numbers for every ending. */
export const chains: readonly Chain[] = [
  { name: 'Bhāskara’s nine steps', steps: book, end: 2 },
  { name: 'Three steps', steps: [{ do: 'less', part: frac(1, 4) }, { do: 'plus', by: frac(6) }, { do: 'over', by: frac(3) }], end: 5, ends: [3, 20] },
  { name: 'Three more', steps: [{ do: 'more', part: frac(2, 5) }, { do: 'over', by: frac(7) }, { do: 'plus', by: frac(4) }], end: 9, ends: [5, 20] },
];

type Write = (x: Frac) => string;
const signs = { times: '×', over: '÷', plus: '+', minus: '−', more: '+', less: '−' } as const;
/** A step as a short label. */
export function label(s: Step, write: Write = text): string {
  if ('by' in s) return `${signs[s.do]} ${write(s.by)}`;
  if ('part' in s) return `${signs[s.do]} ${write(s.part)} of it`;
  return s.do;
}
const button = (s: Step) => (s.do === 'square' ? 'square it' : s.do === 'root' ? 'take its root' : label(s, html));
/** A step as a thing, not an order. */
const named = (s: Step) => (s.do === 'square' ? 'squaring' : s.do === 'root' ? 'taking the root' : label(s, html));
/** Keeps a sum on one line. */
const whole = (s: string) => `<span class="wb-sum">${s}</span>`;
/** A step done to a number, as a sum. */
function sum(s: Step, x: Frac, y: Frac): string {
  if ('by' in s) return whole(`${html(x)} ${signs[s.do]} ${html(s.by)} = ${html(y)}`);
  if ('part' in s) return whole(`${html(x)} ${signs[s.do]} ${html(s.part)} of ${html(x)} = ${html(y)}`);
  return s.do === 'square' ? whole(`${html(x)} × ${html(x)} = ${html(y)}`) : `the root of ${html(x)} is ${html(y)}`;
}
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Three steps to choose from: the one that undoes `s`, and two tempting ones. `at` moves the right one about. */
export function choices(s: Step, at: number): { step: Step; words: string }[] {
  const two = frac(2);
  const wrong: Step[] = s.do === 'times' || s.do === 'over' ? [s, { do: 'minus', by: s.by }]
    : s.do === 'plus' ? [s, { do: 'over', by: s.by }]
      : s.do === 'minus' ? [s, { do: 'times', by: s.by }]
        : s.do === 'more' ? [{ do: 'less', part: s.part }, { do: 'less', part: sub(1, s.part) }]
          : s.do === 'less' ? [{ do: 'more', part: s.part }, { do: 'more', part: sub(1, s.part) }]
            : s.do === 'square' ? [s, { do: 'over', by: two }] : [s, { do: 'times', by: two }];
  wrong.splice([1, 0, 2, 1, 2, 0, 1, 0, 1][at % 9]!, 0, undo(s)!);
  return wrong.map((step) => ({ step, words: button(step) }));
}

const doing = { times: 'Multiplying', over: 'Dividing', plus: 'Adding', minus: 'Taking away', more: '', less: '', square: 'Squaring', root: 'Taking a root' } as const;
const being = { times: 'multiplying', over: 'dividing', plus: 'adding', minus: 'taking away', more: '', less: '', square: 'squaring', root: 'taking a root' } as const;

/** How the parts of a step like "less a third" stand once it is done. */
function parts(s: Step, now: Frac) {
  if (!('part' in s)) return null;
  const less = s.do === 'less', moved = Number(s.part.n), first = Number(s.part.d), left = less ? first - moved : first + moved;
  const each = div(now, left);
  return { less, moved, first, left, each, change: mul(each, moved) };
}

/** What to say when `choice` is picked to undo `s`, which gave `now`. */
export function judge(s: Step, choice: Step, now: Frac): { right: boolean; words: string } {
  const { before, again, right } = attempt(s, choice, now), p = parts(s, now);
  if (right) {
    if (!p) return { right, words: `Yes. ${capital(sum(choice, now, before!))}.` };
    const part = 'part' in choice ? html(choice.part) : '', sums = whole(`${html(now)} ${p.less ? '+' : '−'} ${html(p.change)} = ${html(before!)}`);
    return {
      right,
      words: p.less
        ? `Yes. The ${html(now)} that is left is ${p.left} of ${p.first} equal parts. ${p.moved === 1 ? 'The part that went is' : `The ${p.moved} that went are`} ${part} of what is left, which is ${html(p.change)}. So ${sums}.`
        : `Yes. The ${html(now)} is ${p.left} equal parts: the ${p.first} it had, and ${p.moved} more. ${p.moved === 1 ? 'That 1 is' : `Those ${p.moved} are`} ${part} of what is there now, which is ${html(p.change)}. So ${sums}.`,
    };
  }
  const why = p && 'part' in s && 'part' in choice && choice.part.n * s.part.d === s.part.n * choice.part.d
    ? `The ${html(s.part)} was of the number before, which was ${p.less ? 'bigger' : 'smaller'} than ${html(now)}.`
    : p ? (p.less
      ? `Look at the picture: ${p.moved} went and ${p.left} ${p.left === 1 ? 'is' : 'are'} left. What part of the ${p.left} is that ${p.moved}?`
      : `Look at the picture: there are ${p.left} parts now, and ${p.moved} of them ${p.moved === 1 ? 'was' : 'were'} added. What part of the ${p.left} is that?`)
      : choice.do === s.do ? 'That does the same step again.'
        : s.do === 'square' ? 'Halving does not undo squaring.' : s.do === 'root' ? 'Doubling does not undo a root.'
          : `${doing[choice.do]} does not undo ${being[s.do]}.`;
  const test = s.do === 'square' && choice.do === 'square' && before ? `${capital(sum(choice, now, before))}, and squaring that gives a bigger number still, not ${html(now)}.`
    : !before ? `And ${html(now)} has no exact root.`
    : !again ? `${capital(sum(choice, now, before))}, and the root of that is not ${html(now)}.`
      : `Check it: ${sum(choice, now, before)}, but then ${sum(s, before, again)}, not ${html(now)}.`;
  return { right, words: `Not that one. ${why} ${test}` };
}

const count = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
export const goal = ({ steps }: Chain, end: number) => `${capital(count[steps.length]!)} steps turned a hidden number into ${end}. Undo them, last one first.`;
/** `at` is how many steps are still to be undone. */
export const question = ({ steps }: Chain, line: readonly Frac[], at: number) => {
  if (!at) return `The first number is <b>${html(line[0]!)}</b>. Send it through the steps to check.`;
  const s = steps[at - 1]!, now = html(line[at]!);
  return `Step ${at} was <b>${named(s)}</b>, and it gave ${now}. What undoes it?`;
};
/** The chain in words, for people who can't see the drawing (uses spoken(), never Unicode fractions). */
export const inWords = ({ steps }: Chain, line: readonly Frac[], at: number) =>
  `The steps in order: ${steps.map((s, i) => `${i + 1}, ${label(s, spoken)}`).join('; ')}. Known so far, from the end: ${line.slice(at).reverse().map(spoken).join(', ')}.`;

export const checked = ({ steps }: Chain, line: readonly Frac[]) =>
  `✓ Solved! Starting from <b>${html(line[0]!)}</b> and running all ${steps.length} steps forward lands on <b>${html(line.at(-1)!)}</b>. Open Show the method for every step.`;

export const lineOf = (chain: Chain, end: number): Frac[] => {
  const line = backwards(chain.steps, end);
  if (!line) throw new RangeError(`no number ends as ${end}`);
  return line;
};

const ROW = 5, POT = 'M-10-42H10L8-36C25-31 28-6 12 0H-12C-28-6-25-31-8-36Z';
const arrow = (x1: number, y1: number, x2: number, y2: number, colour: string, wide: number) => {
  const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1), hx = x2 - dx * 8, hy = y2 - dy * 8;
  return `<line x1="${x1}" y1="${y1}" x2="${hx}" y2="${hy}" stroke="${colour}" stroke-width="${wide}"/><polygon points="${x2},${y2} ${hx - dy * 5},${hy - dx * 5} ${hx + dy * 5},${hy + dx * 5}" fill="${colour}"/>`;
};
const words = (x: number, y: number, s: string, fill = '#33221a', size = 14) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}">${s}</text>`;

/**
 * The numbers as pots on a shelf. A long chain turns down at the end of the first row and comes back along the second.
 * `at` is how many steps are still to be undone. `lit` is the pot that a check has got to.
 */
export function drawing({ steps }: Chain, line: readonly Frac[], at: number, lit = -1): { w: number; h: number; art: string } {
  const long = steps.length >= ROW, gap = long ? 82 : 100, x0 = long ? 36 : 50;
  const base = (row: number) => 68 + 138 * row, h = long ? 238 : 102;
  const place = (i: number) => (long && i >= ROW ? { x: x0 + gap * (2 * ROW - 1 - i), row: 1 } : { x: x0 + gap * i, row: 0 });
  let art = `<rect x="0" y="0" width="400" height="${h}" fill="#f8e8cd"/>`;
  // The step to undo now is lit from behind, with the shelves in front.
  if (at) {
    const a = place(at - 1), b = place(at);
    art += a.row !== b.row ? '<rect x="282" y="99" width="110" height="46" rx="8" fill="#f3c67c"/>' : `<rect x="${(a.x + b.x) / 2 - 39}" y="${base(a.row) - 63}" width="78" height="94" rx="8" fill="#f3c67c"/>`;
  }
  for (let row = 0; row <= (long ? 1 : 0); row++) art += `<rect x="8" y="${base(row)}" width="384" height="5" fill="#b98757"/>`;
  steps.forEach((s, i) => {
    const a = place(i), b = place(i + 1), turn = a.row !== b.row, y = base(a.row), mid = (a.x + b.x) / 2, dir = Math.sign(b.x - a.x);
    const cx = turn ? 318 : mid, done = i >= at, now = i === at - 1;
    // The step as it was done, and under it the step that undoes it.
    art += words(cx, turn ? 113 : y - 48, label(s));
    art += turn ? arrow(358, 102, 358, 161, '#7a5a44', 3) : arrow(mid - dir * 14, y - 27, mid + dir * 14, y - 27, '#7a5a44', 3);
    if (done) art += turn ? arrow(371, 161, 371, 102, '#8a3a1c', 3) : arrow(mid + dir * 14, y - 12, mid - dir * 14, y - 12, '#8a3a1c', 3);
    const py = turn ? 119 : y + 9, wide = done ? ('part' in s ? 74 : s.do === 'root' ? 62 : 46) : 26;
    if (done || now) art += `<rect x="${cx - wide / 2}" y="${py}" width="${wide}" height="20" rx="10" fill="${done ? '#8a3a1c' : '#fff'}"/>` + words(cx, py + 15, done ? label(undo(s)!) : '?', done ? '#fff' : '#8a3a1c');
  });
  line.forEach((x, i) => {
    const p = place(i), y = base(p.row), known = i >= at, first = i === 0;
    const fill = !known ? '#fff8ea' : i === lit || (first && lit < 0) ? '#f0b64a' : '#a8512c';
    art += `<path transform="translate(${p.x} ${y})" d="${POT}" fill="${fill}" stroke="${known ? '#6e2c14' : '#a87f4c'}" stroke-width="1.5"${known ? '' : ' stroke-dasharray="4 3"'}/>`;
    if (known) art += words(p.x, y - 12, text(x), fill === '#a8512c' ? '#fff' : '#33221a', 16);
    else if (first) art += words(p.x, y - 11, '?', '#8a3a1c', 20);
  });
  return { w: 400, h, art };
}

/** The bar for a step like "less a third": equal parts, some of them gone or added. Empty for other steps. `open` writes in what the parts are. */
export function bar(s: Step, now: Frac, open: boolean): string {
  const p = parts(s, now);
  if (!p) return '';
  const all = p.less ? p.first : p.left, kept = all - p.moved, w = 360 / all, x0 = 20;
  let art = '';
  for (let i = 0; i < all; i++) {
    const moved = i >= kept;
    art += `<rect x="${x0 + i * w}" y="26" width="${w}" height="34" fill="${moved ? (p.less ? '#fff8ea' : '#f0b64a') : '#cf9a72'}" stroke="#7a5a44" stroke-width="1.5"${moved && p.less ? ' stroke-dasharray="5 4"' : ''}/>`;
    if (open) art += words(x0 + (i + 0.5) * w, 48, text(p.each));
  }
  const over = (from: number, to: number, s: string) => words(x0 + ((from + to) / 2) * w, 18, s);
  art += p.less ? over(kept, all, open ? `went: ${text(p.change)}` : 'went') : over(0, kept, 'before') + over(kept, all, open ? `added: ${text(p.change)}` : 'added');
  const end = x0 + (p.less ? kept : all) * w;
  art += `<line x1="${x0}" y1="68" x2="${end}" y2="68" stroke="#33221a" stroke-width="2"/><line x1="${x0}" y1="63" x2="${x0}" y2="73" stroke="#33221a" stroke-width="2"/><line x1="${end}" y1="63" x2="${end}" y2="73" stroke="#33221a" stroke-width="2"/>`;
  return art + words((x0 + end) / 2, 88, p.less ? `left: ${text(now)}` : `now: ${text(now)}`);
}
export const BAR = { x: 0, y: 0, w: 400, h: 96 };

/** The whole method, last step first. */
export function method({ steps }: Chain, line: readonly Frac[]): { words: string; bar: string }[] {
  return steps.map((s, i) => {
    const back = undo(s)!, now = line[i + 1]!, before = line[i]!, p = parts(s, now);
    const why = 'part' in s ? ` The top number stays ${s.part.n}. The bottom one, ${s.part.d}, ${p!.less ? 'less' : 'plus'} ${s.part.n} is ${p!.left}.` : '';
    return { words: `${capital(named(s))} becomes <b>${named(back)}</b>.${why} ${capital(sum(back, now, before))}.`, bar: bar(s, now, true) };
  }).reverse();
}
