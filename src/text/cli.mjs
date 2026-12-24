import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { chapters as allChapters } from '../data/chapters.ts';
import { build, coverage } from './build.ts';
import { plainWords } from './diff.ts';

const root = new URL('../../', import.meta.url);
const load = (path) => {
  const url = new URL(path, root);
  return existsSync(url) ? JSON.parse(readFileSync(url, 'utf8')) : null;
};

const [command, ...args] = process.argv.slice(2);
const final = args.includes('--complete');
const asked = args.filter((a) => /^\d+$/.test(a)).map(Number);
const chapters = asked.length ? asked : allChapters.map((c) => c.n).filter((c) => existsSync(new URL(`text/${c}.notes.json`, root)));

if (command === 'scan') { chapters.forEach(scan); process.exit(0); }

let bad = 0;
for (const c of chapters) {
  const a = load(`text/readings/${c}.a.json`), b = load(`text/readings/${c}.b.json`), notes = load(`text/${c}.notes.json`) ?? [];
  if (!a || !b) { console.error(`chapter ${c}: both readings are needed`); bad++; continue; }
  const { entries, problems, small } = build(a, b, notes);
  const { first, last } = allChapters.find((x) => x.n === c);
  const count = last - first + 1, cover = coverage(entries, first, last);
  if (cover.twice.length) problems.push(`covered twice: ${cover.twice}`);
  if (cover.outside.length) problems.push(`not in chapter ${c}: ${cover.outside}`);
  if (final && cover.missing.length) problems.push(`missing: ${cover.missing}`);

  const json = `${JSON.stringify(entries, null, 2)}\n`, out = new URL(`text/${c}.json`, root);
  if (command === 'build' && !problems.length) writeFileSync(out, json);
  if (command === 'check' && !problems.length && (!existsSync(out) || readFileSync(out, 'utf8') !== json)) problems.push(`text/${c}.json is out of date: run npm run text:build ${c}`);
  if (command === 'report') { report(c, entries, notes, cover.missing, small); continue; }
  problems.forEach((p) => console.error(`chapter ${c}, ${p}`));
  bad += problems.length;
  console.log(`chapter ${c}: ${count - cover.missing.length} of ${count} entries, ${problems.length} problem${problems.length === 1 ? '' : 's'}`);
}
process.exitCode = bad ? 1 : 0;

/**
 * Compares reading A with the text a machine recognised in the scan. That text is full of mistakes, so only
 * long stretches and numbers that the reading lacks are listed. It catches a line that both readers skipped.
 */
function scan(c) {
  const read = load(`text/readings/${c}.a.json`);
  const mine = plainWords(read.map((e) => [e.heading ?? '', e.text, ...e.footnotes.map((f) => f.text)].join(' ')).join(' '));
  const known = new Set(mine), runs = new Set(mine.map((_, i) => mine.slice(i, i + 3).join(' ')));
  const pages = [...new Set(read.filter((e) => !e.source).flatMap((e) => [...e.pages, ...e.footnotes.map((f) => f.page)]))].sort((x, y) => x - y);
  const pdf = new URL('tmp_files/sources/colebrooke1817.pdf', root).pathname;
  if (!existsSync(pdf)) { console.error(`${pdf} is missing: run scripts/setup.sh for download instructions`); process.exit(1); }
  for (const p of pages) {
    const raw = execFileSync('pdftotext', ['-f', String(p), '-l', String(p), pdf, '-'], { encoding: 'utf8' });
    const w = plainWords(raw.replace(/-\n\s*/g, '')), seen = w.map(() => false);
    w.forEach((_, i) => { if (runs.has(w.slice(i, i + 3).join(' '))) seen.fill(true, i, i + 3); });
    for (let i = 0, start = 0; i <= w.length; i++) if (i === w.length || seen[i]) { if (i - start >= 12) console.log(`page ${p}, not in reading A: ${w.slice(start, i).join(' ')}`); start = i + 1; }
    const numbers = [...new Set(w.filter((x) => /^\d{2,}$/.test(x) && !known.has(x)))];
    if (numbers.length) console.log(`page ${p}, numbers not in reading A: ${numbers.join(', ')}`);
  }
}

/** The short list to review, for the pull request. */
function report(c, entries, notes, missing, small) {
  const line = (e, s) => console.log(`- **${e}:** ${s}`);
  const quote = (s) => (s ? `“${s.replaceAll('\n', ' ¶ ')}”` : 'nothing');
  console.log(`## Chapter ${c}\n\n${entries.length} passages. ${missing.length ? `Not done yet: ${missing.join(', ')}.` : 'All entries done.'}`);
  console.log('\n### Still open');
  notes.forEach((n) => n.open?.forEach((o) => line(n.entry, o)));
  console.log('\n### Misprints and differences between editions');
  notes.forEach((n) => n.editions.forEach((d) => line(n.entry, `1817 ${quote(d.colebrooke)}, 1893 ${quote(d.banerji)}. ${d.verdict}`)));
  console.log('\n### Where the two readings differed');
  notes.forEach((n) => n.rulings.forEach((r) => line(n.entry, `${r.where}: A ${quote(r.a)}, B ${quote(r.b)}. Took ${quote(r.take)}: ${r.why}`)));
  console.log(`\n### Small differences, where reading A was kept\n\nAccents, case, quotes or closing punctuation: ${small.length}.`);
  small.forEach((d) => line(d.entry, `${d.where}: A ${quote(d.a)}, B ${quote(d.b)}`));
}
