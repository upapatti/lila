import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { buildVerses } from './sanskrit.ts';

// node src/text/sanskrit-cli.mjs build|check [file name without its ending, such as 5 or 6-2]
const dir = new URL('../../text/sanskrit/', import.meta.url), [command, only] = process.argv.slice(2);
const load = (f) => (existsSync(new URL(f, dir)) ? JSON.parse(readFileSync(new URL(f, dir), 'utf8')) : undefined);
const chapters = only ? [only] : readdirSync(dir).map((f) => /^(\d+(?:-\d)?)\.notes\.json$/.exec(f)?.[1]).filter(Boolean).sort((x, y) => x.localeCompare(y, 'en', { numeric: true }));
const ledger = readFileSync(new URL('metre.csv', dir), 'utf8').split('\n');
let bad = 0;
for (const c of chapters) {
  const a = load(`readings/${c}.a.json`), b = load(`readings/${c}.b.json`);
  if (!a || !b) { console.error(`Sanskrit ${c}: both readings are needed`); bad++; continue; }
  const { verses, problems } = buildVerses(a, b, load(`${c}.notes.json`) ?? []), out = new URL(`${c}.json`, dir), json = `${JSON.stringify(verses, null, 2)}\n`;
  if (command === 'check') for (const n of load(`${c}.notes.json`) ?? []) if (n.noMetre && !ledger.some((r) => r.startsWith(`${c},${n.entry},`))) problems.push(`${n.entry}: noMetre without a row in metre.csv`);
  if (command === 'build' && !problems.length) writeFileSync(out, json);
  if (command === 'check' && !problems.length && (!existsSync(out) || readFileSync(out, 'utf8') !== json)) problems.push('the built file is out of date: run npm run sanskrit:build');
  problems.forEach((p) => console.error(`Sanskrit ${c}, ${p}`));
  bad += problems.length;
  console.log(`Sanskrit ${c}: ${verses.length} verses, ${problems.length} problems; ${verses.map((v) => `${v.entry} ${v.metre ?? 'no metre'}`).join(', ')}`);
}
process.exitCode = bad ? 1 : 0;
