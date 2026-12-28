/** Reads the checked text when the site is built. Nothing here reaches the reader's browser except the HTML. */
import type { Entry } from './build.ts';
import type { CheckedVerse } from './sanskrit.ts';
import { chapters } from '../data/chapters.ts';
import { topics } from '../data/topics.ts';

const files = import.meta.glob<Entry[]>(['../../text/*.json', '!../../text/*.notes.json'], { eager: true, import: 'default' });
const byChapter = new Map(Object.entries(files).map(([path, entries]) => [Number(/(\d+)\.json$/.exec(path)![1]), entries]));

const sanskritFiles = import.meta.glob<CheckedVerse[]>(['../../text/sanskrit/*.json', '!../../text/sanskrit/*.notes.json'], { eager: true, import: 'default' });
const verses = Object.values(sanskritFiles).flat();

const pageSources = import.meta.glob<string>('../pages/*.astro', { query: '?raw', import: 'default', eager: true });
const pageAnchors = new Map(
  Object.entries(pageSources).map(([path, src]) => [
    /([^/]+)\.astro$/.exec(path)![1]!,
    new Set([...src.matchAll(/\bid="entry-(\d+)"/g)].map((m) => Number(m[1]))),
  ]),
);

/** All `id="entry-N"` anchors defined on an interactive page. */
export const anchorsOf = (slug: string): readonly number[] => [...(pageAnchors.get(slug) ?? [])];

/** The first entry number in `numbers` that has an `#entry-N` anchor on `slug`, if any. */
export const entryAnchor = (slug: string, numbers: readonly number[]): number | undefined => {
  const anchors = pageAnchors.get(slug);
  return anchors ? numbers.find((n) => anchors.has(n)) : undefined;
};
/** The Sanskrit printed for a passage, in order. Empty while it is not transcribed. */
export const sanskritOf = (e: Pick<Entry, 'entry' | 'through'>): CheckedVerse[] => verses.filter((v) => v.entry >= e.entry && v.entry <= last(e)).sort((a, b) => a.entry - b.entry);

/** Why a passage shows no Sanskrit: its verse is printed with an earlier entry, or its page is missing from our scan (O2). */
export function noSanskrit(e: Pick<Entry, 'entry' | 'through'>): { why: 'with'; entry: number } | { why: 'lost' } | undefined {
  if (sanskritOf(e).length > 0) return undefined;
  const shared = verses.find((v) => v.entry < e.entry && last(v) >= e.entry);
  if (shared) return { why: 'with', entry: shared.entry };
  return e.entry >= 267 && last(e) <= 271 ? { why: 'lost' } : undefined;
}

export { topics };
export const entriesOf = (chapter: number): Entry[] => byChapter.get(chapter) ?? [];
/** The passage that holds an entry. An entry that is not in the text stops the build. */
export const passageOf = (entry: number): Entry => {
  const e = [...byChapter.values()].flat().find((x) => entry >= x.entry && entry <= last(x));
  if (!e) throw new RangeError(`entry ${entry} is not in text/`);
  return e;
};
export const last = (e: Pick<Entry, 'entry' | 'through'>): number => e.through ?? e.entry;

export interface Group { topic: string; entries: Entry[] }
/** The passages of a chapter, grouped by neighbouring entries on one topic. */
export function groups(chapter: number): Group[] {
  const out: Group[] = [];
  for (const e of entriesOf(chapter)) {
    const topic = topics.get(e.entry) ?? '';
    if (out.at(-1)?.topic === topic) out.at(-1)!.entries.push(e); else out.push({ topic, entries: [e] });
  }
  return out;
}

/** How many of a chapter's entries are in the text. */
export const done = (chapter: number): number => entriesOf(chapter).reduce((t, e) => t + last(e) - e.entry + 1, 0);
export const total = chapters.reduce((t, c) => t + done(c.n), 0);
