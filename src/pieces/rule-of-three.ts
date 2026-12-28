/** The rule of three, entries 70 to 78, plus two trade-proportion traps: the loan of 89 and the three traders of 93. */
import { type Frac, type Num, add, div, equal, frac, mul, sign, sub, toNumber } from '../maths/fraction.ts';
import { PALA, direct, grain, inUnits, inverse, saffron } from '../maths/rule-of-three.ts';
import { BACK89, TERMS89, byProducts, bySupposition, comesBack, interest } from '../maths/loan.ts';
import { AMOUNT93, TRADERS93, gains, share, shareProfit } from '../maths/fair-shares.ts';
import { html as stacked, spoken, text } from './show.ts';

type Point = readonly [number, number];
/** Keeps a number and its fraction on one line. */
const html = (x: Num) => `<span style="white-space:nowrap">${stacked(x)}</span>`;
const nishkas = (x: Num, write = text) => `${write(x)} ${sign(sub(x, 1)) > 0 ? 'nishkas' : equal(x, 1) ? 'nishka' : 'of a nishka'}`;
const INK = 'var(--ink)', MARK = 'var(--mark)', DARK = 'var(--mark-ink)';
const SAFFRON = '#e0861a', RUST = '#8f4409', GOLD = '#f3c74e', RIM = '#8d5f0a', WOOD = '#a56a3a';

const label = (x: number, y: number, words: string, anchor = 'start', size = 15, fill = INK) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${fill}">${words}</text>`;
const line = ([x1, y1]: Point, [x2, y2]: Point, stroke: string, width: number, more = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"${more}/>`;
const box = (x: number, y: number, w: number, h: number, look: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${look}/>`;
const heap = (x: number, y: number, w: number, h: number) =>
  `<path d="M${x} ${y}C${x + w * 0.2} ${y - h * 0.5} ${x + w * 0.3} ${y - h} ${x + w / 2} ${y - h}C${x + w * 0.7} ${y - h} ${x + w * 0.8} ${y - h * 0.5} ${x + w} ${y}Z" fill="${SAFFRON}" stroke="${RUST}" stroke-width=".8"/>`;

/* The first piece: buy saffron until the money is spent. */

/** Entry 71: this much money brings this much saffron. */
export const PRICE = frac(3, 7), HEAP = frac(5, 2);
/** The slider goes in heaps of 2 1/2 palas. The heaps it opens on are ours, and never the answer. */
export const MOST = 28, FIRST = 4;
/** What there is to spend. */
export const PURSE = 9;

export const buy = (heaps: number) => ({ palas: mul(HEAP, heaps), cost: mul(PRICE, heaps) });
export const bought = (heaps: number) => `${text(buy(heaps).palas)} palas in ${heaps} ${heaps === 1 ? 'heap' : 'heaps'}`;
export const boughtSpoken = (heaps: number) => `${spoken(buy(heaps).palas)} palas in ${heaps} ${heaps === 1 ? 'heap' : 'heaps'}`;
export const saffronSpoken = (heaps: number) => {
  const { palas: got, cost } = buy(heaps);
  return `${spoken(got)} palas of saffron for ${nishkas(cost, spoken)} out of ${PURSE} nishkas.`;
};
export const goal = `Each heap is ${text(HEAP)} palas and costs ${text(PRICE)} of a nishka. Buy saffron until you spend all ${PURSE} nishkas.`;

export function guess(heaps: number, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const { palas: got, cost } = buy(heaps), left = sub(PURSE, cost), start = `${html(got)} palas cost <b>${nishkas(cost, html)}</b>`;
  if (sign(left) > 0) return { right: false, state: idle ? 'idle' : 'wrong', words: `${idle ? 'Starting at ' : ''}${start}. You still have ${html(left)} to spend—buy more saffron.` };
  if (sign(left) < 0) return { right: false, state: 'wrong', words: `${start}. That is ${html(sub(0, left))} over budget—buy less saffron.` };
  return { right: true, state: 'right', words: `✓ Solved! ${start} (${heaps} heaps). Open Show the working below.` };
}

export const SHOP = { x: 0, y: 0, w: 400, h: 208 };
export const X = 16, S = 12.8;
const COIN = (S * 7) / 3;
export const heapsAt = (x: number) => Math.min(MOST, Math.max(1, Math.round((x - X) / S)));

export function shop(heaps: number): { art: string; handle: Point } {
  const { palas: got, cost } = buy(heaps), end = X + heaps * S, spent = toNumber(cost);
  let art = '';
  for (let i = 0; i < 20; i++) art += `<path d="M${i * 20} 0H${i * 20 + 20}V20a10 8 0 0 1 -20 0Z" fill="${i % 2 ? '#fff6e0' : '#1d7a78'}"/>`;
  art += label(X, 53, `Cost: ${nishkas(cost)}`) + label(384, 53, `You have ${PURSE}`, 'end');
  for (let i = 0; i < Math.max(PURSE, Math.ceil(spent)); i++) {
    const x = X + i * COIN, full = Math.min(1, spent - i), have = i < PURSE;
    if (have) art += box(x + 1, 62, COIN - 2, 28, `rx="4" fill="#fffaf0" stroke="${RIM}" stroke-dasharray="3 3"`);
    if (full > 0) art += box(x + 1, 62, Math.max(1, full * COIN - 2), 28, `rx="${full < 0.2 ? 0 : 4}" fill="${have ? GOLD : '#d9583a'}" stroke="${have ? RIM : '#7d2410'}"`);
  }
  art += line([end, 58], [end, 172], MARK, 2, ' stroke-dasharray="4 4"');
  for (let i = 0; i < heaps; i++) art += heap(X + i * S, 168, S, 15);
  art += box(6, 168, 388, 10, `rx="3" fill="${WOOD}"`) + label(X, 198, `Saffron: ${text(got)} palas`);
  return { art, handle: [end, 122] };
}

/* Bhaskara's steps for the saffron, and what each one means. */

export const STEPS = 4;
export const FIGURE = { x: 0, y: 0, w: 360, h: 120 };
const BOX = 38, FX = 9;

export function method(step: number): { art: string; caption: string } {
  const { product, answer } = saffron(PURSE), times = div(PURSE, PRICE), each = div(1, PRICE);
  if (step === 0) {
    const card = (x: number, big: string, small: string, fill: string, edge: string) =>
      box(x, 16, 108, 70, `rx="8" fill="${fill}" stroke="${edge}" stroke-width="1.5"`) + label(x + 54, 50, big, 'middle', 22) + label(x + 54, 74, small, 'middle', 14);
    return {
      art: card(6, text(PRICE), 'nishka', '#fbe9b4', RIM) + card(126, text(HEAP), 'palas', '#f8cf9c', RUST) + card(246, String(PURSE), 'nishkas', '#fbe9b4', RIM)
        + label(60, 108, 'first', 'middle', 14) + label(180, 108, 'middle', 'middle', 14) + label(300, 108, 'last', 'middle', 14),
      caption: `<b>Set three numbers in a row.</b> First and last share the same unit (nishkas). Saffron goes in the middle because the answer is saffron.`,
    };
  }
  const boxes = Array.from({ length: PURSE }, (_, i) => box(FX + i * BOX, 34, BOX, 40, `fill="#fbe9b4" stroke="${RIM}" stroke-width="1.5"`)).join('');
  const over = label(FX, 24, nishkas(PURSE));
  if (step === 1) {
    const art = over + boxes + Array.from({ length: PURSE }, (_, i) => label(FX + (i + 0.5) * BOX, 60, text(HEAP), 'middle', 14)).join('');
    return {
      art: art + label(FX, 98, `${text(product)} palas, at a nishka a heap`),
      caption: `<b>Multiply middle by last.</b> ${html(HEAP)} × ${PURSE} = <b>${html(product)}</b>—what you would get if each heap cost 1 full nishka.`,
    };
  }
  const n = Number(times.n), w = (PURSE * BOX) / n;
  const heaps = Array.from({ length: n }, (_, i) => heap(FX + i * w, 73, w, 17)).join('');
  if (step === 2) return {
    art: over + boxes + heaps + label(FX, 98, `${text(answer)} palas`),
    caption: `<b>Divide by the first.</b> Each heap costs only ${html(PRICE)} nishka (${html(each)} heaps per nishka): ${html(product)} ÷ ${html(PRICE)} = <b>${html(answer)}</b> palas.`,
  };
  const [whole, karshas] = inUnits(answer, PALA) as [Num, Num];
  return {
    art: over + boxes + heaps + label(FX, 98, `${n} × ${text(PRICE)} = ${PURSE} nishkas`) + label(FX, 116, `${n} × ${text(HEAP)} = ${text(answer)} palas`),
    caption: `<b>Check the ratio.</b> ${PURSE} nishkas buy ${n} heaps = ${html(answer)} palas (${text(whole)} palas, ${text(karshas)} karshas, as in entry 71).`,
  };
}

/* The second piece: the same grain, in larger or smaller measures. */

/** Entry 78: a hundred measures of seven adhakas, then measures of five. */
export const OLD = 7, COUNT = 100, NEW = 5;
export const SMALL = 4, LARGE = 14;
export const picks = [
  { key: 'fewer', name: 'Fewer than 100' },
  { key: 'same', name: '100 again' },
  { key: 'more', name: 'More than 100' },
] as const;
export type Pick = (typeof picks)[number]['key'];

export const BIN = { x: 0, y: 0, w: 400, h: 292 };
export const LEFT = 100, WIDE = 17, FLOOR = 222, HIGH = 1.02;
export const measureAt = (x: number) => Math.min(LARGE, Math.max(SMALL, Math.round((x - LEFT) / WIDE)));

export const grainSpoken = (size: number) => {
  const { answer: count, product } = grain(size);
  return `Scoop of ${size} āḍhakas fills ${spoken(count)} times. Total grain: ${spoken(product)} āḍhakas.`;
};

/** `tried` is true once the wall has been at 5. */
export function answer(pick: Pick | null, size: number, tried: boolean): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  if (!pick) return { right: false, state: 'idle', words: 'Pick a prediction above first. Then move the wall to 5 and see.' };
  const { answer: count, product } = grain(size), sum = `${size} × ${html(count)} = ${html(product)}`;
  if (!tried) return {
    right: false,
    state: 'idle',
    words: size === OLD ? `Now test it: move the wall down to ${NEW} and watch the grain rise.` : `A scoop of ${size} fills ${html(count)} times. Keep moving the wall to ${NEW}.`,
  };
  const right = pick === 'more';
  if (size !== NEW) return { right, state: right ? 'right' : 'wrong', words: `A scoop of ${size} fills <b>${html(count)}</b> times (${sum} āḍhakas).` };
  const seen = { fewer: 'Not fewer:', same: 'Not 100 again:', more: '✓ Right!' }[pick];
  return { right, state: right ? 'right' : 'wrong', words: `${seen} A ${NEW}-āḍhaka scoop fills <b>${html(count)}</b> times (${sum} āḍhakas, matching ${OLD} × ${COUNT} = ${html(grain(OLD).product)}).` };
}

export function bin(size: number): { art: string; handle: Point } {
  const { answer: count } = grain(size), n = toNumber(count), right = LEFT + size * WIDE, top = FLOOR - n * HIGH, old = FLOOR - COUNT * HIGH;
  let art = '';
  for (let i = 0; i * 10 < n; i++) {
    const high = Math.min(10, n - i * 10) * HIGH;
    art += box(LEFT, FLOOR - i * 10 * HIGH - high, right - LEFT, high, `fill="${i % 2 ? '#e3b95c' : '#f0d28a'}"`);
  }
  art += line([LEFT, top], [right, top], RIM, 2);
  if (size !== OLD) art += line([LEFT, old], [346, old], INK, 1.5, ' stroke-dasharray="4 4"') + line([LEFT + OLD * WIDE, old], [LEFT + OLD * WIDE, FLOOR], INK, 1.5, ' stroke-dasharray="4 4"') + label(350, old + 1, '100', 'start', 14) + label(350, old + 16, 'at first', 'start', 13);
  for (let k = 0; k <= LARGE; k++) art += line([LEFT + k * WIDE, FLOOR + 6], [LEFT + k * WIDE, FLOOR + (k === NEW || k === OLD ? 14 : 11)], INK, 1.2);
  art += box(LEFT - 8, 14, 8, FLOOR - 14, `fill="${WOOD}"`) + box(LEFT - 8, FLOOR, LARGE * WIDE + 16, 6, `fill="${WOOD}"`) + box(right, 14, 8, FLOOR - 14, `fill="${WOOD}" stroke="#5c3719"`);
  art += label(LEFT - 14, top + 7, text(count), 'end', 19, DARK) + label(LEFT - 14, top + 23, 'measures', 'end', 14);
  art += label(LEFT + NEW * WIDE, FLOOR + 27, String(NEW), 'middle', 15, DARK) + label(LEFT + OLD * WIDE, FLOOR + 27, String(OLD), 'middle', 14);
  art += label(219, FLOOR + 45, `One layer is one measure of ${size} āḍhakas`, 'middle', 14) + label(200, FLOOR + 63, `Each stripe is 10 layers. The heap: ${text(grain(size).product)} āḍhakas`, 'middle', 13);
  return { art, handle: [right + 4, 170] };
}

/** The inverse rule with the numbers of 78, and what the direct rule would have given. */
export function turned(): string[] {
  const { product, answer: count } = inverse(OLD, COUNT, NEW), wrong = direct(OLD, COUNT, NEW).answer;
  return [
    `Set them in a row: ${OLD}, ${COUNT}, ${NEW}. The first and last are both in āḍhakas, and the count is in the middle.`,
    `Multiply the middle by the <em>first</em>: ${COUNT} × ${OLD} = <b>${html(product)}</b>. That is the whole heap, in āḍhakas.`,
    `Divide by the <em>last</em>: ${html(product)} ÷ ${NEW} = <b>${html(count)}</b>. That is how many fives are in it.`,
    `The direct rule would give ${COUNT} × ${NEW} ÷ ${OLD} = ${html(wrong)}, which is fewer than ${COUNT}. Smaller measures can’t make fewer. That is why you ask first.`,
  ];
}

/* The third piece: two trade-proportion traps — entry 89 (the loan) and entry 93 (three traders). */

const keep = (s: string) => `<span style="white-space:nowrap">${s}</span>`;
const over = (n: bigint | number, d: bigint | number) =>
  BigInt(d) === 1n ? String(n) : keep(`<span class="frac" aria-hidden="true"><span>${n}</span><span>${d}</span></span><span class="sr"> ${n}/${d}</span>`);
const top = (x: Frac) => over(x.n, x.d);
const digits = (n: number, set: string) => [...String(n)].map((c) => set[Number(c)]).join('');
const overText = (n: number, d: number) => `${digits(n, '⁰¹²³⁴⁵⁶⁷⁸⁹')}⁄${digits(d, '₀₁₂₃₄₅₆₇₈₉')}`;
const list = (all: readonly string[]) => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`);

const CLAY = '#c9673c', CLAYRIM = '#7c3414', CLAYINK = '#96400f', GOLDEN = '#7a5000', GREEN = '#1f6b4a', RED = '#a32a1c';
const LENT_BOX = `fill="${CLAY}" stroke="${CLAYRIM}" stroke-width="1.5"`;
const EARN_BOX = `fill="${GOLD}" stroke="${RIM}" stroke-width="1.5"`;

export const trapTabs = [
  { key: 'loan', name: 'The loan (entry 89)' },
  { key: 'shares', name: 'Three traders (entry 93)' },
] as const;
export type TrapTab = (typeof trapTabs)[number]['key'];

export const TRAPS = { x: 0, y: 0, w: 400, h: 268 };

/* Trap A: Entry 89 — why not subtract 60% of 1000? */

const loanProducts = byProducts(TERMS89, BACK89)!;
const loanSup = bySupposition(TERMS89, BACK89)!;
/** The tempting shortcut: 60 in the hundred taken off 1000 leaves 400. */
export const LOAN_WRONG = sub(BACK89, interest(TERMS89, BACK89));
/** Slider stops in steps of 25 coins, opening on 400 (stop 16); the answer is 625 (stop 25). */
export const LOAN_SLIDER = { min: 10, max: 40, first: 16, step: 25 } as const;
export const loanLentAt = (stop: number): Frac => frac(stop * LOAN_SLIDER.step);
export const loanOutput = (stop: number) => `${text(loanLentAt(stop))} coins`;
export const loanAsk = `At ${text(TERMS89.rate)}% a month (${text(loanProducts.products[1])}% a year), a loan plus interest comes back as ${BACK89}. Slide the amount lent until ${BACK89} comes back.`;

export function loanVerdict(stop: number, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const lent = loanLentAt(stop), earned = interest(TERMS89, lent), back = comesBack(TERMS89, lent), short = sub(BACK89, back);
  const yearRate = text(loanProducts.products[1]);
  if (equal(lent, loanSup.lent)) {
    return {
      right: true,
      state: 'right',
      words: `✓ Solved! <b>${html(lent)}</b> earns <b>${html(earned)}</b>, returning ${BACK89} (${keep(`${BACK89} ÷ ${top(loanSup.becomes)} = <b>${html(loanSup.lent)}</b>`)}).`,
    };
  }
  if (equal(lent, LOAN_WRONG)) {
    return {
      right: false,
      state: idle ? 'idle' : 'wrong',
      words: `Subtracting ${yearRate}% of ${BACK89} gives ${html(lent)}, which earns only ${html(earned)}—returning ${html(back)} (${html(short)} short). Try a larger loan.`,
    };
  }
  if (equal(lent, BACK89)) {
    return {
      right: false,
      state: 'wrong',
      words: `Too high: lending ${BACK89} earns ${html(earned)}, returning ${html(back)}. Try a smaller loan.`,
    };
  }
  if (sign(short) > 0) {
    return {
      right: false,
      state: 'wrong',
      words: `Too low: ${html(lent)} earns ${html(earned)}, returning ${html(back)} (${html(short)} short). Try a larger loan.`,
    };
  }
  return {
    right: false,
    state: 'wrong',
    words: `Too high: ${html(lent)} earns ${html(earned)}, returning ${html(back)} (${html(sub(0, short))} over ${BACK89}). Try a smaller loan.`,
  };
}

export function loanScene(stop: number): string {
  const lent = loanLentAt(stop), earned = interest(TERMS89, lent), back = comesBack(TERMS89, lent), short = sub(BACK89, back);
  const right = equal(lent, loanSup.lent), months = toNumber(TERMS89.months);
  const maxBack = toNumber(comesBack(TERMS89, loanLentAt(LOAN_SLIDER.max)));
  const tx = 16, wide = 368, scale = wide / maxBack;
  const long = toNumber(lent) * scale, more = toNumber(earned) * scale, end = tx + long + more, mark = tx + BACK89 * scale;
  let art = box(0, 0, TRAPS.w, TRAPS.h, 'fill="#fdf0d0"');
  art += label(tx, 24, `${text(TERMS89.rate)} in the hundred a month, for ${text(TERMS89.months)} months`, 'start', 14);
  art += label(tx, 44, `Interest is ${text(loanProducts.products[1])} in the hundred of what was lent`, 'start', 13, '#52635a');
  art += label(tx, 80, `Lent: ${text(lent)}`, 'start', 14, CLAYINK) + box(tx, 88, long, 30, LENT_BOX);
  art += label(tx, 146, `Comes back: <tspan fill="${CLAYINK}">${text(lent)}</tspan> + <tspan fill="${GOLDEN}">${text(earned)}</tspan> = ${text(back)}`, 'start', 14);
  art += box(tx, 154, long, 30, LENT_BOX) + box(tx + long, 154, more, 30, EARN_BOX);
  if (more / months >= 4) {
    for (let i = 1; i < months; i++) {
      const sx = tx + long + (more * i) / months;
      art += line([sx, 154], [sx, 184], RIM, 1);
    }
  }
  if (!right) {
    art += sign(short) > 0
      ? box(end, 154, mark - end, 30, 'fill="#fff" stroke="#22261f" stroke-dasharray="4 3"')
      : box(mark, 154, end - mark, 30, `fill="${RED}" fill-opacity=".45" stroke="${RED}" stroke-width="1.5"`);
  }
  const status = right ? `exactly ${BACK89} comes back` : `target ${BACK89}: ${sign(short) > 0 ? `${text(short)} short` : `${text(sub(0, short))} too much`}`;
  art += line([mark, 148], [mark, 202], right ? GREEN : INK, right ? 4 : 2.5);
  art += label(mark, 224, status, 'middle', 14, right ? GREEN : INK);
  art += box(6, 246, 388, 10, `rx="3" fill="${WOOD}"`);
  return art;
}

export function loanSpoken(stop: number): string {
  const lent = loanLentAt(stop);
  return `At ${spoken(TERMS89.rate)}% a month for ${spoken(TERMS89.months)} months: lent ${spoken(lent)}, interest ${spoken(interest(TERMS89, lent))}, returns ${spoken(comesBack(TERMS89, lent))}. Target is ${BACK89}.`;
}

export function loanSteps(): string[] {
  const [hundred, sixty] = loanProducts.products;
  const wrongEarned = interest(TERMS89, LOAN_WRONG), wrongBack = comesBack(TERMS89, LOAN_WRONG);
  return [
    `By products (entry 87, Gaṅgādhara’s note 4 to 89): 100 × 1 = ${html(hundred)} and ${text(TERMS89.rate)} × ${text(TERMS89.months)} = ${html(sixty)}, together ${html(loanProducts.sum)}. Share ${BACK89} in that proportion: ${keep(`${text(hundred)} × ${BACK89} ÷ ${text(loanProducts.sum)} = <b>${text(loanProducts.lent)}</b>`)} lent, and ${keep(`${text(sixty)} × ${BACK89} ÷ ${text(loanProducts.sum)} = <b>${text(loanProducts.interest)}</b>`)} interest.`,
    `By supposition (entries 87 and 89): suppose 1 was lent. In a year it earns ${top(loanSup.earns)} and comes back as ${top(loanSup.becomes)}. Divide: ${keep(`${BACK89} ÷ ${top(loanSup.becomes)} = <b>${text(loanSup.lent)}</b>`)}, leaving ${keep(`${BACK89} − ${text(loanSup.lent)} = <b>${text(loanSup.interest)}</b>`)}.`,
    `Why taking ${text(sixty)} in the hundred off ${BACK89} fails: that leaves ${html(LOAN_WRONG)}, which earns only ${html(wrongEarned)} and comes back as ${html(wrongBack)}.`,
  ];
}

/* Trap B: Entry 93 — equal gain vs proportional gain. */

const sharesAll = share(TRADERS93, AMOUNT93)!;
const sharesFair = gains(TRADERS93, AMOUNT93)!;
const sharesProfit = shareProfit(TRADERS93, AMOUNT93)!;
export const PROFIT93 = sub(AMOUNT93, sharesAll.pool);
const TRADER_NAMES = ['first', 'second', 'third'] as const;
const TRADER_COLOURS = ['#a8461c', '#2f6e49', '#7a4a9c'] as const;
const TRADER_TINTS = ['#f3cdb8', '#c9e0c9', '#ddcbe9'] as const;

/** Slider stops in steps of 2 coins for the first trader's gain, opening on 32 (stop 16, equal gains); fair is 24 (stop 12). */
export const SHARES_SLIDER = { min: 8, max: 18, first: 16, step: 2 } as const;

/** The middle trader put in 68, one third of 204, so his fair gain is 32 either way; shifting moves coins between the first and third. */
export function sharesSplit(stop: number): readonly [Frac, Frac, Frac] {
  const g0 = frac(stop * SHARES_SLIDER.step);
  const g1 = sharesFair[1]!;
  const g2 = sub(PROFIT93, add(g0, g1));
  return [g0, g1, g2];
}
export const sharesTotals = (stop: number): readonly Frac[] => sharesSplit(stop).map((g, i) => add(TRADERS93[i]!, g));
export const sharesRates = (stop: number): readonly Frac[] => sharesSplit(stop).map((g, i) => div(g, TRADERS93[i]!));
export const sharesIsFair = (stop: number): boolean => sharesRates(stop).every((r) => equal(r, sharesProfit.scale));
export const sharesOutput = (stop: number) => `${text(sharesSplit(stop)[0])} coins`;
export const sharesSummary = (stop: number) =>
  `Gains: ${sharesSplit(stop).map(text).join(', ')} · Shares: ${sharesTotals(stop).map(text).join(', ')}`;
export const sharesAsk = `Three traders put in ${TRADERS93.join(', ')} coins and made ${text(PROFIT93)} profit (${AMOUNT93} total). Slide the first trader’s gain until every coin earns the same.`;

export function sharesVerdict(stop: number, idle = false): { right: boolean; state: 'idle' | 'wrong' | 'right'; words: string } {
  const split = sharesSplit(stop), totals = sharesTotals(stop), rates = sharesRates(stop);
  if (sharesIsFair(stop)) {
    return {
      right: true,
      state: 'right',
      words: `✓ Fair! Every coin earns <b>${html(sharesProfit.scale)}</b>. Final shares: <b>${list(totals.map((x) => html(x)))}</b>.`,
    };
  }
  if (equal(split[0], split[1]) && equal(split[1], split[2])) {
    return {
      right: false,
      state: idle ? 'idle' : 'wrong',
      words: `Equal gains (${html(split[0])} each) pay ${over(split[0].n, TRADERS93[0])} per coin to trader 1 vs. ${over(split[2].n, TRADERS93[2])} to trader 3. Lower trader 1’s gain.`,
    };
  }
  let most = 0, least = 0;
  rates.forEach((r, i) => {
    if (sign(sub(r, rates[most]!)) > 0) most = i;
    if (sign(sub(r, rates[least]!)) < 0) least = i;
  });
  const dir = most === 0 ? 'Lower trader 1’s gain.' : 'Raise trader 1’s gain.';
  return {
    right: false,
    state: 'wrong',
    words: `Not level yet: trader ${most + 1} earns ${over(split[most]!.n, TRADERS93[most]!)} per coin vs. ${over(split[least]!.n, TRADERS93[least]!)} for trader ${least + 1}. ${dir}`,
  };
}

export function sharesScene(stop: number): string {
  const split = sharesSplit(stop), rates = sharesRates(stop), fair = sharesIsFair(stop);
  const pool = toNumber(sharesAll.pool), sx = 12, wide = 376, floor = 216, unit = 86, topY = floor - unit;
  const high = Math.max(...rates.map(toNumber)) * unit;
  let art = box(0, 0, TRAPS.w, TRAPS.h, 'fill="#fdf0d0"');
  art += label(sx, 20, 'Gold is profit. Taller gold means each coin earned more.', 'start', 13);
  let cur = sx;
  TRADERS93.forEach((put, i) => {
    const w = (put * wide) / pool, h = toNumber(rates[i]!) * unit, mid = cur + w / 2;
    art += box(cur, topY, w, unit, `fill="${TRADER_TINTS[i]}" stroke="${TRADER_COLOURS[i]}" stroke-width="1.5"`);
    art += label(mid, topY + 34, 'put in', 'middle', 13) + label(mid, topY + 58, String(put), 'middle', 19);
    art += box(cur, topY - h, w, h, EARN_BOX);
    art += label(mid, topY - h / 2 + 6, `+${text(split[i]!)}`, 'middle', 16, INK);
    art += label(mid, floor + 18, 'per coin', 'middle', 12, TRADER_COLOURS[i]);
    art += label(mid, floor + 39, `${overText(Number(split[i]!.n), put)}${fair ? ` = ${text(rates[i]!)}` : ''}`, 'middle', fair ? 14 : 16, TRADER_COLOURS[i]);
    cur += w;
  });
  art += line([sx - 4, topY - high], [sx + wide + 4, topY - high], fair ? GREEN : INK, fair ? 3.5 : 1.5, fair ? '' : ' stroke-dasharray="5 4"');
  art += label(sx + wide, topY - high - 6, fair ? 'all level' : 'highest per coin', 'end', 13, fair ? GREEN : INK);
  return art;
}

export function sharesSpoken(stop: number): string {
  const split = sharesSplit(stop), totals = sharesTotals(stop), rates = sharesRates(stop), fair = sharesIsFair(stop);
  return TRADERS93.map((put, i) =>
    `The ${TRADER_NAMES[i]} trader put in ${put}, gains ${spoken(split[i]!)} for ${spoken(totals[i]!)} in all, earning ${split[i]!.n}/${put} per coin${fair ? ` (${spoken(rates[i]!)})` : ''}.`,
  ).join(' ');
}

export function sharesSteps(): string[] {
  const eq = sharesFair[1]!;
  return [
    `Add what they put in: ${keep(`${TRADERS93.join(' + ')} = <b>${text(sharesAll.pool)}</b>`)}. Every coin in the pool grew in the same ratio: ${keep(`${AMOUNT93} ÷ ${text(sharesAll.pool)} = ${top(sharesAll.scale)}`)}.`,
    `Entry 92 (first way): multiply each stake by ${AMOUNT93} and divide by ${text(sharesAll.pool)}. The shares are <b>${list(sharesAll.shares.map(text))}</b>. Subtract each stake to leave gains of <b>${list(sharesFair.map(text))}</b>.`,
    `Entry 93 (second way): take the pool from ${AMOUNT93} to get the profit, ${keep(`${AMOUNT93} − ${text(sharesAll.pool)} = <b>${text(PROFIT93)}</b>`)}. Share ${text(PROFIT93)} in proportion to ${TRADERS93.join(', ')}: gains of <b>${list(sharesProfit.shares.map(text))}</b>, or ${html(sharesProfit.scale)} per coin.`,
    `Why equal gains (${text(eq)} each) fail: a coin of the first trader earns ${over(eq.n, TRADERS93[0])}, while a coin of the third earns only ${over(eq.n, TRADERS93[2])}.`,
  ];
}
