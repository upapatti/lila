import { describe, expect, it } from 'vitest';
import { type Frac, add, div, equal, frac, mul, sign, sub } from './fraction.ts';
import { MONEY, inUnits } from './rule-of-three.ts';
import { AMOUNT93, KAKINIS97, MEAL97, MONEY98, PERFUME98, TRADERS93, gains, purchase, share, shareProfit, total } from './fair-shares.ts';

const F = (...x: (number | [number, number])[]) => x.map((v) => (typeof v === 'number' ? frac(v) : frac(...v)));
const pick = (from: number, to: number) => from + Math.floor(Math.random() * (to - from + 1));
const some = (n: number, make: () => Frac) => Array.from({ length: n }, make);
const KAKINIS = MONEY[1] * MONEY[2];

describe('the printed numbers', () => {
  it('entry 93: 51, 68 and 85 make 204, and share 300 as 75, 100 and 125', () => {
    const s = share(TRADERS93, AMOUNT93)!;
    expect([s.pool, s.shares, s.scale]).toEqual([frac(204), F(75, 100, 125), frac(25, 17)]);
    expect(s.products).toEqual(F(15300, 20400, 25500));
  });
  it('entry 93: the gains are 24, 32 and 40, from the shares and from the profit of 96', () => {
    expect(gains(TRADERS93, AMOUNT93)).toEqual(F(24, 32, 40));
    expect(shareProfit(TRADERS93, AMOUNT93)!.shares).toEqual(F(24, 32, 40));
    expect(total(F(24, 32, 40))).toEqual(frac(96));
  });
  it('entry 97: 4/7 and 1/8 make 39/56, and the 13/64 is shared as 1/6 (1817 prints 1/5) and 7/192', () => {
    const p = purchase(MEAL97, frac(KAKINIS97, KAKINIS))!;
    expect(KAKINIS).toBe(64);
    expect([p.costs, p.sum]).toEqual([F([4, 7], [1, 8]), frac(39, 56)]);
    expect(p.prices).toEqual(F([1, 6], [7, 192]));
    expect(p.quantities).toEqual(F([7, 12], [7, 24]));
    expect(total(p.prices)).toEqual(frac(13, 64));
    expect(total(F([1, 5], [7, 192]))).not.toEqual(frac(13, 64));
  });
  it('entry 97: that is 10 kakinis and 13 1/3 shells, and 2 kakinis and 6 2/3 shells', () => {
    const shells = purchase(MEAL97, KAKINIS97)!.prices.map((k) => inUnits(k, [MONEY[3]]));
    expect(shells).toEqual([F(10, [40, 3]), F(2, [20, 3])]);
    expect(purchase(MEAL97, frac(KAKINIS97, KAKINIS))!.prices.map((d) => inUnits(d, MONEY.slice(1)))).toEqual([F(0, 2, 2, [40, 3]), F(0, 0, 2, [20, 3])]);
  });
  it('entry 98: 14 2/9, 8/9 and 8/9 drammas buy 4/9, 64/9 and 32/9 palas', () => {
    const p = purchase(PERFUME98, MONEY98)!;
    expect(p.prices).toEqual(F([128, 9], [8, 9], [8, 9]));
    expect(p.quantities).toEqual(F([4, 9], [64, 9], [32, 9]));
  });
  it('Brahmagupta 12.16, the note of Chaturveda: nine dealers put in 1 to 9 and share 495', () =>
    expect(share([1, 2, 3, 4, 5, 6, 7, 8, 9], 495)!.shares).toEqual(F(11, 22, 33, 44, 55, 66, 77, 88, 99)));
});

describe('random numbers, checked another way', () => {
  it('deals the amount out to every coin alike', () => {
    for (let k = 0; k < 1000; k++) {
      // Every coin of the amount is cut into as many crumbs as there are coins in the pool, and each of those gets one crumb.
      const parts = Array.from({ length: pick(1, 5) }, () => pick(0, 12)), owners = parts.flatMap((n, i) => Array<number>(n).fill(i)), amount = pick(0, 40);
      if (!owners.length) { expect(share(parts, amount)).toBeNull(); continue; }
      const crumbs = parts.map(() => 0);
      for (let coin = 0; coin < amount; coin++) for (const who of owners) crumbs[who]!++;
      expect(share(parts, amount)!.shares).toEqual(crumbs.map((n) => frac(n, owners.length)));
    }
  });
  it('uses the whole amount and keeps the ratios, for fractions too, and both ways of 93 agree', () => {
    for (let k = 0; k < 1000; k++) {
      const parts = some(pick(1, 5), () => frac(pick(1, 40), pick(1, 12))), amount = frac(pick(1, 400), pick(1, 12)), s = share(parts, amount)!;
      expect(total(s.shares)).toEqual(amount);
      s.shares.forEach((x, i) => { expect(mul(x, parts[0]!)).toEqual(mul(s.shares[0]!, parts[i]!)); expect(div(x, parts[i]!)).toEqual(s.scale); });
      const profit = shareProfit(parts, amount), loss = sign(sub(amount, total(parts))) < 0;
      if (loss) expect(profit).toBeNull();
      else expect(profit!.shares).toEqual(gains(parts, amount));
      expect(total(gains(parts, amount)!)).toEqual(sub(amount, total(parts)));
    }
  });
  it('buys goods in the wanted portions, at the asked prices, for all the money', () => {
    for (let k = 0; k < 1000; k++) {
      const goods = Array.from({ length: pick(1, 4) }, () => ({ price: frac(pick(1, 30), pick(1, 9)), measure: frac(pick(1, 30), pick(1, 9)), portion: frac(pick(1, 16), pick(1, 3)) }));
      const money = frac(pick(1, 60), pick(1, 64)), p = purchase(goods, money)!;
      expect(total(p.prices)).toEqual(money);
      goods.forEach((g, i) => {
        // What the merchant asks for that quantity, and one portion of every kind being equally much.
        expect(equal(mul(p.quantities[i]!, div(g.price, g.measure)), p.prices[i]!)).toBe(true);
        expect(div(p.quantities[i]!, g.portion)).toEqual(div(p.quantities[0]!, goods[0]!.portion));
        expect(div(p.quantities[i]!, g.portion)).toEqual(p.scale);
      });
    }
  });
});

describe('no answer', () => {
  it('when nothing was put in, or something is less than nothing', () => {
    for (const parts of [[], [0], [0, 0], [-1, 5], [5, -5]]) expect(share(parts, 10)).toBeNull();
    expect(share([1, 2], -1)).toBeNull();
    expect([gains([], 10), shareProfit([5, 5], 9)]).toEqual([null, null]);
  });
  it('gives nothing to someone who put in nothing, and a loss below nothing', () => {
    expect(share([0, 3], 9)!.shares).toEqual(F(0, 9));
    expect(gains([60, 90], 100)).toEqual(F(-20, -30));
    expect(share([4], 9)!.shares).toEqual([add(9, 0)]);
  });
  it('when goods have no price, measure or portion, or there is no money', () => {
    expect(purchase([], 5)).toBeNull();
    expect(purchase(MEAL97, 0)).toBeNull();
    for (const bad of [{ price: 0 }, { measure: 0 }, { portion: 0 }, { price: -1 }]) expect(purchase([{ price: 1, measure: 1, portion: 1, ...bad }], 5)).toBeNull();
  });
});
