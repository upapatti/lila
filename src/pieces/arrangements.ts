/** Arranging digits, entries 267 to 273: the tiles, the leaves with the numbers found, and the steps of the method. */
import { addAll, everyNumber, factorial, sameReading, tally } from '../maths/arrangements.ts';

export interface TileSet { name: string; tiles: readonly number[]; own?: true }
/** Two of Bhaskara's, then three digits that people choose. */
export const sets: readonly TileSet[] = [
  { name: '3, 9 and 8', tiles: [3, 9, 8] },
  { name: '2, 2, 1 and 1', tiles: [2, 2, 1, 1] },
  { name: 'Your own three', tiles: [6, 2, 5], own: true },
];
export const FIELDS = ['first', 'second', 'third'] as const;
export const OWN_WRONG = 'Type three digits from 1 to 9. They can’t all be the same.';
/** Whether three typed digits give a puzzle. Three like tiles make only one number. */
export const playable = (tiles: readonly number[]) => tiles.every((d) => Number.isInteger(d) && d >= 1 && d <= 9) && new Set(tiles).size > 1;

export const read = (tiles: readonly number[]) => tiles.join('');
export const swap = (tiles: readonly number[], a: number, b: number) => tiles.map((d, i) => (i === a ? tiles[b]! : i === b ? tiles[a]! : d));
export const numbersOf = (tiles: readonly number[]) => everyNumber(tiles).map(read);

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const join = (s: readonly string[]) => (s.length < 2 ? s.join('') : `${s.slice(0, -1).join(', ')} and ${s.at(-1)}`);
/** Keeps a sum on one line. */
const n = (s: string) => `<span class="n">${s}</span>`;
/** What stands in every column: "two 3s, two 9s and two 8s". */
export function inColumn(tiles: readonly number[]): string {
  const all = everyNumber(tiles);
  return join(tally(tiles).map(({ thing }) => { const k = all.filter((d) => d[0] === thing).length; return `${COUNT[k]} ${thing}${k === 1 ? '' : 's'}`; }));
}
export const placeNames = (places: number) => ['thousands', 'hundreds', 'tens', 'ones'].slice(4 - places);

// What to do, and how it went.
export type Stage = 'find' | 'add' | 'done';
export const goal = (stage: Stage, count: number) =>
  stage === 'find' ? 'Tap two tiles, or drag one, to swap them. Make every number you can.'
    : stage === 'add' ? `Those are all ${count} numbers. Now add them up. Look down the columns first.`
      : 'You have the sum. Open the method, or try other tiles.';
// How many there are is a question of its own, so nothing says it before the last one is found.
const MORE = 'There are more to find.';
export const opening = (tiles: readonly number[]) => `The tiles read ${read(tiles)}, so that number is on the first leaf. ${MORE}`;

/** What to say after the tiles at places a and b were swapped, giving `now`. `before` holds the numbers found until then. */
export function afterSwap(now: readonly number[], a: number, b: number, before: ReadonlySet<string>): string {
  const count = numbersOf(now).length, it = read(now), left = count - before.size;
  const asked = left ? ` ${MORE}` : ` What do all ${count} add up to?`;
  if (now[a] === now[b]) return `You swapped two ${now[a]}s, and the tiles still read ${it}. Like tiles give no new number.${asked}`;
  if (before.has(it)) return `${it} is already on its leaf. ${left ? MORE : `All ${count} are there.${asked}`}`;
  return left === 1 ? `${it} is new, and that is all ${count}. What do they add up to? Type it and press Check.` : `${it} is new. ${MORE}`;
}

/** How a guess for the sum went. */
export function judge(tiles: readonly number[], guess: number): { right: boolean; state: 'wrong' | 'right'; words: string } {
  const t = addAll(tiles)!, g = BigInt(guess);
  if (g === t.sum) return { right: true, state: 'right', words: `✓ Solved! Yes, ${t.sum}. Every column has ${inColumn(tiles)}, so every column adds up to ${t.column}.` };
  if (g === t.column) return { right: false, state: 'wrong', words: `${g} is right for one column. But only the last column counts ones. What are the others worth?` };
  if (g === t.column * BigInt(tiles.length)) return { right: false, state: 'wrong', words: `${g} is what all the digits add up to. But a digit counts for more in the columns further left.` };
  return { right: false, state: 'wrong', words: `${g} is too ${g < t.sum ? 'small' : 'large'}. Look down one column. Which digits stand there, and how many times each?` };
}
export const NO_GUESS = 'Type a whole number from 1 to 99999 for the sum, then press Check.';

// The drawing: tiles above, then a leaf for each number found and an empty one for the next, with the digits under the places of the tiles.
// There is room for six leaves, the most that any set needs, so nothing moves and the empty room doesn’t tell how many there are.
export const WIDE = 400, HIGH = 312;
const GAP = 76, TILE = 54, TOP = 10, LEAVES = 92, DEEP = 160, ROOM = 6;
export const colX = (places: number, i: number) => WIDE / 2 + (i - (places - 1) / 2) * GAP;
const COLOURS = ['#f0b64a', '#e9a184', '#a5c9a4', '#b5c0e0'];
/** One colour for each different digit, so like tiles look alike. */
export const colour = (tiles: readonly number[], digit: number) => COLOURS[[...new Set(tiles)].sort((a, b) => a - b).indexOf(digit)]!;
/** Where the button for a tile stands on the drawing, and its colour. */
export function tileStyle(tiles: readonly number[], i: number): string {
  const pc = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;
  return `left:${pc(colX(tiles.length, i) - TILE / 2, WIDE)};top:${pc(TOP, HIGH)};width:${pc(TILE, WIDE)};height:${pc(TILE, HIGH)};background:${colour(tiles, tiles[i]!)}`;
}
/** The tile that a dragged one is over, for a place `x` in the drawing. It is the nearest one. */
export const over = (places: number, x: number) => Math.min(places - 1, Math.max(0, Math.round((x - colX(places, 0)) / GAP)));

const INK = '#2d2216';
const label = (x: number, y: number, s: string, size = 14, weight = 600, anchor = 'middle', fill = INK) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}">${s}</text>`;
const chip = (x: number, y: number, digit: string | number, fill: string, size = 22) =>
  `<rect x="${x - size * 0.62}" y="${y - size / 2}" width="${size * 1.24}" height="${size}" rx="4" fill="${fill}" stroke="#7d5a2a" stroke-width="0.8"/>${label(x, y + size * 0.27, String(digit), Math.round(size * 0.78), 700)}`;
const pill = (x: number, y: number, s: string, known: boolean) =>
  `<rect x="${x - 27}" y="${y - 13}" width="54" height="26" rx="13" fill="${known ? '#8c3320' : '#fffaf0'}" stroke="#8c3320" stroke-width="1.5"/>${label(x, y + 6, s, 17, 700, 'middle', known ? '#fff' : '#8c3320')}`;

export function drawing(tiles: readonly number[], found: ReadonlySet<string>, solved: boolean): string {
  const places = tiles.length, pitch = DEEP / ROOM, tall = pitch - 4, t = addAll(tiles)!;
  const rows = found.size < numbersOf(tiles).length ? [...found, null] : [...found];
  let art = placeNames(places).map((s, i) => label(colX(places, i), 84, s, 13)).join('');
  rows.forEach((s, row) => {
    const y = LEAVES + (row + 0.5) * pitch, there = s !== null, now = s === read(tiles);
    art += `<rect x="14" y="${y - tall / 2}" width="372" height="${tall}" rx="4" fill="${there ? '#e8cd97' : '#fbf3de'}" stroke="${now ? '#8c3320' : '#b98f52'}" stroke-width="${now ? 2.5 : 1.2}"${there ? '' : ' stroke-dasharray="5 4"'}/>`;
    if (there) art += [32, 368].map((x) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#7d4a2e"/>`).join('') + [...s].map((d, i) => chip(colX(places, i), y, d, colour(tiles, Number(d)), 20)).join('');
  });
  for (let i = 0; i < places; i++) art += pill(colX(places, i), 269, solved ? String(t.column) : '?', solved);
  return art + label(WIDE / 2, 301, solved ? `Each column adds up to ${t.column}. All together: ${t.sum}.` : 'What does each column add up to?', 14);
}
/** The same in words. */
export const inWords = (tiles: readonly number[], found: ReadonlySet<string>, solved: boolean) => {
  const count = numbersOf(tiles).length, t = addAll(tiles)!;
  return `The tiles read ${read(tiles)}. Numbers found: ${[...found].join(', ')}. ${found.size < count ? MORE : `That is all ${count}.`}${solved ? ` Each column adds up to ${t.column}, and all the numbers to ${t.sum}.` : ''}`;
};

// The method.
export const FIG = { x: 0, y: 0, w: 320, h: 200 };
const figX = (places: number, i: number) => FIG.w / 2 + (i - (places - 1) / 2) * 68;

/** The tiles left to choose from at each place, when they go down in their own order. */
function choosing(tiles: readonly number[]): string {
  const places = tiles.length;
  return tiles.map((_, i) => {
    const x = figX(places, i), rest = tiles.slice(i);
    return rest.map((d, k) => chip(x, 113 - (rest.length - 1 - k) * 27, d, colour(tiles, d))).join('')
      + label(x, 157, String(rest.length), 24, 700) + (i ? label((x + figX(places, i - 1)) / 2, 156, '×', 20) : '') + label(x, 182, placeNames(places)[i]!, 13);
  }).join('');
}

/** Orders that read the same, with dots on the like tiles to tell them apart. */
function twins(tiles: readonly number[]): string {
  const rows = sameReading(tiles), places = tiles.length, pitch = Math.min(44, 184 / rows.length), y0 = (FIG.h - pitch * (rows.length - 1)) / 2;
  const x = (i: number) => 40 + i * 40;
  // The first of like tiles gets one dot, the next two.
  const dots = tiles.map((d, i) => (tiles.filter((e) => e === d).length > 1 ? tiles.slice(0, i + 1).filter((e) => e === d).length : 0));
  return rows.map((order, row) => {
    const y = y0 + row * pitch;
    return order.map((from, i) => chip(x(i), y - 3, tiles[from]!, colour(tiles, tiles[from]!), 24)
      + Array.from({ length: dots[from]! }, (_, k) => `<circle cx="${x(i) + (k - (dots[from]! - 1) / 2) * 8}" cy="${y + 14}" r="2.6" fill="#8c3320"/>`).join('')).join('')
      + label(x(places) - 4, y + 3, `reads ${read(tiles)}`, 15, 600, 'start');
  }).join('');
}

/** The numbers again, with the first `lit` columns marked and added up. */
function columns(tiles: readonly number[], lit: number): string {
  const all = numbersOf(tiles), places = tiles.length, pitch = Math.min(23, 138 / all.length), bottom = 26 + pitch * all.length, column = String(addAll(tiles)!.column);
  return placeNames(places).map((s, i) => {
    const x = figX(places, i), on = i < lit;
    return label(x, 15, s, 13) + (on ? `<rect x="${x - 25}" y="22" width="50" height="${bottom - 18}" rx="6" fill="#fff6dc" stroke="#8c3320" stroke-width="2"/>` : '')
      + all.map((d, row) => chip(x, 26 + (row + 0.5) * pitch, d[i]!, on ? colour(tiles, Number(d[i])) : '#f4e6c4', 18)).join('') + pill(x, bottom + 18, on ? column : '?', on);
  }).join('');
}

/** The column total written once in each place, each one place further along, and added. */
function stepped(tiles: readonly number[]): string {
  const places = tiles.length, { column, sum } = addAll(tiles)!, x = (place: number) => 262 - place * 30, bottom = 14 + places * 30;
  const digits = (v: bigint, shift: number, y: number, fill?: string) => [...String(v)].reverse().map((d, i) => label(x(i + shift), y, d, 21, 700, 'middle', fill)).join('');
  const names = placeNames(places);
  return names.map((s, i) => label(20, 30 + i * 30, `${column} ${s}`, 15, 600, 'start') + digits(column, places - 1 - i, 32 + i * 30)).join('')
    + `<line x1="${x(String(sum).length - 1) - 14}" y1="${bottom}" x2="276" y2="${bottom}" stroke="${INK}" stroke-width="2"/>` + label(20, bottom + 27, 'all together', 15, 600, 'start') + digits(sum, 0, bottom + 29, '#8c3320');
}

/** The steps for a set of tiles, each with its drawing and its words. */
export function method(tiles: readonly number[]): { art: string; caption: string }[] {
  const t = addAll(tiles)!, places = tiles.length, like = tally(tiles).filter((g) => g.times > 1), kind = t.alike > 1n ? 'orders' : 'numbers';
  const down = Array.from({ length: places }, (_, i) => places - i), up = (k: number) => Array.from({ length: k }, (_, i) => i + 1).join(' × ');
  const first = placeNames(places)[0]!;
  const steps = [{
    art: choosing(tiles),
    caption: `<b>Count the ${kind}.</b> Any of the ${places} tiles can go first. That leaves ${down[1]} for the next place${down.slice(2).map((k) => `, then ${k}`).join('')}. So there are ${n(`${down.join(' × ')} = ${t.orders}`)} ${kind}. Bhāskara multiplies upwards, ${n(up(places))}.`,
  }];
  if (like.length) steps.push({
    art: twins(tiles),
    caption: `<b>Take out the repeats.</b> Dots tell the like tiles apart. ${join(like.map((g, i) => `${i ? 'the' : 'The'} ${COUNT[g.times]} ${g.thing}s have ${n(`${up(g.times)} = ${sameReading(Array(g.times).fill(g.thing)).length}`)} orders`))}, so each number turns up ${t.alike} times. That leaves ${n(`${t.orders} ÷ ${t.alike} = ${t.numbers}`)} numbers.`,
  });
  steps.push({
    art: columns(tiles, 1),
    caption: `<b>Add one column.</b> Put any tile in front, and the other ${places - 1} can follow in ${n(`${up(places - 1)} = ${factorial(places - 1)}`)} orders. So each tile is in front equally often, and the ${first} are ${inColumn(tiles)}. The worked solutions get a column’s sum from the ${t.numbers} numbers, the sum of the digits and the ${places} tiles: ${n(`${t.numbers} × ${t.digits} ÷ ${places} = ${t.column}`)}.`,
  }, {
    art: columns(tiles, places),
    caption: `<b>The other columns match.</b> Swap two whole columns, and you get the same ${t.numbers} numbers in another order. So every column has the same digits, and adds up to ${t.column}.`,
  }, {
    art: stepped(tiles),
    caption: `<b>Write it once in each place.</b> The columns are worth ${join(placeNames(places).map((s) => `${t.column} ${s}`))}. So each ${t.column} goes one place further along, and together they make ${t.sum}.`,
  });
  return steps;
}
