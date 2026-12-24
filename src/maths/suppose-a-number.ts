/** Entries 51 to 53: what each question does to a trial number. The rule that scales it (entry 50) is in supposition.ts. */
import { type Frac, type Num, add, div, frac, mul, sub } from './fraction.ts';
import { supposition } from './supposition.ts';

/** Entry 52: the parts of the heap, each of the whole, in the book's order. */
export const OFFERED = { siva: frac(1, 3), vishnu: frac(1, 5), sun: frac(1, 6), bhavani: frac(1, 4) } as const;
/** Entry 53: the parts of the purse, each of what remains: at Prayaga, at Kashi, in taxes, at Gaya. */
export const SPENT = [frac(1, 2), frac(2, 9), frac(1, 4), frac(6, 10)] as const;

const total = (parts: readonly Num[]) => parts.reduce<Frac>((t, p) => add(t, p), frac(0));

/** Entry 52. */
export function lotuses(heap: Num) {
  const siva = mul(heap, OFFERED.siva), vishnu = mul(heap, OFFERED.vishnu), sun = mul(heap, OFFERED.sun), bhavani = mul(heap, OFFERED.bhavani);
  const given = total([siva, vishnu, sun, bhavani]);
  return { siva, vishnu, sun, bhavani, given, left: sub(heap, given) };
}

/** Entry 53: at each stop, what the traveller had, what went, and what remained. */
export function purse(money: Num) {
  let had = add(money, 0);
  const stops = SPENT.map((part) => {
    const gave = mul(had, part), kept = sub(had, gave), stop = { part, had, gave, kept };
    had = kept;
    return stop;
  });
  return { stops, left: had };
}

/** What the four parts of the purse would come to if each were of the whole. It is more than 1, so that reading can't be meant. */
export const spentOfWhole = total(SPENT);

/** Entry 51, in the order the book works it. */
export function number51(x: Num) {
  const five = mul(x, 5), less = sub(five, div(five, 3)), tenth = div(less, 10);
  const third = div(x, 3), half = div(x, 2), quarter = div(x, 4);
  return { five, less, tenth, third, half, quarter, result: total([tenth, third, half, quarter]) };
}

/** A trial scaled to the true number. `share` is the part of any number that is left, and `scale` is what the trial must be multiplied by. */
export function scaled(given: Num, trial: Num, left: (x: Num) => Frac) {
  const { result, product, answer } = supposition(given, trial, left);
  return { result, product, answer, share: div(result, trial), scale: div(given, result), times: div(result, given) };
}
