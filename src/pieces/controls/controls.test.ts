import { describe, expect, it } from 'vitest';
import { walk } from './controls.ts';

describe('a walk through steps', () => {
  it('counts from one and stops at both ends', () => {
    const w = walk(3);
    expect([w.at, w.first, w.last, w.words]).toEqual([0, true, false, 'Step 1 of 3']);
    w.move(-1);
    expect(w.at).toBe(0);
    for (let i = 0; i < 5; i++) w.move(1);
    expect([w.at, w.first, w.last, w.words]).toEqual([2, false, true, 'Step 3 of 3']);
  });
  it('is at both ends when there is one step', () => expect([walk(1).first, walk(1).last]).toEqual([true, true]));
  it('refuses a walk with no steps', () => { for (const n of [0, -1, 1.5]) expect(() => walk(n)).toThrow(RangeError); });
});
