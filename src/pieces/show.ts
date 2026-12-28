import { type Frac, type Num, add, equal, floorBig, sub } from '../maths/fraction.ts';

const parts = (x: Num) => {
  const f = add(x, 0);
  const negative = f.n < 0n;
  const size = negative ? sub(0, f) : f;
  const whole = floorBig(size);
  return { minus: negative ? '−' : '', whole, rest: sub(size, whole) };
};

const small = (n: bigint, zero: string) => [...String(n)].map((c) => (zero === '₀' ? '₀₁₂₃₄₅₆₇₈₉' : '⁰¹²³⁴⁵⁶⁷⁸⁹')[Number(c)]).join('');

/** 20/3 as "6²⁄₃", for places that take only plain text. */
export function text(x: Num): string {
  const { minus, whole, rest } = parts(x);
  if (rest.n === 0n) return `${minus}${whole}`;
  return `${minus}${whole || ''}${small(rest.n, '⁰')}⁄${small(rest.d, '₀')}`;
}

const stack = (f: Frac) => `<span class="frac" aria-hidden="true"><span>${f.n}</span><span>${f.d}</span></span>`;

/** The same, with a stacked fraction. */
export function html(x: Num): string {
  const { minus, whole, rest } = parts(x);
  if (rest.n === 0n) return `${minus}${whole}`;
  return `${minus}${whole || ''}${stack(rest)}<span class="sr"> ${rest.n}/${rest.d}</span>`;
}

/** 20/3 as "6 and 2/3", for screen readers (aria-valuetext and .sr regions). Never use `text()` there. */
export function spoken(x: Num): string {
  const { minus, whole, rest } = parts(x);
  if (rest.n === 0n) return `${minus}${whole}`;
  return whole === 0n ? `${minus}${rest.n}/${rest.d}` : `${minus}${whole} and ${rest.n}/${rest.d}`;
}

/** Words made with `html`, for a screen reader: only its own version of a fraction, without tags. */
export const spokenOf = (words: string) => words.replace(/<span class="frac".*?<\/span><\/span>/g, '').replace(/<[^>]+>/g, '');

export const bees = (x: Num) => `${text(x)} ${equal(x, 1) ? 'bee' : 'bees'}`;
