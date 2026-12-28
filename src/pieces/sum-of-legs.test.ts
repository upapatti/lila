import { describe, expect, it } from 'vitest';
import { corners, outside, words } from './drawn.ts';
import { X, Y, choices, drawing, goal, guess, last, method, name, roomFor, sceneSpoken, sideAt, spoken, steps, uprightOf } from './sum-of-legs.ts';

const sides = (c: (typeof choices)[number]) => Array.from({ length: last(c) }, (_, i) => i + 1);
const book = choices[0]!, other = choices[4]!;

describe('the guess', () => {
  it('entry 157: opens on 17 and 23, on a wrong split, and is right at 8 and 15, either way round', () => {
    expect([book.diagonal, book.given, book.known]).toEqual([17, 23, 'sum']);
    expect(sides(book).filter((s) => guess(s, book).right)).toEqual([8, 15]);
    expect(guess(8, book)).toMatchObject({ right: true, state: 'right' });
    expect(words(guess(8, book).words)).toBe('✓ It fits! Side 8 and upright 15. Swapping them fits too. Open Show the method below.');
    expect(guess(5, book, true)).toMatchObject({ right: false, state: 'idle' });
    expect(guess(7, book).words).toContain('too far apart');
    expect(guess(9, book).words).toContain('too close');
  });
  it('entry 158: 13 and 7 are right only at 5 and 12', () => {
    expect([other.diagonal, other.given, other.known]).toEqual([13, 7, 'difference']);
    expect(sides(other).filter((s) => guess(s, other).right)).toEqual([5]);
    expect(words(guess(5, other).words)).toBe('✓ It fits! Side 5 and upright 12. Open Show the method below.');
  });
  it('never starts on an answer, and gives none away', () => {
    for (const c of choices) {
      expect(guess(c.start, c).right, name(c)).toBe(false);
      expect(guess(c.start, c).words).not.toContain('No right triangle');
      expect(c.start).toBeLessThanOrEqual(last(c));
    }
    expect(goal(book) + goal(other)).not.toMatch(/\b(8|15|5|12)\b/);
    expect(spoken(5, book)).toBe('side 5, upright 18');
    expect(sceneSpoken(8, book)).toContain('fits exactly');
  });
  it('a total of 25 is never close enough and one of 16 never far enough, and both say so', () => {
    const [large, small] = [choices[2]!, choices[3]!];
    expect(sides(large).every((s) => /too far|doesn’t reach/.test(guess(s, large).words))).toBe(true);
    expect(sides(small).every((s) => /too close|sticks out/.test(guess(s, small).words))).toBe(true);
    expect(sides(large).filter((s) => guess(s, large).words.includes('No right triangle'))).toEqual([10, 11, 12, 13, 14, 15]);
    expect(sides(small).filter((s) => guess(s, small).words.includes('No right triangle'))).toEqual([1, 2, 3, 13, 14, 15]);
  });
});

describe('the drawing', () => {
  it('stays inside at every setting of every choice', () => {
    for (const c of choices) for (const s of sides(c)) {
      const d = drawing(s, c);
      expect(outside(corners(d.art + d.tip), { x: 0, y: 0, w: 400, h: 250 }), `${name(c)}, ${s}`).toEqual([]);
      expect(d.art).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
  it('the diagonal ends on the top corner only when the guess is right', () => {
    for (const c of choices) for (const s of sides(c)) {
      const d = drawing(s, c), [, x, y] = /<circle cx="([^"]+)" cy="([^"]+)"/.exec(d.tip)!;
      expect(Math.hypot(Number(x) - d.top[0], Number(y) - d.top[1]) < 0.01, `${name(c)}, ${s}`).toBe(guess(s, c).right);
    }
  });
  it('reads both dragged ends back as the side they stand for, and stops at the ends', () => {
    for (const c of choices) {
      for (const s of sides(c)) {
        const d = drawing(s, c);
        expect([sideAt.right(d.right[0], c), sideAt.top(d.top[1], c)]).toEqual([s, s]);
        expect(uprightOf(s, c)).toBeGreaterThan(0);
      }
      expect([sideAt.right(X - 500, c), sideAt.right(X + 900, c)]).toEqual([1, last(c)]);
      expect([sideAt.top(Y - 900, c), sideAt.top(Y + 900, c)].sort((a, b) => a - b)).toEqual([1, last(c)]);
    }
  });
});

describe('the method', () => {
  const area = (points: string) => {
    const p = points.split(' ').map((q) => q.split(',').map(Number));
    return Math.abs(p.reduce((t, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; return t + x! * v! - u! * y!; }, 0)) / 2;
  };
  const areas = (art: string) => [...art.matchAll(/points="([^"]*)"/g)].reduce((t, [, p]) => t + area(p!), 0);

  it('stays inside its drawing, with real numbers', () => {
    for (const c of choices) for (let i = 0; i < steps(c); i++) {
      const m = method(c, i);
      expect(outside(corners(m.art), { x: 0, y: 0, w: 320, h: roomFor(c) }), `${name(c)}, ${i}`).toEqual([]);
      expect(m.art + m.caption).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
  it('the pieces fill the large square', () => {
    for (const c of choices) if (steps(c) > 1) for (const i of [1, 3, 4]) expect(areas(method(c, i).art)).toBeCloseTo(270 * 270, 5);
  });
  it('the square of the total and the small square cover the same as two tilted squares', () => {
    for (const c of choices) if (steps(c) > 1) {
      const { art } = method(c, 2), [, w] = /<rect [^>]*width="([^"]+)"/.exec(art)!;
      const big = 116 * 116, all = areas(art);
      expect(all - big).toBeCloseTo(big + Number(w) ** 2, 5);
    }
  });
  it('entry 157: 529, 289, 578, 49, 7, then 8 and 15', () => {
    const said = [0, 1, 2, 3, 4].map((i) => words(method(book, i).caption));
    expect(said[0]).toContain('23 × 23 = 529');
    expect(said[2]).toContain('2 × 289 = 578');
    expect(said[3]).toContain('578 − 529 = 49. Its side is the square root, 7');
    expect(said[4]).toContain('23 − 7 = 16, and half is 8. Add and halve: 23 + 7 = 30, and half is 15');
  });
  it('entry 158: takes the difference from the root', () => {
    const said = [0, 1, 2, 3, 4].map((i) => words(method(other, i).caption));
    expect(said[3]).toContain('338 − 49 = 289. Its side is the square root, 17');
    expect(said[4]).toContain('17 − 7 = 10, and half is 5. Add and halve: 17 + 7 = 24, and half is 12');
  });
  it('says what goes wrong when there is no triangle', () => {
    expect(words(method(choices[2]!, 0).caption)).toMatch(/2 × 289 = 578.*25 × 25 = 625/s);
    // 322 lies between the squares of 17 and 18, so its root is more than 16.
    expect(words(method(choices[3]!, 0).caption)).toContain('2 × 289 − 256 = 322, and its root is more than 16');
  });
});
