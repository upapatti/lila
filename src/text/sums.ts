import { type Frac, add, div, frac, mul, sign, sqrt, sub } from '../maths/fraction.ts';

/** Works out a sum exactly. Knows + - * / ^ ( ) and sqrt( ), whole numbers only as written. */
function value(source: string): Frac {
  const tokens = source.match(/\d+|sqrt|[-+*/^()]|\S/g) ?? [];
  let at = 0;
  const fail = (): never => { throw new Error(`cannot read "${source.trim()}"`); };
  const eat = (t: string) => (tokens[at] === t ? (at++, true) : false);
  const atom = (): Frac => {
    if (eat('-')) return sub(0, power());
    if (eat('(')) { const v = sum(); if (!eat(')')) fail(); return v; }
    if (eat('sqrt')) {
      if (!eat('(')) fail();
      const v = sqrt(sum());
      if (!eat(')')) fail();
      return v ?? fail();
    }
    const t = tokens[at++];
    return t && /^\d+$/.test(t) ? frac(BigInt(t)) : fail();
  };
  const power = (): Frac => {
    const base = atom();
    if (!eat('^')) return base;
    const n = Number(tokens[at++]);
    if (!Number.isInteger(n) || n < 0 || n > 20) fail();
    let v = frac(1);
    for (let i = 0; i < n; i++) v = mul(v, base);
    return v;
  };
  const product = (): Frac => {
    let v = power();
    for (;;) if (eat('*')) v = mul(v, power()); else if (eat('/')) v = div(v, power()); else return v;
  };
  const sum = (): Frac => {
    let v = product();
    for (;;) if (eat('+')) v = add(v, product()); else if (eat('-')) v = sub(v, product()); else return v;
  };
  const v = sum();
  return at === tokens.length ? v : fail();
}

/** Is a statement such as "3^2 + 4^2 = 25" true? Also takes < and >, and chains. Throws if it cannot be read. */
export function holds(statement: string): boolean {
  const pieces = statement.split(/([=<>])/);
  if (pieces.length < 3) throw new Error(`"${statement}" has no =, < or >`);
  const values = pieces.filter((_, i) => i % 2 === 0).map(value);
  return values.slice(1).every((v, i) => {
    const s = sign(sub(values[i]!, v)), op = pieces[2 * i + 1];
    return op === '=' ? s === 0 : op === '<' ? s < 0 : s > 0;
  });
}
