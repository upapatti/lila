import { type Clash, compare, join } from './diff.ts';
import { holds } from './sums.ts';

export interface Reading {
  /** Entry number, and the last one when a passage is printed under a range such as 249-251. */
  entry: number;
  through?: number;
  /** PDF pages of the 1817 scan, or of the 1893 edition when `source` says so. */
  pages: number[];
  source?: 'banerji1893';
  /** Headings in square brackets printed above the entry, one per line. */
  heading?: string;
  text: string;
  footnotes: { page: number; mark: string; text: string }[];
  /** Anything the reader could not make out. */
  unclear?: string[];
}
export interface Ruling {
  where: 'text' | 'heading' | `note ${string}`;
  a: string;
  b: string;
  /** What the page image shows. */
  take: string;
  why: string;
}
export interface Notes {
  entry: number;
  kind: 'rule' | 'example' | 'note';
  /** A plain modern version, written by us. */
  plain: string;
  /** Optional collapsed answer and working (for examples, so readers can try first). */
  answer?: string;
  /** Who is speaking, and how we know. */
  speaker: string;
  /** Printed sums, checked exactly. Leave empty only with a reason in `noSums`. */
  sums: string[];
  noSums?: string;
  /** Differences from the 1893 edition that matter, and misprints. */
  editions: { colebrooke: string; banerji: string; verdict: string }[];
  rulings: Ruling[];
  /** What the judge found about the readers' doubts. Needed whenever a reader listed one. */
  settled?: string;
  /** Still open after looking at the page again. */
  open?: string[];
}
export interface Entry extends Omit<Reading, 'unclear'>, Omit<Notes, 'rulings' | 'entry'> { smallDifferences: number }

/** A difference in accent, case, quote style or closing punctuation, where reading A was kept. */
export interface Small { entry: number; where: Ruling['where']; a: string; b: string }

const footnoteKey = (f: { page: number; mark: string }) => `${f.page} ${f.mark}`;

/** Joins two readings, using a ruling wherever they clash. Problems are returned, never guessed at. */
export function settle(where: Ruling['where'], a: string, b: string, rulings: Ruling[], used: Set<Ruling>) {
  const problems: string[] = [], out: string[] = [];
  const small: { a: string; b: string }[] = [];
  for (const part of compare(a, b)) {
    if (part.same) {
      part.a.forEach((w, i) => { if (w !== part.b[i]) small.push({ a: w, b: part.b[i]! }); });
      out.push(...part.a);
      continue;
    }
    const clash: Clash = part, x = join(clash.a), y = join(clash.b);
    const ruling = rulings.find((r) => !used.has(r) && r.where === where && r.a === x && r.b === y);
    if (!ruling) { problems.push(`${where}, after "${clash.before}": A has ${JSON.stringify(x)}, B has ${JSON.stringify(y)}`); continue; }
    used.add(ruling);
    if (ruling.take) out.push(...ruling.take.split(/(\n)|\s+/).filter(Boolean).map((w) => (w === '\n' ? '¶' : w)));
  }
  let text = join(out);
  // A ruling with a equal to b corrects something both readers got wrong.
  for (const r of rulings.filter((q) => !used.has(q) && q.where === where && q.a === q.b)) {
    if (text.split(r.a).length !== 2) { problems.push(`${where}: "${r.a}" must occur exactly once to be corrected`); continue; }
    used.add(r);
    text = text.replace(r.a, () => r.take);
  }
  return { text, small, problems };
}

export function build(a: Reading[], b: Reading[], notes: Notes[]) {
  const entries: Entry[] = [], problems: string[] = [], small: Small[] = [];
  const say = (entry: number, p: string) => problems.push(`entry ${entry}: ${p}`);
  const once = <T extends { entry: number }>(name: string, list: T[]) => {
    const map = new Map<number, T>();
    let last = 0;
    for (const x of list) {
      if (map.has(x.entry)) say(x.entry, `appears twice in ${name}`);
      if (x.entry <= last) say(x.entry, `out of order in ${name}`);
      last = x.entry;
      map.set(x.entry, x);
    }
    return map;
  };
  const A = once('reading A', a), B = once('reading B', b), N = once('the notes', notes);
  for (const e of new Set([...A.keys(), ...B.keys(), ...N.keys()])) {
    const x = A.get(e), y = B.get(e), n = N.get(e);
    if (!x || !y) { say(e, `missing from reading ${x ? 'B' : 'A'}`); continue; }
    if ((x.through ?? e) !== (y.through ?? e)) say(e, 'the readings cover different entry ranges');
    if (String(x.pages) !== String(y.pages)) say(e, `pages differ: A ${x.pages}, B ${y.pages}`);
    if (x.source !== y.source) say(e, 'the readings used different editions');
    const rulings = n?.rulings ?? [], used = new Set<Ruling>();
    const before = small.length;
    const joined = (where: Ruling['where'], p: string, q: string) => {
      const s = settle(where, p, q, rulings, used);
      s.problems.forEach((t) => say(e, t));
      small.push(...s.small.map((d) => ({ entry: e, where, ...d })));
      return s.text;
    };
    const heading = joined('heading', x.heading ?? '', y.heading ?? '');
    const text = joined('text', x.text, y.text);
    const theirs = new Map(y.footnotes.map((f) => [footnoteKey(f), f]));
    if (theirs.size !== y.footnotes.length || new Set(x.footnotes.map(footnoteKey)).size !== x.footnotes.length) say(e, 'two footnotes share a page and mark');
    const shared = (p: Reading, q: Reading) => p.footnotes.map(footnoteKey).filter((k) => q.footnotes.some((g) => footnoteKey(g) === k)).join(', ');
    if (shared(x, y) !== shared(y, x)) say(e, `footnotes are in a different order: A ${shared(x, y)}, B ${shared(y, x)}`);
    const footnotes = x.footnotes.map((f) => {
      const g = theirs.get(footnoteKey(f));
      theirs.delete(footnoteKey(f));
      if (!g) { say(e, `note ${footnoteKey(f)} is missing from reading B`); return f; }
      return { ...f, text: joined(`note ${footnoteKey(f)}`, f.text, g.text) };
    });
    for (const k of theirs.keys()) say(e, `note ${k} is missing from reading A`);
    if (!n) { say(e, 'has no notes yet'); continue; }
    rulings.filter((r) => !used.has(r)).forEach((r) => say(e, `ruling not used: ${r.where} ${JSON.stringify(r.a)} / ${JSON.stringify(r.b)}`));
    rulings.filter((r) => !r.why?.trim()).forEach((r) => say(e, `ruling without a reason: ${JSON.stringify(r.take)}`));
    if (!n.plain?.trim()) say(e, 'has no plain version');
    if (n.answer !== undefined && !n.answer.trim()) say(e, 'has an empty answer');
    if (!n.speaker?.trim()) say(e, 'does not say who is speaking');
    if (!['rule', 'example', 'note'].includes(n.kind)) say(e, `unknown kind ${n.kind}`);
    if (!n.sums.length && !n.noSums?.trim()) say(e, 'has no sums and no reason why not');
    for (const s of n.sums) {
      try { if (!holds(s)) say(e, `sum is wrong: ${s}`); } catch (err) { say(e, `sum: ${(err as Error).message}`); }
    }
    const doubts = [...(x.unclear ?? []), ...(y.unclear ?? [])];
    if (doubts.length && !n.settled?.trim() && !n.open?.length) say(e, `the readers had doubts, so look again and write "settled" or "open":\n    ${doubts.join('\n    ')}`);
    const { rulings: _, entry: __, ...rest } = n;
    entries.push({ entry: e, ...(x.through ? { through: x.through } : {}), pages: x.pages, ...(x.source ? { source: x.source } : {}), ...(heading ? { heading } : {}), text, footnotes, ...rest, smallDifferences: small.length - before });
  }
  return { entries: entries.sort((p, q) => p.entry - q.entry), problems, small };
}

/** Entry numbers from `first` to `last` that no passage covers, and any covered twice. */
export function coverage(entries: Pick<Entry, 'entry' | 'through'>[], first: number, last: number) {
  const count = new Map<number, number>();
  for (const e of entries) for (let i = e.entry; i <= (e.through ?? e.entry); i++) count.set(i, (count.get(i) ?? 0) + 1);
  const missing: number[] = [];
  for (let i = first; i <= last; i++) if (!count.has(i)) missing.push(i);
  return { missing, twice: [...count].filter(([, n]) => n > 1).map(([i]) => i), outside: [...count.keys()].filter((i) => i < first || i > last) };
}
