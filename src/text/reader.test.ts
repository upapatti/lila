import { describe, expect, it } from 'vitest';
import { chapterOf, chapters } from '../data/chapters.ts';
import { pageFor, pages } from '../data/pages.ts';
import { topicRanges } from '../data/topics.ts';
import { anchorsOf, done, entriesOf, entryAnchor, groups, last, noSanskrit, passageOf, sanskritOf, topics, total } from './corpus.ts';
import { line, numbers, opening, paragraphs, verseLines } from './format.ts';

const plain = (h: string) => h.replace(/<span class="sr">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '');

describe('setting the text', () => {
  it('stacks fractions and leaves the whole number alone', () => {
    expect(numbers('8 2/5')).toMatch(/^8 <span class="frac"/);
    expect(numbers('-1/8')).toMatch(/^−<span/);
    expect(numbers('20 - 8')).toBe('20 − 8');
    expect(numbers('248-252')).toBe('248-252');
    expect(numbers('1816/17/18')).toBe('1816/17/18');
    expect(numbers('a & b < c')).toBe('a &amp; b &lt; c');
  });
  it('sets columns, blanks included, but not Colebrooke’s own brackets', () => {
    expect(plain(line('[1 / 7 / 5 / 0]'))).toBe('1750');
    expect(line('[16 / ]').match(/&nbsp;/g)).toHaveLength(1);
    expect(line('[ / 6]').match(/&nbsp;/g)).toHaveLength(1);
    expect(line('the gold [in the known parcels], subtract')).toBe('the gold [in the known parcels], subtract');
    expect(line('[2 / 1/4]')).toContain('class="frac"');
  });
  it('breaks a verse at its stops, but not before its number', () => {
    expect(verseLines('क । ख ॥')).toBe('क ।<br />ख ॥');
    expect(verseLines('[क ॥ १ ॥] ख ।')).toBe('[क ॥ १ ॥]<br />ख ।');
  });
  it('takes the opening paragraphs whole, and refuses a number that is not there', () => {
    expect(opening('one\ntwo\nthree', 2)).toBe('one\ntwo');
    for (const n of [0, 3, 1.5]) expect(() => opening('one\ntwo', n)).toThrow(RangeError);
  });
  it('marks a drawing and keeps paragraphs', () => {
    expect(line('[Figure: circle; 60 outside it]')).toContain('circle; 60 outside it');
    expect(paragraphs('one\ntwo')).toBe('<p>one</p><p>two</p>');
  });
});

describe('the book', () => {
  it('has 13 chapters that cover 277 entries without gaps', () => {
    expect(chapters.map((c) => c.first)).toEqual([1, ...chapters.slice(0, -1).map((c) => c.last + 1)]);
    expect(chapters.at(-1)!.last).toBe(277);
    expect(topics.size).toBe(277);
    expect(chapterOf(54).n).toBe(3);
  });
  it('keeps every passage in its own chapter, in order, and in one group', () => {
    for (const c of chapters) {
      const e = entriesOf(c.n);
      expect(e.every((x, i) => x.entry >= c.first && last(x) <= c.last && (i === 0 || x.entry > last(e[i - 1]!)))).toBe(true);
      expect(groups(c.n).flatMap((g) => g.entries)).toEqual(e);
      expect(groups(c.n).every((g) => g.topic)).toBe(true);
    }
    expect(total).toBe(chapters.reduce((t, c) => t + done(c.n), 0));
  });
  it('loses no word or number when it is set', () => {
    const bare = (s: string) => s.replace(/&(amp|lt|gt|nbsp);/g, '').replace(/−/g, '-').replace(/[^\p{L}\p{N}]/gu, '');
    for (const c of chapters) for (const e of entriesOf(c.n)) for (const t of [e.text, e.plain, ...(e.answer ? [e.answer] : []), ...e.footnotes.map((f) => f.text)]) {
      expect(bare(plain(paragraphs(t)).replaceAll('Drawing in the book:', 'Figure:'))).toBe(bare(t));
    }
  });
  it('shows the Sanskrit of every passage, or says why not', () => {
    const missing = chapters.flatMap((c) => entriesOf(c.n)).filter((e) => sanskritOf(e).length === 0);
    expect(missing.map((e) => [e.entry, noSanskrit(e)])).toEqual([[164, { why: 'with', entry: 163 }], ...[267, 268, 269, 270, 271].map((n) => [n, { why: 'lost' }])]);
    expect(noSanskrit(passageOf(163))).toBeUndefined();
    const verses = chapters.flatMap((c) => entriesOf(c.n)).flatMap((e) => sanskritOf(e));
    expect(verses.filter((v) => !v.metre).every((v) => (v.open?.length ?? 0) > 0)).toBe(true);
    for (const n of [55, 113, 179, 224, 230]) expect(sanskritOf(passageOf(n)).some((v) => Boolean(v.heading))).toBe(true);
  });
  it('finds the passage that holds an entry', () => {
    for (let n = 1; n <= 277; n++) expect(passageOf(n).entry <= n && last(passageOf(n)) >= n).toBe(true);
    expect(passageOf(63).entry).toBe(62);
    expect(() => passageOf(278)).toThrow(RangeError);
  });
  it('links each entry to at most one page', () => {
    const all = pages.flatMap((p) => p.entries);
    expect(new Set(all).size).toBe(all.length);
    expect(pageFor(54)!.slug).toBe('bees');
    expect(pageFor(264)).toBeUndefined();
  });
  it('deep-links only to #entry-N anchors that exist on the target page and belong to it', () => {
    expect(entryAnchor('bees', [54])).toBe(54);
    expect(entryAnchor('bees', [52])).toBe(52);
    expect(entryAnchor('bees', [50])).toBeUndefined();
    expect(entryAnchor('square-pairs', [59, 60])).toBe(59);
    expect(entryAnchor('cut-the-field', [177])).toBe(177);
    expect(entryAnchor('no-such-page', [1])).toBeUndefined();
    for (const p of pages) {
      for (const n of anchorsOf(p.slug)) expect(p.entries, `${p.slug}#entry-${n}`).toContain(n);
    }
  });
  it('covers entries 1–277 in topicRanges without gaps or overlaps', () => {
    expect(topicRanges.map(([first]) => first)).toEqual([1, ...topicRanges.slice(0, -1).map(([, end]) => end + 1)]);
    expect(topicRanges.at(-1)![1]).toBe(277);
  });
});
