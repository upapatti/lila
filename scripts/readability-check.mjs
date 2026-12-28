// Lightweight Layer 1/2 readability & v0.2 contract check (<1s, 1 thread).
//   node scripts/readability-check.mjs         check migrated v0.2 pages strictly + site-wide D6 guard
//   node scripts/readability-check.mjs --all   also report advisory flags across unmigrated pages
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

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

const RETIRED_VOCAB = [
  [/\boblongs?\b/i, 'oblong (use rectangle)'],
  [/\blast but one\b/i, 'last but one (use second-to-last)'],
  [/\bcommon measure\b/i, 'common measure (use greatest common factor)'],
  [/\bless a (?:third|half|quarter|fifth|sixth|seventh|eighth|ninth|tenth)\b/i, 'less a <fraction> (use subtract ...)'],
  [/\b"neat" content\b/i, '"neat" content (use exact volume)'],
];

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

function openProseOf(src) {
  const body = stripFrontmatter(src);
  return stripBlock(stripBlock(stripBlock(body, 'Source'), 'details'), 'script');
}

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

  // Check retired vocabulary in open prose.
  for (const [re, label] of RETIRED_VOCAB) {
    if (re.test(openText)) record(`retired Layer 1/2 vocabulary: ${label}`);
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

console.log(`readability-check: ${MIGRATED.size} migrated pages checked (${allSlugs.length} D6-guarded), ${totalErrors} error(s), ${totalWarnings} advisory warning(s).`);
if (totalErrors > 0) process.exit(1);
