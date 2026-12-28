# Checking and transcribing the Sanskrit

The Devanāgarī verses in `text/sanskrit/` come from the Sanskrit appendix of H. C. Banerji's 1893 edition. 272 of 277 entries are compiled (entries 267–271 are missing from our scan; see `O2` in `docs/DECISIONS.md`). Use this guide when proofreading, correcting, or completing entries from a second printed edition.

**Never write, complete, or silently "restore" a verse from memory.** This corpus records what a printed edition actually prints, including its orthographic conventions and misprints.

## Source and file map
- **Banerji 1893 appendix** (`tmp_files/sources/banerji1893.pdf`): printed page N = PDF page N + 189 through page 114. Final pages are out of order: PDF 304 = p. 118, 305 = p. 115, 306 = p. 119, 307 = p. 120. **Printed pages 116–117 are missing** (entries 267–271).
- Run `scripts/setup.sh` first to verify `scripts/SHA256SUMS`. Render pages with `scripts/page.sh banerji 192` and inspect small Devanāgarī glyphs using 300 dpi crops (`scripts/page.sh banerji 192 300 x y w h`; full page ≈ 1490 × 2270 px at 300 dpi).

| File | Entries | Banerji PDF pages | Notes |
|---|---|---|---|
| `1` | 1–8 | 190–191 | |
| `2-1` | 9–28 | 192–198 | |
| `2-2` | 29–46 | 199–205 | |
| `3-1` | 47–69 | 205–217 | |
| `3-2` | 70–86 | 217–225 | |
| `4` | 87–114 | 225–236 | |
| `5` | 115–132 | 237–241 | |
| `6-1` | 133–162 | 242–253 | |
| `6-2` | 163–189 | 254–263 | |
| `6-3` | 190–216 | 264–281 | |
| `7` | 217–223 | 282–284 | |
| `8` | 224–227 | 285 | |
| `9` | 228–232 | 286–287 | |
| `10` | 233–237 | 287–290 | |
| `11` | 238–247 | 291–295 | |
| `12` | 248–266 | 295–303, 305 | |
| `13` | 272–277 | 304, 306–307 | 267–271 missing (`O2`) |

Never edit `text/sanskrit/F.json` by hand. Each file `F` is built from `readings/F.a.json`, `readings/F.b.json`, and `F.notes.json`.

## Verification workflow
1. **Dual independent readings:** two separate readers transcribe from 300 dpi page crops into `readings/F.a.json` and `readings/F.b.json` without seeing each other's output or the English text.
2. **Build and rule:** run `npm run sanskrit:build F` to list word differences, unresolved doubts, and metre breaks. Inspect 300 dpi crops yourself and add rulings to `F.notes.json`. Any `*` (damaged/lost akṣara) requires a ruling: if traces, metre, and the English settle it, explain how in `why` and disclose it in `open`; otherwise leave it unresolved and note it explicitly.
3. **Metre check and letter-by-letter audit:** `src/text/sanskrit.ts` flags metre failures, which helps catch shared reader errors, though it cannot detect look-alike consonants, `ला`/`लो`, or verses placed in `after`. Inspect every verse letter by letter against the scan and cross-check numbers/names against `text/N.json` only to locate places to re-inspect (never to alter printed letters).
4. **Rebuild and verify:** run `npm run sanskrit:build F`, renew the locked hashes with `npm run readability:check -- --lock`, and run `npm run check`.

### Notes (`text/sanskrit/F.notes.json`)
- `rulings`: `{ "a": "…", "b": "…", "take": "…", "why": "…" }` matching the exact strings reported by the build.
- `settled`: what the scan shows for each reader `doubt`.
- `noMetre`: explanation and syllable counts when a verse cannot pass `src/text/sanskrit.ts` (prose, printed fault, or unimplemented metre). Do not weaken `src/text/sanskrit.ts`.
- `open`: one plain sentence for readers about anything damaged or uncertain (displayed in `/book/[chapter]`).

### Metre ledger (`text/sanskrit/metre.csv`)
Every `noMetre` entry must have a corresponding row in `text/sanskrit/metre.csv` (`npm run sanskrit:check` enforces this):
- `kind`: `print` (printed verse breaks metre), `check` (regular metre unknown to the checker), `prose`, or `unknown`
- `where`: line and syllable; `note`: what is printed vs. what the metre requires
- `status`: `open`, or `settled` with reason (never delete rows)

Metre rows document discrepancies without altering the verse. The single disclosed emendation exception in the corpus is Entry 277 (`text/sanskrit/13.json`), which corrects two obvious printer's slips on Appendix p. 120 (`सुखसम्यदुपैति` → `सुखसम्पदुपैति`; `सिद्धान्तशिरीमणौ` → `सिद्धान्तशिरोमणौ`) while preserving both original printed forms in `text/sanskrit/13.notes.json` (see D8 in `docs/DECISIONS.md`).

## Reading rules
Read 300 dpi page images only—never use hidden PDF text, OCR, memory, or another edition.

```json
[
  { "entry": 10, "through": 11, "page": 192, "heading": "…", "text": "… । … ॥", "after": "…", "doubts": ["…"] }
]
```

- **Numbered verses only:** omit prose worked solutions (lines beginning `न्यासः`, `अथवा`, `जातम्`, `लब्धम्`, etc.), sums, tables, figures, running headers, and page numbers.
- `entry` is the printed number after the verse (add `through` for ranges such as `॥ १०-११ ॥`). If a printed number is wrong or missing, use the sequence number and note what is printed in `doubts`. Combine two verses sharing one number in page order with both lead-ins in `heading`, and note it in `doubts`.
- `page` is the PDF page where the verse starts.
- `heading`: bracketed titles (e.g., `[द्वितीयोऽध्यायः ।]`) and verse lead-ins (e.g., `गुणने करणसूत्रं सार्द्धवृत्तद्वयम् ।`, `अत्रोद्देशकः ।`) before the verse, joined with single spaces; omit if none.
- `text`: the verse ending in `॥` without its trailing number; preserve internal `।` and `॥` with one space before and after each.
- `after`: closing lines (`इति गुणनप्रकारः ।`) or unnumbered verses following the verse (with lead-ins/brackets; note in `doubts`). Omit printers' ornaments.
- Rejoin hyphenated line/page splits and close loose intra-word type gaps; otherwise preserve printed spacing and spelling verbatim (doubled consonants after र् such as `कार्य्यः`/`सार्द्ध`, nukta under ड/ढ, printed anusvāra vs. conjunct nasal, printed `व` vs. `ब`). Keep bracketed numerals inside verses (`[२०]`, `(१२५)`).
- **Damaged/lost akṣaras:** write `*` for each unreadable syllable and describe the remaining ink traces in `doubts`. Never supply letters from sense or memory.
- Strip stray ink specks and note them in `doubts`. No spaces inside brackets (`[प्रथमः परिच्छेदः ।]`).

**Easily confused glyphs in Banerji's 1893 type:** त्र/च, त्त्र/च्च, व/ब, ष/प, घ/ध, थ/य, म/स, भ/म, ङ/ड, द्द/द्ध/द्व, ह/इ, ि/ी, ो/ौ, े/ै, and anusvāra vs. ink speck. Verify the glyph itself against confirmed examples on the same page.

## Proofreading notice
Until a human Sanskrit scholar has proofread the corpus, keep the standing AI-transcription disclosure on `/about` and `/book/[chapter]` and keep Devanāgarī collapsed by default in the reader.
