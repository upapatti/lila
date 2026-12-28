// Opens the built site in the Chrome on this computer, at phone and desktop width, and uses every page by keyboard.
//   npm run look                    build, then every page
//   node scripts/look.mjs lotus     only these pages, from the last build
//   SITE_BASE=/lila node scripts/look.mjs   check a build made with SITE_BASE
//   node scripts/look.mjs --dev lotus   the same, from the dev server at localhost:4321, while a page is being made
// It fails on script errors, missing files, sideways scrolling, labels in a drawing that are cut off or overlap,
// skipped heading levels, invalid aria-level attributes, and controls that the keyboard can't reach or that do nothing.
// Pictures go to tmp_files/look/: look at them, because nothing here can tell whether a page is clear.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright-core';

const root = join(import.meta.dirname, '..'), dist = join(root, 'dist'), out = join(root, 'tmp_files/look');
const base = (process.env.SITE_BASE ?? '').replace(/\/+$/, '');
const WIDTHS = [[375, 812], [1280, 800]];
const AT_ONCE = 2;

/** A page with one of each fault. If any of them is missed, the check itself is broken. */
const BAD = `<!doctype html><title>bad</title><body style="margin:0"><h1>Bad</h1><h3 aria-level="2">Skip</h3><img src="/missing.png" alt=""><div style="width:3000px">wide</div>
<section class="piece" style="width:300px;overflow:hidden"><p style="width:400px">too wide</p><svg width="200" height="60"><text x="10" y="30">one label</text><text x="14" y="32">another</text><text x="180" y="50">cut off here</text></svg>
<input type="range" id="dead" min="0" max="5" value="2"><button id="deaf" type="button">Nothing</button><button id="lost" type="button" tabindex="-1">Out of reach</button>
<button id="bare" type="button" style="outline:none" onclick="this.append('!')">No ring</button></section><script>throw new Error('planted')</script>`;
const PLANTED = ['script error', 'missing file', 'scrolls sideways', 'overlap', 'cut off', 'runs over the edge', 'heading skips', 'aria-level', '#dead does nothing', '#deaf does nothing', '#lost can’t be reached', '#bare shows no focus'];

const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.txt': 'text/plain', '.xml': 'application/xml',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
};
const server = createServer((req, res) => {
  let reqPath = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (reqPath === '/bad') return res.setHeader('content-type', 'text/html; charset=utf-8').end(BAD);
  if (base) {
    if (reqPath === base || reqPath.startsWith(`${base}/`)) reqPath = reqPath.slice(base.length) || '/';
    else return res.writeHead(404).end();
  }
  let file = join(dist, reqPath);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404).end();
  const type = types[extname(file)] ?? 'application/octet-stream';
  res.setHeader('content-type', type.startsWith('text/') || type === 'image/svg+xml' || type === 'application/xml' ? `${type}; charset=utf-8` : type).end(readFileSync(file));
});

/** Runs in the page. What is wrong with the drawing and headings as they stand. */
function faults() {
  const found = [], html = document.documentElement;
  if (html.scrollWidth > html.clientWidth) found.push(`scrolls sideways by ${html.scrollWidth - html.clientWidth} px`);
  for (const e of document.querySelectorAll('[aria-level]')) {
    const role = e.getAttribute('role');
    if (role !== 'heading' && role !== 'row' && role !== 'treeitem') found.push(`<${e.localName} aria-level="${e.getAttribute('aria-level')}"> without valid role`);
  }
  let prevHeading = 0;
  for (const h of document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"][aria-level]')) {
    if (h.closest('[hidden]') || !h.getClientRects().length) continue;
    const level = h.getAttribute('role') === 'heading' ? Number(h.getAttribute('aria-level')) : Number(h.tagName[1]);
    if (prevHeading && level > prevHeading + 1) found.push(`heading skips from h${prevHeading} to h${level}`);
    prevHeading = level;
  }
  // A piece hides what runs over its edge, so the page itself doesn't scroll.
  for (const piece of document.querySelectorAll('.piece')) {
    const card = piece.getBoundingClientRect();
    for (const e of piece.querySelectorAll('*')) {
      const box = e.getBoundingClientRect();
      if (box.width && !e.closest('.sr') && !e.parentElement.closest('svg') && (box.right > card.right + 1 || box.left < card.left - 1)) { found.push(`<${e.localName}> runs over the edge of the piece`); break; }
    }
  }
  for (const svg of document.querySelectorAll('.piece svg')) {
    const frame = svg.getBoundingClientRect();
    if (!frame.width) continue;
    const labels = [...svg.querySelectorAll('text')].filter((t) => getComputedStyle(t).visibility === 'visible').map((t) => ({ words: t.textContent.trim(), box: t.getBoundingClientRect() })).filter((l) => l.words && l.box.width);
    labels.forEach((a, i) => {
      // A line box is taller than its letters, so a fifth of the height may touch.
      const slack = a.box.height * 0.2;
      if (a.box.left < frame.left - 1 || a.box.right > frame.right + 1 || a.box.top < frame.top - slack || a.box.bottom > frame.bottom + slack) found.push(`“${a.words}” is cut off`);
      for (const b of labels.slice(i + 1)) {
        const across = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left), down = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
        if (across > 2 && down > slack * 2) found.push(`“${a.words}” and “${b.words}” overlap`);
      }
    });
  }
  return found;
}

/** Runs in the page. Every slider at every setting, for every choice, with the answer open at every step. */
function sweep(source) {
  const look = new Function(`return (${source})()`), found = new Map();
  const note = (where) => { for (const f of look()) if (!found.has(f)) found.set(f, where); };
  let states = 0;
  for (const piece of document.querySelectorAll('.piece')) {
    const all = (s) => [...piece.querySelectorAll(s)].filter((e) => !e.disabled && e.getClientRects().length);
    const settle = (name) => {
      // Making a choice may close the answer.
      all('[data-reveal][aria-expanded="false"]')[0]?.click();
      for (const s of all('input[type=range]')) {
        const was = s.value;
        for (let v = +s.min; v <= +s.max && states < 4000; v += +s.step || 1) { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); states++; note(`${name}, #${s.id} at ${v}`); }
        s.value = was; s.dispatchEvent(new Event('input', { bubbles: true }));
      }
      // Sliding may have unlocked the answer.
      all('[data-reveal][aria-expanded="false"]')[0]?.click();
      for (let i = 1; i < 40; i++) { const next = all('[data-next]')[0]; if (!next) break; next.click(); states++; note(`${name}, step ${i + 1}`); }
    };
    settle('first choice');
    for (const c of all('[aria-pressed], input[type=radio], [data-choose]')) { c.click(); settle(c.textContent.trim() || c.closest('label')?.textContent.trim() || c.value); }
  }
  return { states, found: [...found] };
}

const name = (e) => e.id ? `#${e.id}` : `“${(e.getAttribute('aria-label') ?? e.textContent ?? '').trim() || e.closest('label')?.textContent.trim() || e.tagName}”`;

/** Goes through the page with Tab, and uses each control of a piece as it comes. */
async function keyboard(page, say) {
  let reached = 0;
  await page.evaluate((f) => {
    window.nameOf = new Function(`return ${f}`)();
    for (const e of document.querySelectorAll('.piece :is(button, input, select)')) e.wasDisabled = !!e.disabled;
  }, name.toString());
  const state = () => page.evaluate(() => { const p = document.activeElement.closest('.piece'); return p ? p.innerHTML + [...p.querySelectorAll('input')].map((i) => i.value + i.checked).join() : ''; });
  // What people see: everything except the control's own value.
  const seen = () => page.evaluate(() => document.activeElement.closest('.piece')?.innerHTML ?? '');
  for (let i = 0; i < 200; i++) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate(() => {
      for (const d of document.querySelectorAll('.piece :is(button, input, select):disabled')) d.wasDisabled = true;
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      // Marked on the element itself, because labels change as the numbers do.
      const s = getComputedStyle(e), again = !!e.wasReached;
      e.wasReached = true;
      return { again, name: nameOf(e), piece: !!e.closest('.piece'), tag: e.tagName, type: e.type, next: 'next' in e.dataset, pressed: e.getAttribute('aria-pressed') === 'true', open: e.tagName === 'SUMMARY' && !!e.closest('details')?.open, ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 };
    });
    if (!at) break;
    if (!at.piece || at.again) continue;
    reached++;
    if (!at.ring) say(`${at.name} shows no focus`);
    const before = await seen();
    if (at.type === 'range') {
      const start = await page.evaluate(() => document.activeElement.value);
      await page.keyboard.press('ArrowRight');
      let moved = (await seen()) !== before;
      if (!moved) { await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); moved = (await seen()) !== before; }
      if (!moved) say(`${at.name} does nothing`);
      await page.evaluate((v) => { const e = document.activeElement; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, start);
    } else if (at.tag === 'SUMMARY' && !at.open) {
      await page.keyboard.press('Enter');
    } else if (at.tag === 'BUTTON' && !at.pressed) {
      const was = await state();
      await page.keyboard.press('Enter');
      if ((await state()) === was) await page.evaluate(() => { document.activeElement.wasDeaf = true; });
    }
  }
  // A choice that was already made changes nothing the first time, so try those again now that the others have been used.
  while (await page.evaluate(() => { const e = [...document.querySelectorAll('.piece button')].find((b) => b.wasDeaf && !b.disabled && b.getClientRects().length); if (!e) return false; e.wasDeaf = false; e.focus(); return true; })) {
    const was = await state();
    await page.keyboard.press('Enter');
    if ((await state()) === was) say(`${await page.evaluate(() => nameOf(document.activeElement))} does nothing`);
  }
  const lost = await page.evaluate(() => [...document.querySelectorAll('.piece :is(button, input, select, a[href], summary)')]
    .filter((e) => !e.disabled && !e.wasDisabled && e.getClientRects().length && !(e.tagName !== 'SUMMARY' && e.closest('details:not([open])')) && !(e.type === 'radio' && !e.checked) && !e.wasReached).map(nameOf));
  // A Back button wakes up only after Next, which comes after it.
  for (const n of lost) if (n !== '“Back”') say(`${n} can’t be reached`);
  return reached;
}

async function look(browser, path, [width, height], pictures = true) {
  const context = await browser.newContext({ viewport: { width, height } }), page = await context.newPage(), found = [];
  const say = (f) => { if (!found.includes(f)) found.push(f); };
  page.on('pageerror', (e) => say(`script error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) say(`script error: ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400) say(`missing file: ${new URL(r.url()).pathname}`); });
  const urlOf = (p) => p === 'bad'
    ? `http://localhost:${server.address().port}/bad`
    : `http://localhost:${dev ? 4321 : server.address().port}${base}/${p && !p.includes('.') ? `${p}/` : p}`;
  const open = async () => { await page.goto(urlOf(path)); await page.evaluate(() => document.fonts.ready); };
  // Chrome now and then stalls on a picture, so each gets a second try.
  const picture = async (path) => { const take = () => page.screenshot({ path, fullPage: true, timeout: 8000 }); await take().catch(take); };
  const file = join(out, `${path.replaceAll('/', '-').replace(/\.html$/, '') || 'home'}-${width}`);
  await open();
  for (const f of await page.evaluate(faults)) say(f);
  if (pictures) await picture(`${file}.png`);
  let controls = 0, states = 0;
  if (await page.locator('.piece').count()) {
    controls = await keyboard(page, say);
    await open();
    const s = await page.evaluate(sweep, faults.toString());
    states = s.states;
    for (const [f, where] of s.found) say(`${f} (${where})`);
    if (pictures) {
      await open();
      await page.evaluate(() => { for (const b of document.querySelectorAll('[data-reveal]')) b.click(); });
      await picture(`${file}-open.png`);
    }
  }
  await context.close();
  return { path, width, found, controls, states };
}

const scan = (dir = '') => readdirSync(join(dist, dir), { withFileTypes: true }).flatMap((e) => {
  if (e.isDirectory()) return scan(join(dir, e.name));
  if (e.name === 'index.html') return [dir];
  if (!dir && e.name === '404.html') return ['404.html'];
  return [];
});
if (!process.argv.includes('--dev') && !existsSync(dist)) { console.error('dist/ is missing: run npm run build'); process.exit(2); }
const dev = process.argv.includes('--dev'), asked = process.argv.slice(2).filter((a) => a !== '--dev').map((a) => (a === '404' ? '404.html' : a));
if (dev && !asked.length) { console.error('--dev needs the names of the pages'); process.exit(2); }
const available = dev ? [] : scan();
const pages = dev ? asked : available.filter((p) => !asked.length || asked.includes(p));
const unknown = asked.filter((p) => !pages.includes(p));
if (unknown.length) { console.error(`no such page: ${unknown.join(', ')}`); process.exit(2); }

const began = Date.now();
if (!asked.length) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
await new Promise((done) => server.listen(0, 'localhost', done));
let browser, failed = false;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const bad = (await look(browser, 'bad', WIDTHS[0], false)).found, missed = PLANTED.filter((p) => !bad.some((f) => f.includes(p)));
  if (missed.length) { console.error(`The check is broken. It missed: ${missed.join('; ')}\nIt found: ${bad.join('; ')}`); process.exitCode = 1; }
  const queue = pages.flatMap((p) => WIDTHS.map((w) => [p, w])), results = [];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (queue.length) { const [p, w] = queue.shift(); results.push(await look(browser, p, w)); } }));
  results.sort((a, b) => a.path.localeCompare(b.path) || a.width - b.width);
  for (const r of results) {
    if (r.found.length) failed = true;
    if (r.found.length || r.controls) console.log(`${r.found.length ? 'FAIL' : 'ok  '} /${r.path} at ${r.width}: ${r.controls} controls by keyboard, ${r.states} settings${r.found.map((f) => `\n       ${f}`).join('')}`);
  }
  console.log(`${results.length} views of ${pages.length} pages, ${results.filter((r) => r.found.length).length} with faults, ${((Date.now() - began) / 1000).toFixed(0)} s. Pictures: tmp_files/look/`);
  if (failed) process.exitCode = 1;
} finally {
  await browser?.close();
  server.close();
}
