/** Exact fractions on BigInt, always in lowest terms with a positive denominator. */
export interface Frac { readonly n: bigint; readonly d: bigint }
export type Num = Frac | bigint | number;

const gcd = (a: bigint, b: bigint): bigint => {
  while (b) [a, b] = [b, a % b];
  return a < 0n ? -a : a;
};

export function frac(n: bigint | number, d: bigint | number = 1n): Frac {
  let a = BigInt(n), b = BigInt(d);
  if (b === 0n) throw new RangeError('zero denominator');
  if (b < 0n) [a, b] = [-a, -b];
  const g = gcd(a, b);
  return { n: a / g, d: b / g };
}

const F = (x: Num): Frac => (typeof x === 'object' ? x : frac(x));

export const add = (x: Num, y: Num): Frac => { const a = F(x), b = F(y); return frac(a.n * b.d + b.n * a.d, a.d * b.d); };
export const sub = (x: Num, y: Num): Frac => { const a = F(x), b = F(y); return frac(a.n * b.d - b.n * a.d, a.d * b.d); };
export const mul = (x: Num, y: Num): Frac => { const a = F(x), b = F(y); return frac(a.n * b.n, a.d * b.d); };
export const div = (x: Num, y: Num): Frac => { const a = F(x), b = F(y); return frac(a.n * b.d, a.d * b.n); };
export const equal = (x: Num, y: Num): boolean => { const a = F(x), b = F(y); return a.n === b.n && a.d === b.d; };
export const sign = (x: Num): -1 | 0 | 1 => { const { n } = F(x); return n < 0n ? -1 : n > 0n ? 1 : 0; };

/** Largest whole number not above x, as a BigInt. */
export function floorBig(x: Num): bigint {
  const { n, d } = F(x);
  return n / d - (n < 0n && n % d !== 0n ? 1n : 0n);
}

/** Largest whole number not above x. */
export function floor(x: Num): number {
  return Number(floorBig(x));
}

/** Largest whole number whose square is not above n. */
function floorRoot(n: bigint): bigint {
  if (n < 0n) throw new RangeError('root of a negative number');
  if (n < 2n) return n;
  let x = 1n << BigInt((n.toString(2).length + 1) >> 1);
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

/** The whole number nearest to the square root of n. */
export function nearestRoot(n: bigint): bigint {
  const r = floorRoot(n);
  // Past r + 1/2 when n > r r + r. It never lands exactly on the half.
  return n > r * r + r ? r + 1n : r;
}

function wholeRoot(n: bigint): bigint | null {
  if (n < 0n) return null;
  const r = floorRoot(n);
  return r * r === n ? r : null;
}

/** Exact square root, or null when it is not a fraction. */
export function sqrt(x: Num): Frac | null {
  const { n, d } = F(x);
  const a = wholeRoot(n), b = wholeRoot(d);
  return a === null || b === null ? null : frac(a, b);
}

const NUMBER_SAFE_BOUND = 1n << 1000n;
/** For positions and lengths in a drawing only, never for an answer. */
export function toNumber(x: Num): number {
  const { n, d } = F(x);
  if (n === 0n) return 0;
  const neg = n < 0n, a = neg ? -n : n;
  if (a < NUMBER_SAFE_BOUND && d < NUMBER_SAFE_BOUND) return Number(n) / Number(d);
  const exp = a.toString(2).length - d.toString(2).length;
  if (exp > 1024) return neg ? -Infinity : Infinity;
  if (exp < -1076) return 0;
  const shift = 54 - exp;
  const q = shift >= 0 ? (a << BigInt(shift)) / d : a / (d << BigInt(-shift));
  const scaled = -shift < -1022 ? Number(q) * 2 ** -512 * 2 ** (-shift + 512) : Number(q) * 2 ** -shift;
  return neg ? -scaled : scaled;
}
