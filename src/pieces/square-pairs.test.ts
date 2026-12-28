import { describe, expect, it } from 'vitest';
import { type Num, add, div, equal, frac, mul, sub, toNumber } from '../maths/fraction.ts';
import { bend, recipe, rectangle, roots } from '../maths/square-pairs.ts';
import { corners, outside, words } from './drawn.ts';
import {
  BEND_HIGH, BEND_STEPS, DROP, FIG, HUNT_HIGH, LAST, LONG, MOST, OPENING, answers, bendDrawing, bendGoal, bendGuess, checkLines, html, huntDrawing, huntGoal, huntGuess, huntSpoken, hunts,
  longAt, longChecks, method, outcome, picks, recipeChecks, text, tileWords, why, whySteps, working,
} from './square-pairs.ts';

const bad = /NaN|undefined|Infinity|null/;
const ALL = [1, 2, 3] as const;
const every = Array.from({ length: MOST * MOST }, (_, i) => frac(1 + (i % MOST), 1 + Math.floor(i / MOST)));
const at = Array.from({ length: LAST }, (_, i) => i + 1);
const longs = Array.from({ length: LONG.most - LONG.least + 1 }, (_, i) => LONG.least + i);
const said = (s: string) => words(s).replace(/\s+/g, ' ').trim();
const count = (s: string) => said(s).split(' ').filter((w) => /[\p{L}\d]/u.test(w)).length;

it('writes fractions as the book prints them', () => {
  expect([text(frac(57, 8)), text(frac(-1, 6)), text(9), said(html(frac(993, 32))), said(html(frac(-1, 2)))]).toEqual(['⁵⁷⁄₈', '−¹⁄₆', '9', '993/32', '− 1/2']);
});

describe('the hunt', () => {
  it('opens on 3/2, on a wrong number, and only 1 is right', () => {
    const h = hunts[0]!;
    expect(equal(h.larger, frac(3, 2))).toBe(true);
    expect(huntGuess(h.start, h, false, true)).toMatchObject({ right: false, state: 'idle' });
    expect(huntGuess(h.start, h, false).words).toBe('Neither is a square. Added: 9 × 9 and 8 over. Taken away: 8 × 8 and 7 over.');
    expect(said(huntGuess(8, h, false).words)).toBe('✓ That’s it: 3/2 and 1. Both boxes are square. Now try 9/4 in Change the starting number.');
    expect(huntSpoken(8, h)).toContain('Pair 3/2 and 1');
    expect(huntGuess(4, h, false).words).toContain('One of the two is a square');
    expect(huntGuess(9, h, false).words).toContain('less than nothing is left');
  });
  it('gives the reason when 1 comes the second time, in either order', () => {
    expect(said(huntGuess(4, hunts[1]!, true).words)).toBe('✓ 1 again. Why? Added, the 1 goes on and comes off again: 81 + 16 − 16. The square of 9/4 is left, so that box can’t fail. Only the other box matters.');
    expect(said(huntGuess(8, hunts[0]!, true).words)).toContain('144 + 64 − 64');
  });
  it('has one right number each time, 1 and 1, and never opens on it or shows it', () => {
    expect(hunts.map((h) => at.filter((k) => huntGuess(k, h, false).right))).toEqual([[8], [4]]);
    for (const h of hunts) { expect(huntGuess(h.start, h, false).right).toBe(false); expect(words(huntGoal(h))).not.toMatch(/\b1\b(?!\/)/); }
    expect(hunts.map(tileWords)).toEqual(['64 tiles make 1.', '16 tiles make 1.']);
  });
  it('draws as many tiles as it says, inside the drawing', () => {
    for (const h of hunts) for (const k of at) {
      const d = huntDrawing(k, h), other = mul(frac(k, h.parts), frac(k, h.parts)), one = h.parts ** 2;
      const tiles = (x: Num) => Number(mul(x, one).n);
      expect(outside(corners(d.art), { x: 0, y: 0, w: 400, h: HUNT_HIGH }), `${k}`).toEqual([]);
      expect(d.art + d.spoken + huntGuess(k, h, false).words).not.toMatch(bad);
      const filled = [...d.art.matchAll(/rx="1.5" fill="#/g)].length, base = tiles(mul(h.larger, h.larger)) - one;
      expect(filled).toBe(base + tiles(other) + Math.max(0, base - tiles(other)));
    }
  });
});

describe('the rectangle that bends', () => {
  it('opens on 4 by 1/2, and gives the book’s 3/2, 9/4 and 19/6 for 2, 4 and 6 (59-60)', () => {
    expect([bendDrawing(LONG.start).long, bendDrawing(LONG.start).short]).toEqual(['4', '¹⁄₂']);
    expect([4, 8, 12].map((k) => said(bendGuess('bent', k).words).split(' ')[5])).toEqual(['3/2.', '9/4.', '19/6.']);
    expect(longChecks('bent', 8).map((l) => said(l.value))).toEqual(['81/16 + 1 − 1 = 9/4 × 9/4', '81/16 − 1 − 1 = 7/4 × 7/4']);
  });
  it('gives nothing away before the rectangle is bent, or the guess is made', () => {
    expect(longChecks('flat', 8).map((l) => l.value)).toEqual(['?', '?']);
    expect(bendGuess('flat', 8).words).not.toMatch(/9\/4/);
    expect(bendGuess('bent', 8).right).toBe(false);
    expect(answers.map((_, i) => bendGuess('guessed', 8, i).right)).toEqual([false, true]);
    expect(new Set((['flat', 'bent', 'guessed'] as const).map(bendGoal)).size).toBe(3);
  });
  it('turns the part on the right into its gap exactly, at every length', () => {
    for (const k of longs) {
      const d = bendDrawing(k), [px, py] = d.pivot;
      // A quarter turn to the right about the pivot, then the way down.
      const turn = (x: number, y: number) => [px - (y - py), py + (x - px) + DROP] as const;
      const [x1, y1] = turn(d.arm.x, d.arm.y), [x2, y2] = turn(d.arm.x + d.arm.w, d.arm.y + d.arm.h);
      expect(Math.min(x1, x2)).toBeCloseTo(d.gap.x, 6); expect(Math.min(y1, y2)).toBeCloseTo(d.gap.y, 6);
      expect(Math.abs(x1 - x2)).toBeCloseTo(d.gap.w, 6); expect(Math.abs(y1 - y2)).toBeCloseTo(d.gap.h, 6);
    }
  });
  it('is inside its frame at every length, and a drag finds the length again', () => {
    for (const k of longs) {
      const d = bendDrawing(k);
      expect(outside(corners(d.art), { x: 0, y: 0, w: 400, h: BEND_HIGH }), `${k}`).toEqual([]);
      expect(d.art + d.words + d.spoken).not.toMatch(bad);
      expect(longAt(d.end[0])).toBe(k);
    }
    expect([longAt(-50), longAt(900)]).toEqual([LONG.least, LONG.most]);
  });
  it('has a method of five short steps, drawn inside its frame', () => {
    expect(BEND_STEPS).toBe(5);
    for (const k of longs) for (let s = 0; s < BEND_STEPS; s++) {
      const d = method(k, s);
      expect(outside(corners(d.art), FIG), `${k}, ${s}`).toEqual([]);
      expect(d.art + d.caption).not.toMatch(bad);
      expect(count(d.caption), said(d.caption)).toBeLessThanOrEqual(50);
    }
    expect(said(method(8, 3).caption)).toContain('half of 4 + 1/2, which is 9/4');
    expect(said(method(8, 4).caption)).toContain('1/4 + 2 = 9/4');
  });
});

describe('the recipes', () => {
  const lines = (which: 1 | 2 | 3, pick: Num) => working(which, pick).map((w) => w.line.split('→').map((x) => said(x.replace(/<span class="sr">, <\/span>/, ''))).join(' '));
  it('entry 60: the working for 1/2 has every number the book prints', () => {
    expect(lines(1, frac(1, 2))).toEqual(['1/2 1/4 2 1 1/2 1', '1 1 1/2 3/2']);
    expect(lines(2, 1)).toEqual(['1 2 1/2 3/2', '']);
    expect(recipeChecks(1, frac(1, 2)).map((l) => said(l.value))).toEqual(['9/4 + 1 − 1 = 3/2 × 3/2', '9/4 − 1 − 1 = 1/2 × 1/2']);
  });
  it('entry 61: 129 and 64 from 2, and the checks are 144 and 112 squared', () => {
    expect(working(3, 2).map((w) => w.value)).toEqual(['129', '64']);
    expect(lines(3, frac(1, 2))).toEqual(['1/2 1/4 1/16 1/2 3/2', '1/2 1/8 1']);
    expect(checkLines(129, 64).map((l) => said(l.value))).toEqual(['16641 + 4096 − 1 = 144 × 144', '16641 − 4096 − 1 = 112 × 112']);
  });
  it('says when the first number is below zero', () => {
    expect(words(outcome(1, frac(1, 4), 1).words)).toContain('the same as that of 1.');
    expect(said(why(1, frac(1, 4), 4).caption)).toContain('below zero');
    expect(working(1, frac(1, 4)).map((w) => w.low)).toEqual([true, false]);
    for (const w of ALL) for (const p of picks.slice(0, 4)) expect(outcome(w, p, 1).words).not.toContain('below zero');
  });
  it('opens on a pick of the book (60) whose pair is not the answer to the hunt', () => {
    expect(working(1, picks[OPENING]!).map((w) => said(w.value))).toEqual(['7/2', '57/8']);
  });
  it('the first recipe: what the other check leaves is a bent rectangle, each length times the first number', () => {
    for (const p of every) {
      const r = recipe(1, p), yy = mul(r.first, r.first), b = bend(...rectangle(1, p)), sq = (x: Num) => mul(x, x);
      expect(equal(sq(div(yy, 2)), mul(yy, sq(b.inner)))).toBe(true);
      expect(equal(mul(yy, 2), mul(yy, sub(sq(b.outer), sq(b.inner))))).toBe(true);
    }
    expect(said(why(1, 1, 2).caption)).toContain('Divide every length by the first number, 7/2.');
  });
  it('the third recipe: the larger number less 1, doubled, is a square', () => {
    for (const p of every) expect(equal(mul(2, sub(recipe(3, p).larger, 1)), mul(mul(4, mul(p, p)), mul(4, mul(p, p))))).toBe(true);
    expect(said(why(3, 3, 0).caption)).toContain('In this recipe twice 648 is a square too, 36 × 36.');
  });
  it('counts pairs without a wrong plural, and knows a pair it has had', () => {
    expect(outcome(1, 1, 2, true).words).toContain('You have had this pair before.');
    expect(outcome(1, 1, 1).words).not.toMatch(/\b1 pairs/);
    expect(outcome(1, 1, 2).words).toContain('2 pairs');
  });
  it('has words for every pick, and a reason drawn inside its frame', () => {
    for (const w of ALL) for (const p of every) {
      expect(outcome(w, p, 1).words + working(w, p).map((r) => r.value + r.how + r.line).join() + recipeChecks(w, p).map((r) => r.value).join()).not.toMatch(bad);
      for (let s = 0; s < whySteps[w]; s++) {
        const d = why(w, p, s);
        expect(outside(corners(d.art), FIG), `${w}, ${text(p)}, ${s}`).toEqual([]);
        expect(d.art + d.caption).not.toMatch(bad);
        expect(count(d.caption), said(d.caption)).toBeLessThanOrEqual(58);
      }
    }
  });
  it('the reasons speak of the recipe’s own numbers', () => {
    expect(said(why(2, 2, 1).caption)).toContain('1/4 + 2 = 9/4');
    for (const p of every) {
      const [a, b] = rectangle(1, p);
      expect(said(why(1, p, 4).caption)).toContain(`${said(html(a))} − ${said(html(b))}`);
      expect(equal(mul(bend(a, b).inner, 2), recipe(1, p).first)).toBe(true);
    }
  });
  it('the reason for the third recipe with 1/2 speaks of 1 and 1/2, and is to scale', () => {
    const r = roots(3, frac(1, 2)), say = Array.from({ length: whySteps[3] }, (_, s) => said(why(3, frac(1, 2), s).caption));
    expect(toNumber(sub(add(mul(r.long, r.long), mul(r.short, r.short)), frac(5, 4)))).toBe(0);
    expect(say[2]).toContain('1 + 1/2 = 3/2');
    expect(say[3]).toContain('1 − 1/2 = 1/2');
    expect(say.join()).not.toContain('scale');
    expect(why(3, 3, 2).caption).toContain('Not to scale');
  });
});
