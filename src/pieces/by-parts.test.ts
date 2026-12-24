import { describe, expect, it } from 'vitest';
import { corners, outside, words } from './drawn.ts';
import {
  BOTH_ROOM, BOTH_STEPS, PRODUCT_ROOM, PRODUCT_STEPS, RECT_HIGH, SQUARE_HIGH, SQUARE_STEPS, WIDEST, bothWays, cutAt, productDrawing,
  productGoal, productGuess, productMethod, products, show, squareDrawing, squareGoal, squareGuess, squareMethod, squares, stripAt,
} from './by-parts.ts';

const bad = /NaN|undefined|Infinity|null/;
const cuts = products.flatMap((c) => Array.from({ length: c.strips - 1 }, (_, i) => [c, i + 1] as const));
const sizes = squares.flatMap((c) => Array.from({ length: WIDEST }, (_, i) => [c, i + 1] as const));
const first = products[0]!, square = squares[0]!;

describe('the rectangle', () => {
  it('entry 16: opens on 135 by 12, with 1620 nowhere before it is found', () => {
    expect([first.by, first.strips]).toEqual([135, 12]);
    for (const c of products) {
      const total = String(c.by * c.strips);
      expect(productGoal(c)).not.toContain(total);
      expect(productDrawing(c.start, c, false).art).not.toContain(total);
      expect([c.easy, c.strips - c.easy, c.other, c.strips - c.other]).not.toContain(c.start);
      for (let cut = 1; cut < c.strips; cut++) for (const typed of [null, 0, 1, c.by * c.strips - 1, c.by * c.strips + 1]) {
        const g = productGuess(cut, typed, c);
        expect([g.right, g.words.includes(total)]).toEqual([false, false]);
      }
    }
  });
  it('is right at the product only, for every cut, and names the pieces', () => {
    for (const [c, at] of cuts) {
      const g = productGuess(at, c.by * c.strips, c);
      expect(g.right).toBe(true);
      expect(g.words).toContain(`${c.by * at} and ${c.by * (c.strips - at)}`);
    }
    expect(words(productGuess(8, 1620, first).words)).toContain('1080 and 540');
  });
  it('knows one piece alone, and the forgotten ten', () => {
    expect(productGuess(10, 1350, first).words).toContain('only one piece, 135 × 10');
    expect(productGuess(10, 270, first).words).toContain('only one piece, 135 × 2');
    expect(productGuess(10, 405, first).words).toContain('ten times larger');
    expect(productGuess(2, 1000, first).words).toBe('1000 is too small. Ten strips are 135 with a 0 at the end. Then add the other 2.');
    expect(productGuess(5, 2000, first).words).toContain('too large');
  });
  it('stays inside its drawing at every cut, and reads a drag back', () => {
    for (const [c, at] of cuts) for (const solved of [false, true]) {
      const d = productDrawing(at, c, solved);
      expect(outside([...corners(d.art), d.cut], { x: 0, y: 0, w: 400, h: RECT_HIGH }), `${c.by}, ${at}`).toEqual([]);
      expect(d.art + d.spoken).not.toMatch(bad);
      expect(d.art.match(/<rect/g)).toHaveLength(c.strips);
      expect(cutAt(d.cut[0], c)).toBe(at);
    }
    expect([cutAt(-900, first), cutAt(900, first)]).toEqual([1, 11]);
  });
  it('the method says 1350, 270, 1080, 540 and 1620, inside its drawing', () => {
    for (const c of products) for (let i = 0; i < PRODUCT_STEPS; i++) {
      const m = productMethod(c, i);
      expect(outside(corners(m.art), { x: 0, y: 0, ...PRODUCT_ROOM })).toEqual([]);
      expect(m.art + m.caption).not.toMatch(bad);
    }
    expect(words(productMethod(first, 2).caption)).toContain('1350 + 270 = 1620');
    expect(words(productMethod(first, 3).caption)).toContain('8 and 4. The pieces are 1080 and 540, and they make 1620 again');
  });
});

describe('the square', () => {
  it('entry 20: 297 is right at 3 only, as 294 × 300 + 9', () => {
    expect(square.side).toBe(297);
    expect(words(squareGuess(3, square).words)).toContain('294 × 300 = 88200, and the corner is 3 × 3 = 9. Nothing was lost in the move, so 297 × 297 = 88209.');
    for (const c of squares) {
      expect(sizes.filter(([d, n]) => d === c && squareGuess(n, c).right).map(([, n]) => n)).toEqual([c.best]);
      expect(c.start).not.toBe(c.best);
      expect(squareGoal(c)).not.toContain(show(c.side ** 2));
      for (let n = 1; n <= WIDEST; n++) if (n !== c.best) expect(squareGuess(n, c).words).not.toContain(show(c.side ** 2));
    }
    expect(squareGuess(5, squares[2]!).words).toContain('100,100,025');
  });
  it('says when a side ends in only one 0', () => {
    expect(squareGuess(7, square).words).toMatch(/^290 ends in one 0/);
    expect(squareGuess(6, square).words).toBe('291 × 303 is no easier than 297 × 297. Try another strip.');
  });
  it('stays inside its drawing at every size, and reads a drag back', () => {
    for (const [c, n] of sizes) {
      const d = squareDrawing(n, c);
      expect(outside([...corners(d.art), d.edge], { x: 0, y: 0, w: 400, h: SQUARE_HIGH }), `${c.side}, ${n}`).toEqual([]);
      expect(d.art + d.spoken).not.toMatch(bad);
      expect(stripAt(d.edge[0])).toBe(n);
    }
    expect([stripAt(-900), stripAt(900)]).toEqual([WIDEST, 1]);
  });
  it('keeps the area when the strip moves', () => {
    const area = (svg: string) => [...svg.matchAll(/<rect [^>]*width="([^"]+)" height="([^"]+)" fill="#/g)].reduce((s, [, w, h]) => s + Number(w) * Number(h), 0);
    for (const c of squares) for (let i = 0; i < SQUARE_STEPS; i++) {
      const m = squareMethod(c, i);
      expect(area(m.art)).toBeCloseTo(area(squareMethod(c, 0).art), 6);
      expect(outside(corners(m.art), { x: 50, y: 0, w: 310, h: SQUARE_HIGH - 24 })).toEqual([]);
      expect(m.art + m.caption).not.toMatch(bad);
    }
  });
});

describe('cut both ways, and back', () => {
  const said = Array.from({ length: BOTH_STEPS }, (_, i) => bothWays(i));
  const texts = (svg: string) => [...svg.matchAll(/<text[^>]*>([^<]+)</g)].map((m) => m[1]!);
  it('entry 20: opens on 14 as 10 and 4, which holds 100, 40, 40 and 16', () => {
    expect(texts(said[0]!.art)).toEqual(['10', '4', '10', '4', '100', '40', '40', '16']);
    expect(words(said[0]!.caption)).toContain('116 + 80 = 196');
  });
  it('stays inside its drawing', () => {
    for (const m of said) {
      expect(outside(corners(m.art), { x: 0, y: 0, ...BOTH_ROOM })).toEqual([]);
      expect(m.art + m.caption).not.toMatch(bad);
    }
  });
  it('entry 21: the root of 88209, with the numbers of note 3', () => {
    const has: [number, string[]][] = [
      [3, ['40000', '48209 is left']], [4, ['The doubled number is 4']], [5, ['48. Divide by 4 and you get 12', '9 is the most', '36000, and 12209 is left']],
      [6, ['which is 81', 'odd place: 122', '8100 goes, and 4109 is left']], [7, ['40 + 18 = 58', 'twice 29.']],
      [8, ['410. Divide by 58 and you get 7', '4060, and 49 is left']], [9, ['7 × 7 = 49']], [10, ['580 + 14 = 594', '297']],
    ];
    for (const [i, parts] of has) for (const p of parts) expect(words(said[i]!.caption)).toContain(p);
    for (const m of said.slice(0, -1)) expect(m.caption).not.toContain('297');
  });
  it('shows the number each step works on, with five marked places', () => {
    const left = said.slice(1).map((m) => texts(m.art).filter((t) => /^\d$/.test(t)).reverse().join(''));
    expect(left).toEqual(['88209', '88209', '88209', '48209', '48209', '12209', '4109', '4109', '49', '0']);
    for (const m of said.slice(1)) expect(m.art.match(/<line/g)).toHaveLength(5);
  });
});
