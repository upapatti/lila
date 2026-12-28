import { describe, expect, it } from 'vitest';
import { type Notes, type Reading, build, coverage } from './build.ts';
import { close, compare, plainWords, tidy } from './diff.ts';
import { holds } from './sums.ts';

const reading = (text: string, more: Partial<Reading> = {}): Reading => ({ entry: 1, pages: [97], text, footnotes: [], ...more });
const notes = (more: Partial<Notes> = {}): Notes => ({ entry: 1, kind: 'rule', plain: 'x', speaker: 'verse', sums: ['1 + 1 = 2'], editions: [], rulings: [], ...more });

describe('comparing two readings', () => {
  it('lets small differences pass, but never a digit', () => {
    expect(close('Cadamba;', 'cadamba')).toBe(true);
    expect(close('Líl', 'Lil')).toBe(true);
    expect(close('131', '171')).toBe(false);
    expect(close('1/5;', '1/5')).toBe(true);
    expect(close('4.5', '45')).toBe(false);
    expect(close('side', 'size')).toBe(false);
  });
  it('evens out quotes and the spacing of sums', () => {
    expect(tidy('‘why’ 1+ (3×2) =7')).toBe("'why' 1 + (3 × 2) = 7");
    expect(compare('—6+(5×2)=4.', '—6 + (5 × 2) = 4.').every((p) => p.same)).toBe(true);
  });
  it('treats a figure as one word', () => {
    const a = 'See [Figure: square, 3 on the side] here', b = 'See [Figure: a square; side 3] here';
    expect(compare(a, b).filter((p) => !p.same)).toEqual([{ same: false, a: ['[Figure: square, 3 on the side]'], b: ['[Figure: a square; side 3]'], before: 'See' }]);
    expect(compare(a, a).every((p) => p.same)).toBe(true);
  });
  it('evens out the space after a section sign', () => {
    expect(tidy('See §4—8 and § 13')).toBe('See § 4—8 and § 13');
  });
  it('separates a number from a word after a long dash', () => {
    expect(plainWords("the c'hárí, 13824.'—Gang.")).toEqual(['the', 'chari', '13824', 'gang']);
  });
  it('finds a changed, a missing and an added word', () => {
    const clashes = (a: string, b: string) => compare(a, b).filter((p) => !p.same).map((p) => [p.a.join(' '), p.b.join(' ')]);
    expect(clashes('gives 131 and so on', 'gives 171 and so on')).toEqual([['131', '171']]);
    expect(clashes('the true one', 'the one')).toEqual([['true', '']]);
    expect(clashes('a\nb', 'a b')).toEqual([['¶', '']]);
  });
});

describe('building the checked text', () => {
  it('needs a ruling for every clash, and uses it', () => {
    const a = [reading('it is 131 in all')], b = [reading('it is 171 in all')];
    expect(build(a, b, [notes()]).problems).toHaveLength(1);
    const ruled = build(a, b, [notes({ rulings: [{ where: 'text', a: '131', b: '171', take: '171', why: 'clear in the image' }] })]);
    expect(ruled.problems).toEqual([]);
    expect(ruled.entries[0]!.text).toBe('it is 171 in all');
  });
  it('reports rulings that match nothing, and missing footnotes', () => {
    const f = { page: 97, mark: '1', text: 'Gan.' };
    expect(build([reading('x', { footnotes: [f] })], [reading('x')], [notes()]).problems[0]).toMatch('missing from reading B');
    expect(build([reading('x')], [reading('x')], [notes({ rulings: [{ where: 'text', a: 'p', b: 'q', take: 'p', why: 'y' }] })]).problems[0]).toMatch('not used');
  });
  it('lists small differences instead of only counting them', () => {
    const r = build([reading("one d'hátaca")], [reading("one d'hat\u0301aca")], [notes()]);
    expect(r.problems).toEqual([]);
    expect(r.small).toEqual([{ entry: 1, where: 'text', a: "d'hátaca", b: "d'hat\u0301aca" }]);
    expect(r.entries[0]!.smallDifferences).toBe(1);
  });
  it('compares headings, and leaves the field out when there is none', () => {
    const h = { heading: '[Weights.]' };
    expect(build([reading('x', h)], [reading('x', h)], [notes()]).entries[0]!.heading).toBe('[Weights.]');
    expect(build([reading('x', h)], [reading('x')], [notes()]).problems[0]).toMatch('heading');
    expect(build([reading('x')], [reading('x')], [notes()]).entries[0]).not.toHaveProperty('heading');
  });
  it('reports footnotes listed in a different order', () => {
    const f = { page: 97, mark: '1', text: 'p' }, g = { page: 97, mark: '*', text: 'q' };
    expect(build([reading('x', { footnotes: [f, g] })], [reading('x', { footnotes: [g, f] })], [notes()]).problems).toEqual(['entry 1: footnotes are in a different order: A 97 1, 97 *, B 97 *, 97 1']);
  });
  it('corrects a word both readers got wrong', () => {
    const r = build([reading('so 12 bees')], [reading('so 12 bees')], [notes({ rulings: [{ where: 'text', a: '12', b: '12', take: '15', why: 'blot' }] })]);
    expect([r.problems, r.entries[0]!.text]).toEqual([[], 'so 15 bees']);
  });
  it('rejects wrong sums, and an entry with none and no reason', () => {
    expect(build([reading('x')], [reading('x')], [notes({ sums: ['2 * 2 = 5'] })]).problems[0]).toMatch('sum is wrong');
    expect(build([reading('x')], [reading('x')], [notes({ sums: [] })]).problems[0]).toMatch('no sums');
  });
  it('needs an answer to a reader’s doubt', () => {
    const a = [reading('x', { unclear: ['blot'] })], b = [reading('x')];
    expect(build(a, b, [notes()]).problems[0]).toMatch('blot');
    expect(build(a, b, [notes({ settled: 'It is an x.' })]).problems).toEqual([]);
  });
  it('finds gaps and overlaps in the numbering', () => {
    expect(coverage([{ entry: 1 }, { entry: 2, through: 4 }, { entry: 4 }], 1, 6)).toEqual({ missing: [5, 6], twice: [4], outside: [] });
  });
  it('keeps an optional answer, omits it when absent, and rejects a blank one', () => {
    const withAnswer = build([reading('x')], [reading('x')], [notes({ kind: 'example', answer: 'The answer is 15.' })]);
    expect(withAnswer.problems).toEqual([]);
    expect(withAnswer.entries[0]!.answer).toBe('The answer is 15.');
    const withoutAnswer = build([reading('x')], [reading('x')], [notes()]);
    expect(withoutAnswer.entries[0]).not.toHaveProperty('answer');
    expect(build([reading('x')], [reading('x')], [notes({ answer: '   ' })]).problems[0]).toMatch('empty answer');
  });
});

describe('sums', () => {
  it('are exact', () => {
    expect(holds('3^2 + 4^2 = 25 = 5^2')).toBe(true);
    expect(holds('3677/800 = 4 + 477/800')).toBe(true);
    expect(holds('3676^2 < 13520000 < 3677^2')).toBe(true);
    expect(holds('sqrt(225/16) = 15/4')).toBe(true);
    expect(holds('-(2 - 5) = 3')).toBe(true);
    expect(holds('100 * 131 - 90 = 63 * 206')).toBe(false);
  });
  it('refuse what they cannot read', () => {
    for (const s of ['1 + 1', '1.5 = 3/2', '2 = x', 'sqrt(2) = 1', '1 / 0 = 1']) expect(() => holds(s)).toThrow();
  });
});
