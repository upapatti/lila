import { describe, expect, it } from 'vitest';
import { add, equal, frac, sign, sub, toNumber } from '../maths/fraction.ts';
import { mix, plainAverage, turning } from '../maths/gold.ts';
import { corners, outside, words } from './drawn.ts';
import { HIDES, type Puzzle, RANGE, ROOM, SIZE, answerOf, averageAt, drawing, goalOf, handleAt, heldOf, judge, leanOf, mashas, method, placeAt, puzzles, settingOf, signs, spoken, turned, valueAt, valueWords, xOf } from './gold.ts';

const every: Puzzle[] = HIDES.flatMap((h) => puzzles[h]);
const places = (p: Puzzle): number[][] => {
  const { min, max } = RANGE[p.hide], one = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  return p.hide === 'weights' ? one.flatMap((a) => one.map((b) => [a, b])) : one.map((a) => [a]);
};
const book = (h: Puzzle['hide']) => puzzles[h][0]!;
const said = (p: Puzzle, ...at: number[]) => words(judge(p, at).words);

describe('the puzzles', () => {
  it('open on the numbers of 102, 105 and 109, with the printed answers', () => {
    expect(HIDES.map((h) => answerOf(book(h)).map(toNumber))).toEqual([[12], [15], [4, 2]]);
    expect(said(book('mix'), 24)).toContain('the mix has fineness 12');
    expect(said(book('fineness'), 15)).toContain('the 6 māṣas have fineness 15');
    for (const [low, high] of [[4, 2], [8, 4], [2, 1]] as const) expect(judge(book('weights'), [low, high]).right).toBe(true);
  });
  it('balance exactly at the answer of the rule, which the sliders can reach, and never at the start', () => {
    for (const p of every) {
      const right = places(p).filter((at) => judge(p, at).right), answer = answerOf(p);
      if (p.hide === 'weights') {
        expect(right.length).toBeGreaterThan(2);
        for (const [a, b] of right) expect(a! * toNumber(answer[1]!)).toBe(b! * toNumber(answer[0]!));
      } else {
        expect(right).toHaveLength(1);
        expect(equal(valueAt(p.hide, right[0]![0]!), answer[0]!)).toBe(true);
      }
      expect(places(p)).toContainEqual([...p.start]);
      expect(judge(p, p.start).right).toBe(false);
    }
  });
  it('are not solved by the plain average, but for the book’s own 105', () => {
    for (const p of every) if (p.hide !== 'weights') {
      const s = settingOf(p, answerOf(p).map((x) => (p.hide === 'mix' ? toNumber(x) * 2 : toNumber(x))));
      expect(equal(plainAverage(s.lumps)!, s.support), `${p.hide} ${p.start}`).toBe(p === book('fineness'));
    }
  });
});

describe('the words', () => {
  it('102: the plain average is too low, and why', () => {
    expect(averageAt(book('mix'))).toBe(23);
    expect(said(book('mix'), 23)).toBe('It tips to the right, so 11 1/2 is too low. This is the plain average, which forgets how much each lump weighs. Weight times distance is 7 on the left, and 17 on the right.');
    expect(said(book('mix'), 26)).toContain('too high');
  });
  it('105: the plain average is right only by luck, and only with the book’s numbers', () => {
    expect(said(book('fineness'), 15)).toContain('The plain average gives 15 here too, but only by luck.');
    expect(said(puzzles.fineness[1]!, 12)).not.toContain('average');
  });
  it('say what holds the beam, and never that its support is wrong where it can’t move', () => {
    expect(heldOf(book('mix'))).toContain('unless its support stands at the fineness of the mix');
    for (const p of every) if (p.hide !== 'mix') expect(heldOf(p)).toContain(`unless these lumps really make a mix of ${p.mixed}.`);
  });
  it('agree with the way the beam leans', () => {
    for (const p of every) for (const at of places(p)) {
      const s = settingOf(p, at), m = mix(s.lumps)!, way = sign(sub(m.fineness, s.support)), w = said(p, ...at);
      expect(way === 0 ? 0 : w.startsWith('It tips to the right') ? 1 : w.startsWith('It tips to the left') ? -1 : 9).toBe(way);
      expect(Math.sign(leanOf(s))).toBe(way);
      expect(spoken(p, at, 'free')).toContain(way === 0 ? 'The beam is level' : `tipped to the ${way > 0 ? 'right' : 'left'}`);
      if (p.hide === 'mix' && way) expect(w).toContain(way > 0 ? 'too low' : 'too high');
      if (p.hide === 'fineness' && way) expect(w).toContain(sub(answerOf(p)[0]!, at[0]!).n > 0n ? 'finer than' : 'less fine than');
      expect(w).not.toMatch(/NaN|undefined|null|\b1 māṣas|\b1 are/);
    }
  });
  it('do not give the answer away before it is found', () => {
    for (const p of every) if (p.hide !== 'weights') {
      const answer = answerOf(p)[0]!, shown = goalOf(p) + words(signs(p, settingOf(p, p.start), false));
      if (p.hide === 'mix') expect(shown).not.toContain(String(toNumber(answer)));
      for (const at of places(p)) if (!judge(p, at).right) expect(said(p, ...at)).not.toMatch(/have fineness|has fineness|average gives/);
    }
  });
  it('collect the pairs of 109', () => {
    expect(said(book('weights'), 4, 2)).toContain('Only the ratio is fixed, 4 to 2. Find another right pair.');
    expect(words(judge(book('weights'), [8, 4], ['4 and 2']).words)).toContain('There is no end to the right pairs, all in the ratio 4 to 2. Found so far: 4 and 2; 8 and 4.');
    expect(words(judge(book('weights'), [4, 2], ['4 and 2']).words)).toContain('Find another right pair.');
    expect(words(judge(book('weights'), [4, 2], ['4 and 2', '8 and 4']).words)).toContain('Found so far: 4 and 2; 8 and 4.');
    expect(said(book('weights'), 3, 3)).toContain('Equal weights balance only halfway between the two.');
  });
  it('write one masha and more', () => {
    expect([0, 1, 2, frac(1, 2)].map((x) => words(mashas(x)))).toEqual(['0 māṣas', '1 māṣa', '2 māṣas', ' 1/2 māṣas']);
    expect(words(valueWords(book('mix'), 23))).toBe('11 1/2');
  });
});

describe('the beam', () => {
  it('stays inside its drawing at every setting, held, half fallen and fallen', () => {
    for (const p of every) for (const at of places(p)) {
      const setting = settingOf(p, at), end = leanOf(setting);
      for (const [lean, held, told] of [[0, true, false], [end / 2, false, false], [end, false, true]] as const) {
        const art = drawing({ setting, lean, held, told }) + signs(p, setting, told);
        expect(outside(corners(art), SIZE), `${p.hide} ${at} ${lean}`).toEqual([]);
        expect(art).not.toMatch(/NaN|undefined|Infinity|null/);
      }
      const spot = handleAt(p, setting, end);
      expect(spot === null).toBe(p.hide === 'weights');
      if (spot) expect(outside([spot], SIZE)).toEqual([]);
    }
  });
  it('draws one bar for each masha', () => {
    for (const p of every) for (const at of places(p)) {
      const setting = settingOf(p, at), bars = [...drawing({ setting, lean: 0, held: false, told: false }).matchAll(/fill="#e[0-9a-f]{5}" stroke/g)].length;
      expect(bars).toBe(toNumber(setting.lumps.reduce((t, l) => add(t, l.weight), frac(0))));
    }
  });
  it('touches the ground with the heavier end only', () => {
    for (const p of every) for (const at of places(p)) {
      const s = settingOf(p, at), lean = leanOf(s), f = toNumber(s.support);
      const low = [9.35, 16.65].map((e) => turned([xOf(e), 184], f, lean)[1]), down = Math.max(...low);
      if (lean) expect(down).toBeCloseTo(208, 6); else expect(low).toEqual([184, 184]);
      if (lean) expect(low[lean > 0 ? 1 : 0]).toBe(down);
      expect(turned([xOf(f), 184], f, lean)).toEqual([xOf(f), 184]);
    }
  });
  it('gives back the slider’s place where the handle is, and stops at the ends', () => {
    for (const hide of ['mix', 'fineness'] as const) {
      const { min, max } = RANGE[hide];
      for (let at = min; at <= max; at++) expect(placeAt(hide, xOf(toNumber(valueAt(hide, at))))).toBe(at);
      expect([placeAt(hide, -900), placeAt(hide, 900)]).toEqual([min, max]);
    }
  });
});

describe('the method', () => {
  it('stays inside its drawing', () => {
    for (const p of every) for (const s of method(p)) {
      expect(outside(corners(s.art), ROOM), p.hide).toEqual([]);
      expect(s.art + s.caption).not.toMatch(/NaN|undefined|Infinity|null|width="-|1 māṣas/);
    }
  });
  it('has the printed numbers of 102 and 103', () => {
    const s = method(book('mix')).map((x) => words(x.caption));
    expect(s[0]).toContain('4 × 10 = 40, 2 × 11 = 22, 4 × 12 = 48 and 10 × 13 = 130');
    expect(s[1]).toContain('240');
    expect(s[2]).toContain('240 ÷ 20 = 12');
    expect(s[3]).toContain('If 16 māṣas are left, their fineness is 15. If the gold is refined to fineness 16, 15 māṣas are left.');
    expect(puzzles.mix.map((p) => method(p).length)).toEqual([4, 3]);
  });
  it('has those of 105 and 109', () => {
    const s = (['fineness', 'weights'] as const).map((h) => method(book(h)).map((x) => words(x.caption)).join(' '));
    for (const x of ['12 × 16 = 192', 'together 102', '192 − 102 = 90', '90 ÷ 6 = 15']) expect(s[0]).toContain(x);
    for (const x of ['16 − 12 = 4', '12 − 10 = 2', '4 māṣas of 10 and 2 of 16', '8 and 4', '2 and 1']) expect(s[1]).toContain(x);
  });
  it('draws twice as much gold twice as wide', () => {
    for (const p of puzzles.weights) {
      const [once, twice] = method(p).slice(2).map((x) => [...x.art.matchAll(/<rect [^>]*width="([^"]*)"[^>]*stroke="#7d4f12"/g)].map((m) => Number(m[1])));
      expect(once).toHaveLength(2);
      twice!.forEach((w, i) => expect(w).toBeCloseTo(2 * once![i]!, 1));
    }
  });
  it('claims no height for the lump of 105 before it is known', () => {
    for (const p of puzzles.fineness) { const s = method(p)[1]!; expect([...s.art.matchAll(/<rect /g)]).toHaveLength(p.known.length); expect(s.art).toContain('>?<'); }
  });
  it('fills under the line just what stands over it', () => {
    for (const p of every) { const s = settingOf(p, answerOf(p).map((x) => (p.hide === 'mix' ? 2 : 1) * toNumber(x))), t = turning(s.lumps, s.support); expect(equal(t.left, t.right)).toBe(true); }
  });
});
