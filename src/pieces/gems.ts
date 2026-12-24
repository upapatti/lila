/** Entry 100: the four stocks before and after the gifts, a guess at the prices, and the method of entry 99. */
import { mul, toNumber } from '../maths/fraction.ts';
import { STOCKS100, leastWhole, prices, product, remainders, worths } from '../maths/gems.ts';
import { html, text } from './show.ts';

const KINDS = [
  { one: 'ruby', many: 'rubies', fill: '#c9344a', edge: '#7f1527', ink: '#fff' },
  { one: 'sapphire', many: 'sapphires', fill: '#3f6fc4', edge: '#1d3d7c', ink: '#fff' },
  { one: 'pearl', many: 'pearls', fill: '#fffaf0', edge: '#a08a68', ink: '#3b2a1a' },
  { one: 'diamond', many: 'diamonds', fill: '#b5e6ec', edge: '#2f7f8b', ink: '#3b2a1a' },
] as const;
/** The gems whose prices are guessed. The pearl is the unit. */
export const asked = [0, 1, 3] as const;
export const nameOf = (k: number) => { const { one } = KINDS[k]!; return one[0]!.toUpperCase() + one.slice(1); };

/** The first stocks are Bhaskara's, the others are ours. In both a pearl at 1 makes every price whole. */
export const sets: readonly (readonly number[])[] = [STOCKS100, [5, 16, 40, 8]];
export const FIRST = 10, MOST = 100;
/** Before the gifts, after them, with the four equal sets aside, and with them put back. */
export type Stage = 'start' | 'given' | 'aside' | 'back';
export const nextStage: Record<Stage, Stage> = { start: 'given', given: 'aside', aside: 'back', back: 'aside' };
export const button: Record<Stage, string> = { start: 'Make the gifts', given: 'Set the four sets aside', aside: 'Put the sets back', back: 'Set the four sets aside' };
/** The prices can be changed once the sets have been set aside. */
export const open = (stage: Stage) => stage === 'aside' || stage === 'back';

const count = (k: number, n: number) => `${n} ${n === 1 ? KINDS[k]!.one : KINDS[k]!.many}`;
const list = (items: readonly string[]) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
const leftOf = (stocks: readonly number[]) => remainders(stocks)!;

/** "The 4 rubies together are", or "The 1 ruby is". */
const lot = (k: number, n: number) => `the ${count(k, n)}${n === 1 ? ' is' : ' together are'}`;
const others = (left: readonly number[]) => left.slice(1).map((n, i) => `the ${count(i + 1, n)}`);
/** What is left of each stock without its set, at these prices. */
const restWorth = (stocks: readonly number[], price: readonly number[]) => leftOf(stocks).map((n, k) => toNumber(mul(n, price[k]!)));

export const goal = (stage: Stage) => stage === 'start' ? 'Four jewellers meet. Press the button, and each gives one gem to each of the others.'
  : stage === 'given' ? 'Now each has a set, one of every gem, and more of one kind. Set the four sets aside.'
    : 'A pearl is worth 1. Change the other three prices until all four bars are equal.';

/** `tried` is true once a wrong price has been entered, and `valid` is false while a field has no usable number. */
export function guess(stocks: readonly number[], stage: Stage, price: readonly number[], { tried = false, valid = true } = {}): { right: boolean; words: string } {
  const left = leftOf(stocks), rest = restWorth(stocks, price), pearls = rest[2]!, set = price.reduce((a, b) => a + b, 0);
  if (!open(stage)) return { right: false, words: stage === 'start' ? 'After the gifts, the four stocks are worth the same. What must each gem be worth?' : 'The brown part of each bar is the set. It is the same in all four stocks.' };
  if (!valid) return { right: false, words: `Each price must be a whole number from 1 to ${MOST}. The bars still show the last good prices.` };
  const wrong = rest.findIndex((w) => w !== pearls);
  if (wrong < 0) return { right: true, words: stage === 'back'
    ? `Equal! Each whole stock is worth <b>${set + pearls}</b>: ${set} for the set, and ${pearls} for what is left.`
    : `Equal! T${lot(0, left[0]!).slice(1)} worth <b>${pearls}</b>, and so are ${list(others(left))}. Put the sets back, and the whole stocks are equal too.` };
  if (tried) return { right: false, words: `Not equal yet. ${count(wrong, left[wrong]!)} must be worth as much as ${count(2, left[2]!)}. At your price ${left[wrong] === 1 ? 'it comes' : 'they come'} to <b>${rest[wrong]}</b>.` };
  return { right: false, words: stage === 'back' ? 'Not equal yet. The brown parts are the same, so the difference is in what is left.' : 'Not equal yet. The sets were worth the same, so what is left must be worth the same too.' };
}

const held = (stocks: readonly number[], stage: Stage, k: number) => {
  const n = leftOf(stocks)[k]!;
  return stage === 'start' ? count(k, stocks[k]!) : stage === 'aside' ? count(k, n) : `1 of each, and ${n} more ${n === 1 ? KINDS[k]!.one : KINDS[k]!.many}`;
};
const shown = (stocks: readonly number[], stage: Stage, price: readonly number[]) => stage === 'aside' ? restWorth(stocks, price) : worths(stocks, price).map(toNumber);
/** Everything in the drawing, in words. */
export const spoken = (stocks: readonly number[], stage: Stage, price: readonly number[]) =>
  (stage === 'aside' ? 'Four equal sets, each with one of every gem, are set aside. ' : '')
  + stocks.map((_, k) => `Jeweller ${k + 1} has ${held(stocks, stage, k)}${stage === 'aside' ? ' left' : ''}${stage === 'start' ? '' : `, worth ${shown(stocks, stage, price)[k]}`}.`).join(' ');

const INK = '#3b2a1a', X = 10, WIDE = 380, SLOT = 17, REST = 100, BAND = 28;
export const ROW = 65;
export const SIZE = { x: 0, y: 0, w: 400, h: 4 * ROW + 6 };
const say = (x: number, y: number, words: string, more = '') => `<text x="${x}" y="${y}" font-size="14" fill="${INK}" ${more}>${words}</text>`;
const bold = 'font-weight="700"';
const slot = (i: number) => X + 11.5 + i * SLOT;

const SHAPES = ['-6,-3 -3,-6 3,-6 6,-3 6,3 3,6 -3,6 -6,3', '-7,0 -3.5,-6 3.5,-6 7,0 3.5,6 -3.5,6', '', '-7,-2 -4,-6 4,-6 7,-2 0,7'] as const;
const FACETS = ['-3,-3 3,-3 3,3 -3,3', '-3.5,0 0,-3 3.5,0 0,3', '', '-3,-2 3,-2 0,7'] as const;
/** One gem. Each kind has its own shape, so that colour is not needed to tell them apart. */
function gem(k: number, x: number, y: number) {
  const { fill, edge } = KINDS[k]!, move = (points: string) => points.split(' ').map((p) => { const [a, b] = p.split(',').map(Number); return `${x + a!},${y + b!}`; }).join(' ');
  return k === 2 ? `<circle cx="${x}" cy="${y}" r="3.9" fill="${fill}" stroke="${edge}"/>`
    : `<polygon points="${move(SHAPES[k]!)}" fill="${fill}" stroke="${edge}"/><polygon points="${move(FACETS[k]!)}" fill="#fff" fill-opacity=".35"/>`;
}
/** The gems beyond the first four: pearls in three rows, the others in one. */
const rest = (k: number, n: number, top: number) => Array.from({ length: n }, (_, i) =>
  k === 2 ? gem(k, REST + 4 + Math.floor(i / 3) * 9, top + 5 + (i % 3) * 9) : gem(k, REST + 7 + i * 18, top + BAND / 2)).join('');
const tray = (top: number, more = '') => `<rect x="${X}" y="${top}" width="${4 * SLOT + 6}" height="${BAND}" rx="6" fill="#efdcb4" stroke="#a5722f" ${more}/>`;
const ground = (h: number) => `<rect x="0" y="0" width="400" height="${h}" fill="#fbeed3"/>`;

/** Where the set of row i is, in its row or on the pile at the side. */
const inRow = (i: number) => 3 + i * ROW + 19, onPile = (i: number) => 82 + i * 32;

/** The four stocks. With `moving`, gifts come from the place where their giver had them, and sets from where they were before. */
export function drawing(stocks: readonly number[], stage: Stage, price: readonly number[], moving = false): string {
  const left = leftOf(stocks), all = shown(stocks, stage, price), most = Math.max(...all), set = price.reduce((a, b) => a + b, 0);
  const aside = stage === 'aside', given = stage !== 'start', from = aside ? REST : X, wide = X + WIDE - from;
  const move = (x: number, y: number, art: string) => `<g class="gift" style="--x:${x}px;--y:${y}px">${art}</g>`;
  const rows = stocks.map((_, i) => {
    const y = 3 + i * ROW, top = inRow(i), bar = top + BAND + 4, at = aside ? onPile(i) : top;
    const gems = [0, 1, 2, 3].map((k) => {
      const art = gem(given ? k : i, slot(k), at + BAND / 2);
      return moving && stage === 'given' && k !== i ? move((i - k) * SLOT, (k - i) * ROW, art) : art;
    }).join('');
    const four = (given ? tray(at) : '') + gems;
    const { fill, edge } = KINDS[i]!, common = aside ? 0 : (set / most) * wide;
    const value = !given ? '' : (aside ? '' : `<rect x="${from}" y="${bar}" width="${common}" height="9" fill="#c79a55" stroke="#7a5320"/>`)
      + `<rect x="${from + common}" y="${bar}" width="${(all[i]! / most) * wide - common}" height="9" fill="${fill}" stroke="${edge}"/>`;
    return {
      still: (i ? `<line x1="${aside ? REST - 6 : 0}" y1="${y - 1}" x2="400" y2="${y - 1}" stroke="#e3c68f"/>` : '') + say(from, y + 14, held(stocks, stage, i), bold)
        + (given ? say(X + WIDE, y + 14, `worth <tspan ${bold}>${all[i]}</tspan>`, 'text-anchor="end"') : '') + rest(i, left[i]!, top) + value,
      four: moving && open(stage) ? move(0, aside ? top - at : onPile(i) - top, four) : four,
    };
  });
  const pile = aside ? say(X, 56, 'Set aside:', bold) + say(X, 73, '4 equal sets') : '';
  // What moves comes last, so that it passes over everything else.
  return ground(SIZE.h) + pile + rows.map((r) => r.still).join('') + rows.map((r) => r.four).join('');
}

/** The method, with the same rows. From the third step the bars are of one length, since what is left has one worth. */
export const FIGURE = { x: 0, y: 0, w: 400, h: 4 * 52 + 4 };
export const STEPS = 4;
export function method(stocks: readonly number[]): { art: string; caption: string }[] {
  const left = leftOf(stocks), least = leastWhole(left), whole = product(left), ours = stocks !== STOCKS100;
  const row = (draw: (k: number, y: number) => string) => ground(FIGURE.h) + stocks.map((_, k) => draw(k, 2 + k * 52)).join('');
  const four = (top: number) => [0, 1, 2, 3].map((k) => gem(k, slot(k), top + BAND / 2)).join('');
  const shared = (chosen: number) => {
    const price = prices(left, chosen);
    return row((k, y) => {
      const n = left[k]!, w = WIDE / n, { fill, edge } = KINDS[k]!;
      return say(X, y + 15, `${count(k, n)}: ${chosen} ÷ ${n} = <tspan ${bold}>${text(price[k]!)}</tspan>${n === 1 ? '' : ' each'}`)
        + Array.from({ length: n }, (_, i) => `<rect x="${X + i * w}" y="${y + 21}" width="${w}" height="22" fill="${fill}" stroke="${edge}" stroke-width="${n > 40 ? 0.6 : 1}"/>`).join('');
    });
  };
  const said = (chosen: number) => list(prices(left, chosen).map((p) => `<b>${html(p)}</b>`)), stock = (chosen: number) => html(worths(stocks, prices(left, chosen))[0]!);
  return [
    {
      art: row((k, y) => say(X, y + 15, `${stocks[k]} − 4 = <tspan ${bold}>${left[k]}</tspan>`) + tray(y + 20) + four(y + 20) + rest(k, left[k]!, y + 20)),
      caption: `Take 4 from each stock: the gift, 1, times the 4 persons. Three gems were given away, and the fourth is the jeweller’s own gem in the set of one of each. That leaves ${list(left.map(String))}.`,
    },
    {
      art: row((k, y) => say(X, y + 15, count(k, left[k]!), bold) + tray(y + 20, 'fill-opacity="0" stroke-dasharray="4 3"') + rest(k, left[k]!, y + 20)),
      caption: `Now put the four sets aside. They are the same, so each stock loses the same worth, and equal stocks stay equal. So ${lot(0, left[0]!)} worth as much as ${others(left).slice(0, -1).join(', ')} or ${others(left).at(-1)}.`,
    },
    {
      art: shared(least),
      caption: `How much is that? The problem doesn’t say, so choose a number. ${ours ? `We take ${least}` : `The book takes ${least}`}, because every remainder divides it. Share it among the gems that are left, and the prices are ${said(least)}. Each stock, with its set, is worth ${stock(least)}.`,
    },
    {
      art: shared(whole),
      caption: `Or multiply the remainders: ${left.join(' × ')} = ${whole}. Each of them divides that, so the prices must be whole: ${said(whole)}. All are ${whole / least} times as much as before, so the stocks are still equal, at ${stock(whole)}. Any number can take the place of ${least}, because only the ratio of the prices is fixed.`,
    },
  ];
}
