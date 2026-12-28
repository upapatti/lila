/** What zero does, entries 44 to 46: the chain with its two zeros, and the same chain with a small number in their place. */
import { type Frac, type Num, equal, frac, toNumber } from '../maths/fraction.ts';
import { GIVEN, back, divided, kept, suppose, today } from '../maths/zero.ts';
import { html, text } from './show.ts';

const INK = '#2d2216', SOFT = '#665237', RED = '#8c3320', LEAF = '#f3dfb0', EDGE = '#b98f52', WOOD = '#7d4a2e';
const label = (x: number, y: number, s: string, { size = 14, fill = INK, anchor = 'middle' } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${s}</text>`;
const box = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${x}" y="${y}" width="${+w.toFixed(3)}" height="${h}" ${look}/>`;
/** Keeps a sum on one line. */
const sum = (s: string) => `<span class="sum">${s}</span>`;

/* The puzzle. */

/** The slider. It opens on the number that the commentary in Taylor's book tries. */
export const TRY = { min: 1, max: 30, start: 4 } as const;
export const goal = `Which number ends as ${GIVEN}? Try one.`;
export const SIZE = { x: 0, y: 0, w: 400, h: 210 };
/** How far a number has gone: 0 not sent, 1 to 4 the steps, 5 the zeros struck out. */
export const DONE = 5;
const tabs = ['start', '× 0', '+ its half', '× 3', '÷ 0'] as const;
const end = (first: number) => kept(first).at(-1)!.number;

const token = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="12.5" fill="#fffaf0" stroke="${RED}" stroke-width="2.5"/>${label(x, y + 6, '0', { size: 17, fill: RED })}`;
/** The five leaves, one for each step. */
export function drawing(first: number, at: number): string {
  let art = box(0, 0, SIZE.w, SIZE.h, `fill="${WOOD}"`);
  kept(first).forEach((x, i) => {
    const y = 8 + i * 40, mid = y + 17, seen = i <= at;
    art += box(8, y, 384, 34, `rx="5" fill="${seen ? LEAF : '#d9bf8c'}" stroke="${EDGE}" stroke-width="1.5"`);
    art += `<circle cx="112" cy="${mid}" r="4" fill="${WOOD}"/>` + label(56, mid + 5, tabs[i]!, { size: 15, fill: RED });
    if (!seen) { art += label(188, mid + 6, '?', { size: 19, fill: SOFT }); return; }
    art += label(188, mid + 7, text(x.number), { size: 20 });
    if (i) art += label(226, mid + 6, '×', { size: 17 }) + token(248, mid);
    if (i === 1) art += label(272, mid + 5, 'kept beside it', { size: 13, fill: SOFT, anchor: 'start' });
    if (i < 4) return;
    art += label(272, mid + 6, '÷', { size: 17 }) + token(294, mid);
    if (at === DONE) {
      art += `<line x1="232" y1="${mid + 13}" x2="310" y2="${mid - 13}" stroke="${INK}" stroke-width="3.5"/>`;
      art += label(352, mid + 5, equal(x.number, GIVEN) ? `is ${GIVEN}` : `not ${GIVEN}`);
    }
  });
  return art;
}
/** The drawing in words. */
export function inWords(first: number, at: number): string {
  const said = ['', 'times 0', 'with its half', 'times 3', 'divided by 0'];
  const line = kept(first).slice(1, Math.min(at, 4) + 1).map((x, i) => `${said[i + 1]}: ${html(x.number)}, with ${i === 3 ? (at === DONE ? 'both zeros struck out' : 'two zeros') : 'the zero kept beside it'}`);
  return `The chain: start, times 0, add its half, times 3, divide by 0. Start: ${first}. ${line.length ? `${line.join('. ')}.` : 'Not sent yet.'}`;
}
export const waiting = (first: number) => `The zero isn’t worked out. It is kept beside the number until the last step. What will ${first} end as?`;
export const running = 'Watch the zero beside the number.';
export function judge(first: number): { right: boolean; state: 'right' | 'wrong'; words: string } {
  const e = end(first);
  if (equal(e, GIVEN)) return { right: true, state: 'right', words: `Yes, <b>${first}</b>. With its half it is ${html(kept(first)[2]!.number)}, and 3 times that is ${GIVEN}. One zero multiplies and one divides, so both are struck out.` };
  return { right: false, state: 'wrong', words: `${first} ends as ${html(e)}. That is too ${toNumber(e) < GIVEN ? 'small' : 'large'}. The two zeros are struck out, so only the half and the 3 change the number.` };
}
/** Supposing 1 is the way of entry 46. Working backwards is in the commentary that Taylor gives. */
export function method(): string[] {
  const s = suppose(GIVEN), b = back(GIVEN);
  return [
    'Strike out the zero that multiplies and the zero that divides. Two steps are left: add the half, then multiply by 3.',
    `Suppose the number is 1. With its half it is ${html(s.withHalf)}, and 3 times that is ${html(s.ends)}.`,
    `If 1 ends as ${html(s.ends)}, then ${GIVEN} comes from ${sum(`${GIVEN} ÷ ${html(s.ends)} = <b>${html(s.number)}</b>`)}, because twice the start gives twice the end.`,
    `Or work backwards. ${sum(`${GIVEN} ÷ 3 = ${html(b.third)}`)}. That is the number and its half, so three halves of it. One of the three is ${html(b.half)}, and ${sum(`${html(b.third)} − ${html(b.half)} = <b>${html(b.number)}</b>`)}.`,
  ];
}

/* A small number in place of the zeros. */

/** From left to right on the slider. */
export const sizes: readonly Frac[] = [frac(0), frac(1, 10000), frac(1, 1000), frac(1, 100), frac(1, 10), frac(1, 2)];
export const START = 4, TEN = 10, LARGEST = sizes.length - 1;
export const question = 'Both zeros are now a small number, z. As z shrinks, what will the red bar do?';
export const guesses = ['Shrink', 'Stay the same', 'Grow'] as const;
export const STAYS = 1;

/** An exact decimal, such as 0.06 or 100,000. */
export function decimal(x: Num): string {
  const f = typeof x === 'object' ? x : frac(x);
  let places = 0, up = f.n;
  while (up % f.d !== 0n) { up *= 10n; if (++places > 30) throw new RangeError(`${f.n}/${f.d} is no short decimal`); }
  const digits = String(up / f.d).padStart(places + 1, '0'), whole = digits.slice(0, digits.length - places);
  return whole.replace(/\B(?=(\d{3})+$)/g, ',') + (places ? `.${digits.slice(-places)}` : '');
}
export const VIEW = { x: 0, y: 0, w: 400, h: 246 };
const X0 = 98, UNIT = 12.5;

/** Every bar is to scale. A dashed box shows how long the bar would be if nothing had been multiplied by z. */
export function bars(at: number): string {
  const z = sizes[at]!, name = decimal(z), line = today(START, z), full = kept(START), ten = divided(TEN, z);
  const top = (i: number) => 34 + i * 33 + (i === 5 ? 10 : 0), left = (i: number, s: string) => label(X0 - 8, top(i) + 16, s, { anchor: 'end' });
  let art = box(0, 0, VIEW.w, VIEW.h, `fill="${LEAF}"`) + box(0, 0, VIEW.w, 25, `fill="${WOOD}"`) + label(10, 18, `z = ${name}`, { size: 15, fill: '#fff', anchor: 'start' });
  art += label(390, 18, 'dashed: length if not multiplied by z', { size: 13, fill: '#fff', anchor: 'end' });
  ['start', `× ${name}`, '+ its half', '× 3', `÷ ${name}`].forEach((s, i) => {
    const y = top(i), x = line[i], last = i === 4, long = toNumber(full[i]!.number) * UNIT;
    art += left(i, s);
    if (!x) { art += label(X0 + 6, y + 16, 'no value today', { fill: RED, anchor: 'start' }); return; }
    art += box(X0, y, toNumber(x) * UNIT, 22, `fill="${last ? RED : '#c4682a'}"`);
    if (i > 0 && !last) art += box(X0, y, long, 22, `fill="none" stroke="${SOFT}" stroke-width="1.5" stroke-dasharray="5 4"`);
    art += label(X0 + long + 7, y + 16, decimal(x), { anchor: 'start' });
    if (last) art += label(X0 + long / 2, y + 16, 'the end', { fill: '#fff' });
  });
  const y = top(5);
  art += `<line x1="8" y1="${y - 10}" x2="392" y2="${y - 10}" stroke="${EDGE}" stroke-width="2"/>` + left(5, `${TEN} ÷ ${name}`);
  if (!ten) return art + label(X0 + 6, y + 16, 'no value today', { fill: RED, anchor: 'start' });
  const wide = toNumber(ten) * UNIT, room = 392 - X0;
  if (wide <= room) return art + box(X0, y, wide, 22, 'fill="#5f7d3a"') + label(X0 + wide + 7, y + 16, decimal(ten), { anchor: 'start' });
  return art + `<polygon points="${X0},${y} 380,${y} 394,${y + 11} 380,${y + 22} ${X0},${y + 22}" fill="#5f7d3a"/>` + label(X0 + room / 2, y + 16, `${decimal(ten)}: runs off the page`, { fill: '#fff' });
}
export function barWords(at: number): string {
  const z = sizes[at]!, line = today(START, z), ten = divided(TEN, z), or = (x: Frac | null) => (x ? decimal(x) : 'no value today');
  return `With z = ${decimal(z)}. Start ${START}. Times z: ${or(line[1]!)}. With its half: ${or(line[2]!)}. Times 3: ${or(line[3]!)}. Divided by z, the red bar: ${or(line[4]!)}. And ${TEN} divided by z, the green bar: ${or(ten)}. The dashed outlines show ${kept(START).slice(1, 4).map((x) => text(x.number)).join(', ')}, the lengths without × z.`;
}

/** `guess` is null until one is picked. */
export function told(guess: number | null, at: number): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  if (guess === null) return { right: false, state: 'idle', words: 'Pick one first. Then make z smaller and see.' };
  if (at === LARGEST) return { right: false, state: 'idle', words: 'Now make z smaller, and watch the red bar.' };
  const z = sizes[at]!, ten = divided(TEN, z), stays = decimal(kept(START).at(-1)!.number), name = decimal(z);
  const wrong = `Not “${(guesses[guess] ?? '').toLowerCase()}”: `;
  if (!ten) return { right: false, state: guess === STAYS ? 'idle' : 'wrong', words: `${guess === STAYS ? 'You were right for every z above 0: the bar stays' : `${wrong}for every z above 0 the bar stays`} at ${stays}. At 0 itself, ÷ 0 has no value today, in the chain or in ${sum(`${TEN} ÷ 0`)}. The three bars after the start have shrunk to nothing. ${START} × 0 and ${START + 1} × 0 are both 0, so 0 can’t tell you which number it came from.` };
  const times = decimal(divided(1, z)!), said = guess === STAYS ? `It stays at ${stays}, as you said.` : `${wrong}it stays at ${stays}.`;
  return { right: guess === STAYS, state: guess === STAYS ? 'right' : 'wrong', words: `${said} ${sum(`× ${name}`)} makes a bar ${times} times shorter, and ${sum(`÷ ${name}`)} makes it ${times} times longer again. The green ${TEN} was not made shorter first, so ${sum(`${TEN} ÷ ${name}`)} is ${decimal(ten)}.` };
}
