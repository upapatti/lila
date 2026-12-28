// Lightweight Layer 1/2 readability & v0.2 contract check (<1s, 1 thread).
//   node scripts/readability-check.mjs           check migrated v0.2 pages strictly + site-wide D6 guard
//   node scripts/readability-check.mjs --all     also report advisory flags across unmigrated pages
//   node scripts/readability-check.mjs --lower   after improving the prose, lower the baseline (it never rises)
//   node scripts/readability-check.mjs --lock    after a reviewed change to the readings or the Sanskrit, renew their hashes
// What the prose still owes stands in readability-baseline.json: retired words and long sentences, counted by place.
// A count above its baseline fails, and so does one below it until the baseline is lowered.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
const pagesDir = join(root, 'src/pages');
const piecesDir = join(root, 'src/pieces');

/** Pages migrated to the v0.2 Layer 1/2 contract (add slugs as Phase 2b/2c batches land). */
const MIGRATED = new Set([
  'bees',
  'broken-bamboo',
  'working-backwards',
  'triangle',
  'pulveriser',
  'rule-of-three',
  'chord-and-arrow',
  'grain',
  'whole-triangles',
  'quick-chords',
  'far-lamp',
  'geese-and-arrows',
  'gold',
  'cistern',
  'gems',
  'arrangements',
  'eight-doors',
  'digit-sum',
  'digging',
  'sum-and-difference',
  'stacked-sums',
  'squares-and-cubes',
  'growing-gifts',
  'doubling',
  'long-and-short',
  'by-parts',
  'zero',
  'peacock-and-snake',
  'lotus',
  'ape-and-tree',
  'sum-of-legs',
  'crossing-strings',
  'triangle-height',
  'four-rods',
  'cut-the-field',
  'circle-and-ball',
  'lamp',
  'polygons',
  'needle',
  'endless-answers',
  'square-pairs',
  'two-diagonals',
  'two-shadows',
]);

const PIECE_FILES = {
  bees: ['Swarm.astro', 'swarm.ts'],
  'broken-bamboo': ['BrokenBamboo.astro', 'broken-bamboo.ts'],
  'working-backwards': ['WorkingBackwards.astro', 'working-backwards.ts'],
  triangle: ['Triangle.astro', 'triangle.ts'],
  pulveriser: ['Pulveriser.astro', 'pulveriser.ts'],
  'rule-of-three': ['RuleOfThree.astro', 'rule-of-three.ts'],
  'chord-and-arrow': ['ChordAndArrow.astro', 'chord-and-arrow.ts'],
  grain: ['Grain.astro', 'grain.ts'],
  'whole-triangles': ['WholeTriangles.astro', 'whole-triangles.ts'],
  'quick-chords': ['QuickChords.astro', 'quick-chords.ts'],
  'far-lamp': ['FarLamp.astro', 'far-lamp.ts'],
  'geese-and-arrows': ['GeeseAndArrows.astro', 'geese-and-arrows.ts'],
  gold: ['Gold.astro', 'gold.ts'],
  cistern: ['Cistern.astro', 'cistern.ts'],
  gems: ['Gems.astro', 'gems.ts'],
  arrangements: ['Arrangements.astro', 'arrangements.ts'],
  'eight-doors': ['EightDoors.astro', 'eight-doors.ts'],
  'digit-sum': ['DigitSum.astro', 'digit-sum.ts'],
  digging: ['Digging.astro', 'digging.ts'],
  'sum-and-difference': ['SumAndDifference.astro', 'sum-and-difference.ts'],
  'stacked-sums': ['StackedSums.astro', 'stacked-sums.ts'],
  'squares-and-cubes': ['SquaresAndCubes.astro', 'squares-and-cubes.ts'],
  'growing-gifts': ['GrowingGifts.astro', 'growing-gifts.ts'],
  doubling: ['Doubling.astro', 'doubling.ts'],
  'long-and-short': ['LongAndShort.astro', 'long-and-short.ts'],
  'by-parts': ['ByParts.astro', 'by-parts.ts'],
  zero: ['Zero.astro', 'zero.ts'],
  'peacock-and-snake': ['PeacockAndSnake.astro', 'peacock-and-snake.ts'],
  lotus: ['Lotus.astro', 'lotus.ts'],
  'ape-and-tree': ['ApeAndTree.astro', 'ape-and-tree.ts'],
  'sum-of-legs': ['SumOfLegs.astro', 'sum-of-legs.ts'],
  'crossing-strings': ['CrossingStrings.astro', 'crossing-strings.ts'],
  'triangle-height': ['TriangleHeight.astro', 'triangle-height.ts'],
  'four-rods': ['FourRods.astro', 'four-rods.ts'],
  'cut-the-field': ['CutTheField.astro', 'cut-the-field.ts'],
  'circle-and-ball': ['CircleAndBall.astro', 'circle-and-ball.ts'],
  lamp: ['Lamp.astro', 'lamp.ts'],
  polygons: ['Polygons.astro', 'polygons.ts'],
  needle: ['Needle.astro', 'needle.ts'],
  'endless-answers': ['EndlessAnswers.astro', 'endless-answers.ts'],
  'square-pairs': ['SquarePairs.astro', 'square-pairs.ts'],
  'two-diagonals': ['TwoDiagonals.astro', 'two-diagonals.ts'],
  'two-shadows': ['TwoShadows.astro', 'TwoShadowsStick.astro', 'two-shadows.ts'],
};

/** Every retired term of the style guide. `text/` and <Source> may keep the words of 1817. */
const RETIRED_VOCAB = [
  [/\boblongs?\b/gi, 'oblong', 'rectangle'],
  [/\blast but one\b/gi, 'last but one', 'second-to-last'],
  [/\b(?:common measure|whatever divides them (?:all|both))\b/gi, 'common measure', 'greatest common factor'],
  [/\bless (?:its|the|one|a (?:third|half|quarter|fifth|sixth|seventh|eighth|ninth|tenth))\b/gi, 'less a part', 'subtract … from …'],
  [/["“]neat["”] content\b|\b(?:solid|neat|superficial) content\b|\bcontents? of (?:the|a) (?:pit|solid|stack|heap|excavation|ball|sphere)\b/gi, 'content', 'volume'],
  [/\bsuppos(?:e|es|ed|ing)\b/gi, 'suppose', 'pick a starting guess, or try'],
  [/\b(?:halv\w+|moiet(?:y|ies))\b/gi, 'halve', 'divide by 2, or take half of …'],
  [/\b(?:leav(?:e|es|ing) nothing over|com(?:e|es|ing) out exactly)\b/gi, 'leaves nothing over', 'divides evenly (remainder 0)'],
  [/\b(?:cut(?:s|ting)? (?:them |both |it )?down(?! along)|abra(?:d(?:e|es|ed|ing)|sion))\b/gi, 'cut down', 'subtract the same number of times'],
  [/\bin the hundred\b/gi, 'in the hundred', 'for every 100 (…%)'],
  [/\bgnomons?\b(?! ?\))/gi, 'gnomon', 'upright shadow stick (gnomon)'],
  [/\b(?:slanting|slanted) (?:side|line)s?\b/gi, 'slanting line', 'hypotenuse'],
  [/\b(?:the argument|the fruit|of touch|touch of)\b/gi, 'argument, fruit, touch', 'principal, interest, purity'],
  [/\b(?:Cadamba|Cutaja|C[aá]s[ií]|nishcas?|Brahmegupta)\b/g, '1817 spelling', 'Kadamba, Kutaja, Kāśī, nishka, Brahmagupta'],
  [/\b(?:is|are|was|were) left\b(?! (?:over|side|of the)\b)/gi, 'is left', 'remains, or is left over'],
];

/** A rule may stand open on a page with a locked answer when it gives nothing of that answer away. */
const OPEN_RULES = {
  'rule-of-three': 'Bhāskara’s rule (entry 70)', // the saffron, which is not locked
  'circle-and-ball': 'Bhāskara’s rule: Around the circle (entry 201)', // the wheel, which is not locked
  'long-and-short': 'Bhāskara’s rule (entries 130–131)', // a whole stanza, for which nothing is guessed
};

/** The most words before the first control: before the goal line, and with it. */
const FIRST_ACTION = { core: [40, 55], deeper: [50, 65] };
const LONG = 25;

const D6_LEAK = /\b(?:slaves?|enslaved)\b/i;

const NEGATIVE_PROV = /^\s*(?:Why it works\.?\s*)?(?:The book gives no reason|The book and the notes|Neither edition gives|No note gives)/i;

const stripFrontmatter = (s) => s.replace(/^---[\s\S]*?---\s*/, '');
const stripBlock = (s, tag) => s.replace(new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}>`, 'gi'), '');
const toPlain = (html) => html
  .replace(/\{[^{}]*\}/g, ' 0 ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim();

const countWords = (s) => (s ? s.split(/\s+/).filter((w) => /[a-z\d]/i.test(w)).length : 0);

const splitSentences = (s) => s
  .replace(/\b(?:c|e\.g|i\.e|vs|Dr|Mr|Mrs|St)\./gi, '$&__')
  .split(/(?<=[.!?])\s+/)
  .map((x) => x.replaceAll('__', '').trim())
  .filter(Boolean);

const proseOf = (src) => ['Source', 'script', 'style'].reduce(stripBlock, stripFrontmatter(src)).replace(/\{?\/\*[\s\S]*?\*\/\}?|<!--[\s\S]*?-->/g, '');
const openProseOf = (src) => stripBlock(proseOf(src), 'details');
const detailsOf = (src) => (proseOf(src).match(/<details\b[\s\S]*?<\/details>/gi) ?? []).join('\n');
/** Words of a template that people see. Sums and values inside braces count as one word, and quoted words inside them are kept. */
const visible = (html) => {
  let s = html.replace(/<[^<>]*?(?:=\{[^<>]*?=>[^<>]*?\}[^<>]*?)?>/g, ' '), was;
  do { was = s; s = s.replace(/\{[^{}]*\}/g, ' 0 '); } while (s !== was);
  return s.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
};

/** The words in the strings of a script, with 0 for each value put into them. Comments and code are left out. */
function stringsOf(src) {
  const found = [];
  /** Reads a string that opens at `i`, or code until `end`, and returns the place after it. */
  const quoted = (i) => {
    const q = src[i++];
    let words = '';
    while (i < src.length && src[i] !== q) {
      if (src[i] === '\\') { words += ' '; i += 2; }
      else if (q === '`' && src.startsWith('${', i)) { words += '0'; i = code(i + 2, '}'); }
      else words += src[i++];
    }
    found.push(words);
    return i + 1;
  };
  const code = (i, end) => {
    while (i < src.length && src[i] !== end) {
      if (src.startsWith('//', i)) i = Math.max(i, src.indexOf('\n', i)) || src.length;
      else if (src.startsWith('/*', i)) i = src.indexOf('*/', i) + 2;
      else if (/['"`]/.test(src[i])) i = quoted(i);
      else if (src[i] === '{') i = code(i + 1, '}');
      // A pattern such as /['"]/ is not a string.
      else if (src[i] === '/' && /(?:[(,=:[&|?{};]|(?:^|[^\w\])])!)\s*$/.test(src.slice(Math.max(0, i - 8), i))) i += src.slice(i).match(/^\/(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\\n])+\//)?.[0].length ?? 1;
      else i++;
    }
    return i + 1;
  };
  code(0, null);
  return found.filter((w) => /\p{L} /u.test(w)).map((w) => w.replace(/<[^>]*>/g, ' '));
}

/** Retired words and long sentences, by place, for the comparison with the baseline. */
const owed = {};
function owe(place, what, n) { if (n) (owed[place] ??= {})[what] = (owed[place][what] ?? 0) + n; }
function oweWords(place, words) { for (const [re, name] of RETIRED_VOCAB) owe(place, name, (words.match(re) ?? []).length); }
const longOnes = (words) => splitSentences(words).filter((s) => countWords(s) > LONG);

function checkPage(slug, strict) {
  const file = join(pagesDir, `${slug}.astro`);
  const src = readFileSync(file, 'utf8');
  const open = openProseOf(src);
  const errors = [];
  const warnings = [];
  const record = (msg, hard = strict) => (hard ? errors : warnings).push(`${slug}.astro: ${msg}`);

  // Site-wide D6 guard: never leak dated slavery language into open Layer 1/2 prose.
  const openText = toPlain(open);
  if (D6_LEAK.test(openText)) record('D6 leak in open Layer 1/2 prose', true);

  if (!/<Source\b/.test(src)) record('missing <Source> component');
  if (!/class="credit"/.test(open)) record('missing .credit line');

  // Retired vocabulary, and long sentences inside the answers: see the baseline.
  const details = detailsOf(src);
  oweWords(`${slug}: open`, visible(open));
  oweWords(`${slug}: details`, visible(details));
  owe(`${slug}: details`, 'long sentence', [...details.matchAll(/<(?:p|li)\b[^>]*>([\s\S]*?)<\/(?:p|li)>/gi)].flatMap((m) => longOnes(toPlain(m[1]))).length);

  // A rule in the open gives a locked answer away.
  const locked = (PIECE_FILES[slug] ?? []).some((f) => f.endsWith('.astro') && /<Reveal\b[^>]*\slocked\b|\.enable\(false\b/.test(readFileSync(join(piecesDir, f), 'utf8')));
  if (locked) {
    for (const [, words] of open.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/gi)) {
      if (/Bhāskara[’']s\b.*\brules?\b/i.test(words) && toPlain(words) !== OPEN_RULES[slug]) record(`“${toPlain(words)}” stands open beside a locked answer (put it in <details>)`);
    }
  }

  // Words before the first control (advisory).
  const piece = [...src.matchAll(/^import (\w+) from '\.\.\/pieces\/\w+\.astro'/gm)].map((m) => m[1]).filter((n) => !n.endsWith('Symbols') && !n.endsWith('Symbol'));
  const first = proseOf(src).search(new RegExp(`<(?:${piece.join('|')})\\b`));
  if (piece.length && first > 0) {
    const above = proseOf(src).slice(0, first), all = countWords(visible(above)), before = countWords(visible(above.replace(/<p class="goal">[\s\S]*?<\/p>/g, '')));
    const [most, mostWithGoal] = FIRST_ACTION[levels.get(slug) ?? 'core'];
    if (before > most || all > mostWithGoal) warnings.push(`${slug}.astro: ${before} words before the goal and ${all} with it (aim for ${most} and ${mostWithGoal})`);
  }

  // Check negative-provenance opener right after "Why it works".
  const whyMatch = open.match(/<h2[^>]*>\s*Why it works\s*<\/h2>\s*<p[^>]*>([\s\S]*?)<\/p>/i)
    ?? open.match(/<strong>\s*Why it works\.?\s*<\/strong>([\s\S]*?)<\/p>/i);
  if (whyMatch && NEGATIVE_PROV.test(toPlain(whyMatch[1]))) {
    record('Why it works opens with negative provenance (move to <Source>)');
  }

  // Check .goal line on migrated pages.
  if (strict && !/class="goal"/.test(open)) {
    record('missing .goal line');
  }

  // Check open-prose sentence lengths (advisory >25w, hard fail >40w on migrated).
  const paras = [...open.matchAll(/<(?:p|li)\b[^>]*>([\s\S]*?)<\/(?:p|li)>/gi)].map((m) => toPlain(m[1]));
  for (const p of paras) {
    if (/^Bhāskara,\s*Līlāvatī/.test(p)) continue;
    for (const sent of splitSentences(p)) {
      const n = countWords(sent);
      if (n > 40) record(`very long sentence (${n}w): "${sent.slice(0, 60)}..."`);
      else if (n > 25) warnings.push(`${slug}.astro: sentence >25w (${n}w): "${sent.slice(0, 60)}..."`);
    }
  }

  // Check associated piece files for migrated pages.
  for (const fname of PIECE_FILES[slug] ?? []) {
    const pfile = join(piecesDir, fname);
    if (!existsSync(pfile)) continue;
    const psrc = readFileSync(pfile, 'utf8');
    const script = fname.endsWith('.ts') ? psrc : [psrc.match(/^---([\s\S]*?)^---/m)?.[1] ?? '', ...[...psrc.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1])].join('\n');
    oweWords(fname, stringsOf(script).join('\n'));
    if (fname.endsWith('.astro')) oweWords(fname, visible(proseOf(psrc)));
    if (fname.endsWith('.astro')) {
      if (/<Reveal\b[^>]*\bnudge(?:\s*\/>|\s+(?!\=))/.test(psrc)) {
        record(`${fname}: bare <Reveal nudge /> (pass a piece-specific nudge string)`);
      }
      if (/setAttribute\(['"]aria-valuetext['"],\s*[^)]*\btext\(/.test(psrc)) {
        record(`${fname}: text() used in aria-valuetext (use spoken() instead)`);
      }
    }
    if (fname.endsWith('.ts')) {
      // Ban text() Unicode fractions inside functions named *Spoken, spoken, or inWords.
      const spokenFns = [
        ...psrc.matchAll(/export function\s+\w*(?:Spoken|spoken|inWords)\b[\s\S]*?\n\}/g),
        ...psrc.matchAll(/export const\s+\w*(?:Spoken|spoken|inWords)\b[^;{]*=>\s*(?:\{[\s\S]*?\n\};|[\s\S]*?;)/g),
      ];
      for (const m of spokenFns) {
        if (/\btext\(/.test(m[0])) record(`${fname}: text() used inside screen-reader helper (use spoken() instead)`);
      }
    }
  }

  return { errors, warnings };
}

/** Which pages are core and which are deeper, and the words that the cards show. */
const catalog = readFileSync(join(root, 'src/data/pages.ts'), 'utf8');
const levels = new Map([...catalog.matchAll(/slug: '([^']+)'.*?\blevel: '(\w+)'/g)].map((m) => [m[1], m[2]]));

/** The home page, the list of ideas, and the words on their cards. */
function checkLists() {
  const errors = [], warnings = [];
  const cards = [...catalog.matchAll(/\b(?:title|blurb): '((?:\\.|[^'\\])*)'/g)].map((m) => m[1]);
  const places = [
    ...['index', 'ideas'].map((f) => [`${f}.astro`, [visible(proseOf(readFileSync(join(pagesDir, `${f}.astro`), 'utf8')).replace(/<\/(?:p|li|h\d|summary|b)>/g, '. ')).replace(/([.!?:])\s*\./g, '$1')]]),
    ['pages.ts', cards],
    ['ideas.ts', stringsOf(readFileSync(join(root, 'src/data/ideas.ts'), 'utf8'))],
  ];
  for (const [place, all] of places) {
    if (!all.length) errors.push(`${place}: no words found, so the check is broken`);
    for (const words of all) {
      oweWords(place, words);
      if (D6_LEAK.test(words)) errors.push(`${place}: D6 leak in “${words.slice(0, 60)}…”`);
      for (const s of longOnes(words)) (countWords(s) > 40 ? errors : warnings).push(`${place}: long sentence (${countWords(s)}w): "${s.slice(0, 60)}..."`);
    }
  }
  return { errors, warnings };
}

/** “In our words” of every entry in the book. */
function checkPlain() {
  let entries = 0;
  for (const file of readdirSync(join(root, 'text')).filter((f) => /^\d+\.json$/.test(f))) {
    for (const e of JSON.parse(readFileSync(join(root, 'text', file), 'utf8'))) {
      if (!e.plain) continue;
      entries++;
      oweWords(`entry ${e.entry}: plain`, e.plain);
      owe(`entry ${e.entry}: plain`, 'long sentence', e.plain.split('\n').flatMap(longOnes).length);
    }
  }
  return { errors: entries < 230 ? [`text/: only ${entries} entries have plain words, so the check is broken`] : [], warnings: [] };
}

/** The two readings of each chapter and the Sanskrit are locked: a slip of an editor or a script must not change them unseen. */
const LOCKED = ['text/readings', 'text/sanskrit'], hashFile = join(import.meta.dirname, 'corpus.sha256');
function checkHashes(lock) {
  const files = LOCKED.flatMap((dir) => readdirSync(join(root, dir), { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && !f.name.startsWith('.')).map((f) => relative(root, join(f.parentPath, f.name)))).sort();
  const now = new Map(files.map((f) => [f, createHash('sha256').update(readFileSync(join(root, f))).digest('hex')]));
  if (lock) writeFileSync(hashFile, [...now].map(([f, hash]) => `${hash}  ${f}\n`).join(''));
  const was = new Map(readFileSync(hashFile, 'utf8').trim().split('\n').map((l) => [l.slice(66), l.slice(0, 64)]));
  const errors = [...new Set([...now.keys(), ...was.keys()])].filter((f) => now.get(f) !== was.get(f)).map((f) => `${f}: ${!now.has(f) ? 'is missing' : !was.has(f) ? 'is new' : 'has changed'} (if that was reviewed, run node scripts/readability-check.mjs --lock)`);
  return { errors, warnings: [] };
}

const baselineFile = join(import.meta.dirname, 'readability-baseline.json');
function checkBaseline(lower) {
  const baseline = JSON.parse(readFileSync(baselineFile, 'utf8')), errors = [], next = {}, instead = new Map(RETIRED_VOCAB.map(([, name, use]) => [name, use]));
  let fell = 0;
  for (const place of new Set([...Object.keys(baseline), ...Object.keys(owed)])) {
    for (const what of new Set([...Object.keys(baseline[place] ?? {}), ...Object.keys(owed[place] ?? {})])) {
      const was = baseline[place]?.[what] ?? 0, now = owed[place]?.[what] ?? 0, keep = Math.min(was, now);
      if (now > was) errors.push(`${place}: ${what === 'long sentence' ? `${now} sentences over ${LONG} words` : `“${what}” ${now} times`}, and the baseline allows ${was}${instead.has(what) ? ` (use: ${instead.get(what)})` : ''}`);
      if (now < was) { fell += was - now; if (!lower) errors.push(`${place}: “${what}” is down from ${was} to ${now}. Good: now run node scripts/readability-check.mjs --lower`); }
      if (keep) (next[place] ??= {})[what] = keep;
    }
  }
  if (lower && fell) { writeFileSync(baselineFile, `${JSON.stringify(next, null, 1)}\n`); console.log(`readability-check: the baseline went down by ${fell}.`); }
  return { errors, warnings: [] };
}

const showAll = process.argv.includes('--all');
const nonCatalog = new Set(['404', 'about', 'ideas', 'index']);
const allSlugs = readdirSync(pagesDir)
  .filter((f) => f.endsWith('.astro'))
  .map((f) => f.replace(/\.astro$/, ''))
  .filter((s) => !nonCatalog.has(s))
  .sort();

let totalErrors = 0;
let totalWarnings = 0;

for (const slug of allSlugs) {
  const strict = MIGRATED.has(slug);
  if (!strict && !showAll) {
    // Still enforce site-wide D6 guard on every page.
    const { errors } = checkPage(slug, false);
    for (const e of errors) { console.error(`FAIL ${e}`); totalErrors++; }
    continue;
  }
  const { errors, warnings } = checkPage(slug, strict);
  for (const e of errors) { console.error(`FAIL ${e}`); totalErrors++; }
  for (const w of warnings) {
    if (showAll || strict) console.warn(`warn ${w}`);
    totalWarnings++;
  }
}

for (const { errors, warnings } of [checkLists(), checkPlain(), checkHashes(process.argv.includes('--lock')), checkBaseline(process.argv.includes('--lower'))]) {
  for (const e of errors) { console.error(`FAIL ${e}`); totalErrors++; }
  for (const w of warnings) { console.warn(`warn ${w}`); totalWarnings++; }
}

const debt = Object.values(owed).flatMap(Object.values).reduce((a, b) => a + b, 0);
console.log(`readability-check: ${MIGRATED.size} migrated pages checked (${allSlugs.length} D6-guarded), ${debt} old faults in the baseline, ${totalErrors} error(s), ${totalWarnings} advisory warning(s).`);
if (totalErrors > 0) process.exit(1);
