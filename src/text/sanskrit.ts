/** The Sanskrit text: joins two separate readings of the page and checks each verse against its metre. */
export interface Verse {
  /** Verse number, and the last one when verses share a number such as 10-11. */
  entry: number;
  through?: number;
  heading?: string;
  text: string;
  /** Unnumbered lines printed after the verse. */
  after?: string;
  /** PDF page of the 1893 scan where the verse starts. */
  page: number;
  doubts?: string[];
}
export interface VerseNotes {
  entry: number;
  rulings?: { a: string; b: string; take: string; why: string }[];
  /** Needed when a reader listed a doubt. */
  settled?: string;
  /** Needed when the words are prose, or the printed verse breaks its metre. */
  noMetre?: string;
  open?: string[];
}
export interface CheckedVerse extends Omit<Verse, 'doubts'> { metre?: string; open?: string[] }

const VIRAMA = '्';
const isConsonant = (c: string) => /[\u0915-\u0939]/.test(c);
const long = /[आईऊॠएऐओऔािीूॄेैोौ]/, longSign = /[ाीूॄेैोौ]/, sign = /[ा-ॄेैोौॢॣ]/, vowel = /[अ-ऌएऐओऔॠॡ]/;

/** Drops what does not affect the weight: numerals, brackets around them, stops, spaces, avagraha and the dot under ड़ and ढ़. */
const bare = (s: string) => s.normalize('NFC').replace(/[[(][०-९\s-]*[\])]/g, '').replace(/[०-९\s।॥ऽ़[\]()\-–‌‍]/g, '');

/** Syllables as L (light) and G (heavy). The last syllable of a line may count as either, so it is checked elsewhere. */
export function weights(line: string): string {
  const s = [...bare(line)], out: { heavy: boolean }[] = [];
  let cluster = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c === 'ं' || c === 'ः') { if (out.length) out.at(-1)!.heavy = true; continue; }
    if (c === 'ँ') continue;
    let isLong: boolean;
    if (isConsonant(c)) {
      cluster++;
      if (s[i + 1] === VIRAMA) { i++; if (i === s.length - 1 && out.length) out.at(-1)!.heavy = true; continue; }
      const next = s[i + 1];
      if (next && sign.test(next)) { isLong = longSign.test(next); i++; } else isLong = false;
    } else if (vowel.test(c)) isLong = long.test(c);
    else throw new Error(`cannot weigh "${c}" (U+${c.codePointAt(0)!.toString(16)})`);
    if (cluster > 1 && out.length) out.at(-1)!.heavy = true;
    cluster = 0;
    out.push({ heavy: isLong });
  }
  return out.map((x) => (x.heavy ? 'G' : 'L')).join('');
}

/** Half stanzas of metres with four equal lines, or, for viyoginī, a short and a long one in turn. A dot may be either weight; the last syllable of a line always may. */
const lines: Record<string, [string, string?]> = {
  'upajāti': ['.GLGGLLGLG.'], 'vaṃśastha or indravaṃśā': ['.GLGGLLGLGL.'], 'rathoddhatā': ['GLGLLLGLGL.'], 'śālinī': ['GGGGGLGGLG.'], 'svāgatā': ['GLGLLLGLLG.'],
  'drutavilambita': ['LLLGLLGLLGL.'], 'vasantatilakā': ['GGLGLLLGLLGLG.'], 'mālinī': ['LLLLLLGGGLGGLG.'], 'śikhariṇī': ['LGGGGGLLLLLGGLLL.'], 'mandākrāntā': ['GGGGLLLLLGGLGGLG.'],
  'pṛthvī': ['LGLLLGLGLLLGLGGL.'], 'śārdūlavikrīḍita': ['GGGLLGLGLLLGGGLGGL.'], 'sragdharā': ['GGGGLGGLLLLLLGGLGGLG.'],
  'sragviṇī': ['GLGGLGGLGGL.'], 'bhujaṅgaprayāta': ['LGGLGGLGGLG.'], 'dodhaka': ['GLLGLLGLLG.'], 'viyoginī': ['LLGLLGLGL.', 'LLGGLLGLGL.'],
};
const half: [string, string, number][] = Object.entries(lines).map(([name, [odd, even = odd]]) => [name, odd + even, odd.length]);
const fits = (w: string, pattern: string) => [...w].every((x, i) => { const p = pattern[i % pattern.length]; return p === '.' || p === x; });
const beats = (w: string) => [...w].reduce((t, x) => t + (x === 'G' ? 2 : 1), 0);
/** Whether a half verse of the āryā family splits into feet of four beats. */
const feet = (w: string, sixthIsShort: boolean) => {
  let at = 0;
  for (let foot = 1; foot <= 7; foot++) {
    let n = 0; const want = foot === 6 && sixthIsShort ? 1 : 4, start = at;
    while (n < want && at < w.length) n += w[at++] === 'G' ? 2 : 1;
    if (n !== want || (foot % 2 === 1 && w.slice(start, at) === 'LGL')) return false;
  }
  return at === w.length - 1;
};

const anustubh = (w: string) => w.length % 16 === 0 && [...Array(w.length / 8).keys()].every((i) => w[i * 8 + 4] === 'L' || i % 2 === 0) && [...Array(w.length / 16).keys()].every((i) => w.slice(i * 16 + 12, i * 16 + 15) === 'LGL');

/** The metre of one stanza, given as the weights of its printed parts. */
function stanza(w: string[]): string | undefined {
  const all = w.join('');
  for (const [name, pattern] of half) if (all.length === pattern.length * 2 && fits(all, pattern)) return name;
  if (w.length === 2) {
    const [a, b] = w.map((h) => (feet(h, false) ? 30 : feet(h, true) ? 27 : 0));
    if (a && b) return a === 30 ? (b === 30 ? 'gīti' : 'āryā') : b === 30 ? 'udgīti' : 'upagīti';
  }
  return all.length === 32 && anustubh(all) ? 'anuṣṭubh' : undefined;
}
/** The metre of a lone half stanza. */
function halfStanza(w: string): string | undefined {
  for (const [name, pattern] of half) if (w.length === pattern.length && fits(w, pattern)) return name;
  return feet(w, false) || feet(w, true) ? 'āryā' : w.length === 16 && anustubh(w) ? 'anuṣṭubh' : undefined;
}
/** Splits the parts into whole stanzas and at most one half stanza. */
function split(w: string[], halves = 1): string[] | undefined {
  if (!w.length) return [];
  for (let n = Math.min(4, w.length); n > 0; n--) {
    const name = stanza(w.slice(0, n)), rest = name && split(w.slice(n), halves);
    if (rest) return [name, ...rest];
  }
  const name = halves ? halfStanza(w[0]!) : undefined, rest = name && split(w.slice(1), halves - 1);
  return rest ? [name, ...rest] : undefined;
}

/** The metre of a verse, or of each stanza when several share a number, or how far a single verse is from the nearest metre. */
export function metre(verse: string): { name?: string; problem?: string } {
  const w = verse.split(/[।॥]/).filter((h) => bare(h)).map(weights), all = w.join(''), names = split(w);
  if (names?.length) return { name: [...new Set(names)].join(', ') };
  const at = (i: number, n: number, odd: number) => { const k = i % n, second = k >= odd; return `line ${Math.floor(i / n) * 2 + (second ? 2 : 1)} syllable ${(second ? k - odd : k) + 1}`; };
  let nearest: { name: string; faults: string[] } | undefined;
  for (const [name, pattern, odd] of half) {
    if (all.length !== pattern.length * 2) continue;
    const faults: string[] = [];
    [...all].forEach((x, i) => { const p = pattern[i % pattern.length]!; if (p !== '.' && p !== x) faults.push(at(i, pattern.length, odd)); });
    if (!nearest || faults.length < nearest.faults.length) nearest = { name, faults };
  }
  return { problem: nearest ? `nearest ${nearest.name}, wrong at ${nearest.faults.join(', ')}` : `no metre fits: ${w.map((x) => `${x.length} syllables, ${beats(x)} beats, ${halfStanza(x) ?? 'no metre'}`).join('; ')}` };
}

/** A reader writes * for a letter lost in the print. It never counts as agreement, so it always needs a ruling. */
const same = (p?: string, q?: string) => p === q && !p?.includes('*');
const words = (s: string) => s.normalize('NFC').split(/\s+/).filter(Boolean);
/** Parts where two readings agree, and parts where they do not, by whole words. */
export function clashes(a: string, b: string): { same: boolean; a: string; b: string }[] {
  const x = words(a), y = words(b), n = x.length, m = y.length;
  const t = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i]![j] = same(x[i], y[j]) ? t[i + 1]![j + 1]! + 1 : Math.max(t[i + 1]![j]!, t[i]![j + 1]!);
  const out: { same: boolean; a: string[]; b: string[] }[] = [];
  const put = (same: boolean, p?: string, q?: string) => {
    if (out.at(-1)?.same !== same) out.push({ same, a: [], b: [] });
    if (p !== undefined) out.at(-1)!.a.push(p);
    if (q !== undefined) out.at(-1)!.b.push(q);
  };
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && same(x[i], y[j])) put(true, x[i++], y[j++]);
    else if (j >= m || (i < n && t[i + 1]![j]! >= t[i]![j + 1]!)) put(false, x[i++]);
    else put(false, undefined, y[j++]);
  }
  return out.map((p) => ({ same: p.same, a: p.a.join(' '), b: p.b.join(' ') }));
}

export function buildVerses(a: Verse[], b: Verse[], notes: VerseNotes[]): { verses: CheckedVerse[]; problems: string[] } {
  const problems: string[] = [], verses: CheckedVerse[] = [];
  const allowed = /^[\u0900-\u0963०-९\s।॥[\]().,\-–—]*$/;
  if (a.map((v) => v.entry).join() !== b.map((v) => v.entry).join()) problems.push('the readings cover different verses');
  for (const v of a) {
    const other = b.find((x) => x.entry === v.entry), n = notes.find((x) => x.entry === v.entry) ?? { entry: v.entry }, used = new Set<unknown>();
    if (!other) continue;
    if (other.through !== v.through || other.page !== v.page) problems.push(`${v.entry}: the readings give different numbers or pages`);
    const join = (field: 'heading' | 'text' | 'after') => clashes(v[field] ?? '', other[field] ?? '').map((part) => {
      if (part.same) return part.a;
      const r = n.rulings?.find((x) => x.a === part.a && x.b === part.b);
      if (!r) { problems.push(`${v.entry} ${field}: A "${part.a}", B "${part.b}"`); return part.a; }
      used.add(r);
      return r.take;
    }).filter(Boolean).join(' ');
    const text = join('text'), heading = join('heading'), after = join('after');
    n.rulings?.forEach((r) => { if (!used.has(r)) problems.push(`${v.entry}: ruling not used, "${r.a}" / "${r.b}"`); });
    for (const s of [text, heading, after]) if (!allowed.test(s)) problems.push(`${v.entry}: a character that is not Devanagari in "${s}"`);
    if ((v.doubts?.length || other.doubts?.length) && !n.settled) problems.push(`${v.entry}: a reader had a doubt that is not settled`);
    const m = n.noMetre ? {} : metre(text);
    if (m.problem) problems.push(`${v.entry}: ${m.problem}`);
    verses.push({ entry: v.entry, ...(v.through ? { through: v.through } : {}), page: v.page, ...(heading ? { heading } : {}), text, ...(after ? { after } : {}), ...(m.name ? { metre: m.name } : {}), ...(n.open ? { open: n.open } : {}) });
  }
  for (const n of notes) if (!a.some((v) => v.entry === n.entry)) problems.push(`${n.entry}: notes without a reading`);
  return { verses, problems };
}
