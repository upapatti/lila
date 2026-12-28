# Checking and transcribing the English text

All 277 entries of Colebrooke's 1817 English translation are compiled in `text/1.json` through `text/13.json`. Use this guide when verifying, correcting, or re-checking any chapter.

Never edit `text/N.json` by hand. Each chapter is generated deterministically from three inputs:
- `text/readings/N.a.json` — reading A
- `text/readings/N.b.json` — reading B
- `text/N.notes.json` — rulings, edition diffs, plain summaries, speaker attribution, and exact arithmetic checks

## Setup and PDF page mapping
Site builds do not require the PDF scans. To inspect page images locally:
1. Download the Colebrooke (1817) and Banerji (1893) PDFs into `tmp_files/sources/` as `colebrooke1817.pdf` and `banerji1893.pdf` (see `README.md` for Internet Archive links), then run `scripts/setup.sh` to verify `scripts/SHA256SUMS`.
2. Render pages with `scripts/page.sh colebrooke 215` or `scripts/page.sh banerji 171 174`. For small digits, fractions, footnote marks, or figure labels, crop at 300 dpi: `scripts/page.sh colebrooke 218 300 x y w h`.

Page-number offsets:
- **Colebrooke 1817** (`tmp_files/sources/colebrooke1817.pdf`): PDF page = printed page + 96 up to p. 103, + 98 for pp. 104–113, and + 96 again from p. 116. Printed pages 114 and 115 are missing (PDF pages 200–201 duplicate 198–199).
- **Banerji 1893** (`tmp_files/sources/banerji1893.pdf`): PDF page = printed page + 13. Modernises spelling and adds editorial proofs in square brackets.

| Chapter | Entries | Colebrooke PDF pages | Banerji PDF pages |
|---|---|---|---|
| 1 | 1–8 | 97–99 | 14–16 |
| 2 | 9–46 | 100–116 | 17–36 |
| 3 | 47–86 | 117–134 | 36–61 |
| 4 | 87–114 | 135–146 | 62–78 |
| 5 | 115–132 | 147–153 | 79–87 |
| 6 | 133–216 | 154–192 | 88–140 |
| 7 | 217–223 | 193–195 | 141–144 |
| 8 | 224–227 | 196 | 145–146 |
| 9 | 228–232 | 197–198 | 147–148 |
| 10 | 233–237 | 199, 202–203 | 149–151 |
| 11 | 238–247 | 204–209 | 152–158 |
| 12 | 248–266 | 210–218 | 159–178 |
| 13 | 267–277 | 219–223 | 179–186 |

## Verification workflow
1. **Two independent readings:** when transcribing or re-reading a passage, have two separate readers read the page images into `text/readings/N.a.json` and `text/readings/N.b.json` without seeing each other's output, the hidden PDF text, or another edition.
2. **Compare and rule:** run `npm run text:build N`. For every difference, inspect the page image yourself (at 300 dpi for numbers) and add a ruling to `text/N.notes.json`. Figures count as one unit and need a ruling verifying every drawn label. If the scan is genuinely ambiguous, take the better reading, explain why, and record the doubt in `open`.
3. **Cross-check against hidden OCR:** run `npm run text:scan N` to compare reading A against `pdftotext` output from `tmp_files/sources/colebrooke1817.pdf`, catching any long phrase or multi-digit number both readers might have skipped.
4. **Cross-check against Banerji 1893:** record substantive differences (numbers, misprints, missing or altered words affecting meaning) in `editions`. Ignore spelling/punctuation modernization and Banerji's bracketed editorial proofs unless relevant.
5. **Notes (`text/N.notes.json`):** each entry carries:
   - `kind`: `rule`, `example`, or `note`
   - `plain`: short plain-modern-English summary adding nothing absent from the page
   - `answer` *(optional)*: collapsed answer and working for `example` entries, so readers can try first
   - `speaker`: who speaks in each part (verse, prose solution, named commentator, Colebrooke)
   - `sums`: exact mathematical checks (`+ - * / ^ ( ) sqrt( ) = < >`, exponents ≤ 20; bracket irrational roots like `"3676^2 < 13520000 < 3677^2"`), or `noSums` explaining why there is nothing to verify. For a printed misprint, put the **correct** arithmetic in `sums`, note the misprint in `editions`, and keep the transcribed text as printed.
   - `settled`, `editions`, `rulings`, and `open` as needed.
6. **Rebuild and verify:** run `npm run text:build N -- --complete` (entries from missing 1817 pages require `"source": "banerji1893"` in both readings and an `open` note), inspect `npm run text:report N` for small differences where reading A may be wrong, renew the locked hashes with `npm run readability:check -- --lock` if a reading changed, and run `npm run check`.

## Reading rules
`src/text/format.ts` parses the conventions below verbatim into HTML—follow them exactly when editing readings.

Read page images only; never copy from hidden PDF text, OCR, memory, or another edition.

```json
[
  {
    "entry": 262,
    "pages": [215],
    "text": "Rule for finding divers multipliers and quotients in every case: half a stanza. The multiplier ... become manifold.\nThe influence and operation of this rule ... various instances.",
    "footnotes": [{ "page": 215, "mark": "2", "text": "See Víj.-gań. § 64." }],
    "unclear": []
  }
]
```

- **Copy verbatim**, keeping historical spelling and misprints; never silently correct the text.
- `text` begins after the entry number. Only indented lines start a new paragraph (`\n`). A line at the left margin after a column or statement continues the paragraph. Rejoin hyphenated line/page breaks.
- A passage printed under an entry range (e.g., `249-251`) is one object: `"entry": 249, "through": 251`. When a heading range is followed by sub-parts (`248-252. Rule`, then `249-251` and `252`), each sub-part gets its own object and the first covers only what remains (`248`).
- An unnumbered passage belongs to the preceding entry as a new paragraph.
- `pages` lists every PDF page containing the entry's main text, in order.
- Omit chapter and section titles unless enclosed in square brackets. A footnote on a title attaches to the first entry below it.
- Standalone bracketed lines above an entry (e.g., `[Weights.]`) go in `"heading"` (brackets included; join multiple lines with `\n`). Omit `"heading"` if none exists.
- Strip footnote markers from `text` and record each footnote under the entry where its marker appears, with the PDF page it **starts** on, in printed order down the page. A footnote to a footnote (`*`) belongs to the same entry. If one marker serves two entries, attach the note to the first. Join multi-page footnotes; use `\n` for inner paragraphs. Include trailing commentator abbreviations after one space. If a footnote lacks an in-text marker, attach it to the relevant entry and note that in `unclear`.
- Render small capitals and italics in ordinary letters (`Gan.`, `Vija-ganita`), keeping clearly visible accents and capitalizing only where a larger initial letter is printed.
- Fractions: `1/5`. Mixed numbers: `4 477/800`.
- Vertical number columns (top to bottom): `[1 / 7 / 5 / 0]`, or `[2 / 1/4]`. Adjacent columns get separate brackets left to right: `[1 / 100 / 5] [12 / 16]`. A trailing number follows outside: `[1 / 100 / 5] 7`.
- Blank column slots stay empty: `[16 / ]`, `[ / 6]`, `[12 / 16 / ]` (chapter 3 preceded this rule and records blanks in `settled`).
- Numbers stacked without a fraction bar are columns (`[28 / 2]`), not fractions.
- Multi-column row workings go row by row: `[135 135 / 1 2 / 270 / 135 / 1620]`. Note alignment dependencies in `unclear`.
- Row-labelled tables/lists: one row per line (`\n`), label first (`Sums: 1 3 6 10`). Trailing row labels use row brackets (`[12 11 10 L. / 7 5 6 B. / 3 4 2 D.]`). Omit leader dots.
- Multi-line results read line by line, left to right. Inline two-row equations use row brackets with trailing punctuation outside.
- Missing/uninked letters leaving a blank of their width are supplied and logged in `unclear`.
- Strokes or marks over digits: write plain digits and record marks digit by digit in `unclear` (then `settled`).
- Braced two-line statements: `Dividend 17, Divisor 15. Additive 5.`
- Use straight quotes; keep long dashes as printed; close historical spaces before `;`, `:`, `?`, `!`; place superscript units on the line (`6r 3s 23° 41' 3"`); use combining accents where needed; one space after `§`; no space after an opening quote. Place inter-letter accents on the nearer letter (or note halfway cases in `unclear`).
- `unclear` is strictly for visual print doubts, not mathematical commentary.
- Figures: `[Figure: right triangle, 4 on the upright, 3 on the base]`—shape first, then interior lines, then labels top-to-bottom, left-to-right, with no nested square brackets. Standard terms: `upright`, `base`, `hypotenuse`, `right angle at the lower left`, `continued beyond the triangle`, `along the hypotenuse`.
- A dot over a number or before a fraction denotes a negative value (`-6`, `-1/8`); note faint dots in `unclear`.
- Never guess silently—write the best reading and record every doubt in `unclear`.
