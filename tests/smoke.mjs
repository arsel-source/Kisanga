// End-to-end smoke test (Playwright). Serves src/ (or dist/ with --single) on a local port,
// stubs the AI endpoint, and walks the main flows. Usage: npm test  |  npm run test:single
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const single = process.argv.includes('--single');
const base = single ? join(root, 'dist') : join(root, 'src');
const entry = single ? 'studio-protocol-single.html' : 'index.html';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  const p = join(base, req.url === '/' ? entry : decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, r));
const url = `http://localhost:${server.address().port}/`;

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC', 'base64');
let failed = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); if (!ok) failed++; };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.route('**/.netlify/functions/ask', (r) =>
  r.request().method() === 'GET'
    ? r.fulfill({ json: { ok: true, configured: true } })
    : r.fulfill({ json: { text: '• Move the subject side-on to the window.\n• Which camera do you use?' } }));

await page.goto(url);
await page.evaluate(() => { localStorage.clear(); localStorage.setItem('sp3_member', '"Studio"'); });
await page.reload();
check('home asks the question', (await page.locator('h1').first().innerText()).includes('shooting today'));
check('three main tabs', (await page.locator('#links a').count()) === 3);

await page.fill('#ask', 'My menu photos look flat under one window');
await page.click('#go');
await page.waitForSelector('#aiout .bub');
check('AI answer shown', (await page.locator('#aiout').innerText()).includes('side-on'));

await page.click('button[data-mkpath]');
await page.waitForSelector('.chk');
check('learning path has 4 steps', (await page.locator('.chk').count()) === 4);
await page.setInputFiles('#fbfile', { name: 'a.png', mimeType: 'image/png', buffer: png });
await page.click('#fbgo');
await page.waitForSelector('details');
check('photo feedback saved to history', (await page.locator('details').count()) === 1);

await page.evaluate(() => (location.hash = 'studio'));
await page.click('button[data-kind="Car"]');
await page.click('button[data-step="3"]');
check('studio renders for Car', (await page.locator('#sm').innerText()).includes('to subject'));
for (const kind of ['Food', 'Product', 'Portrait']) { await page.click(`button[data-kind="${kind}"]`); }
await page.evaluate(() => (location.hash = 'course-0'));
check('course 0 shows 5 lessons', (await page.locator('details, .box.soft').count()) >= 5);

await page.evaluate(() => (location.hash = 'learn'));
check('Learn shows 11 written courses', (await page.locator('#res > .grid > a.card').count()) === 11);
await page.evaluate(() => (location.hash = 'course-15'));
check('beginner course has 6 lessons', (await page.locator('.page details > summary').count()) >= 6);
await page.evaluate(() => (location.hash = 'course-16'));
check('program has 14 day lessons', (await page.locator('.page details > summary').count()) === 14);
check('program labels days', (await page.locator('.page details > summary').first().innerText()).startsWith('Day 1:'));
await page.evaluate(() => (location.hash = 'glossary'));
await page.fill('#gq', 'gimbal');
check('glossary search works', (await page.locator('#gl .box').count()) === 1);
await page.reload();
await page.evaluate(() => (location.hash = 'shoot'));
check('home has subject chips', (await page.locator('button[data-ex]').count()) >= 4);
check('home has Start here link', (await page.locator('button[data-ex]:has-text("new")').count()) >= 1);
await page.evaluate(() => (location.hash = 'course-4'));
check('course 4 has 5 lessons', (await page.locator('.page details > summary').count()) >= 5);
await page.click('summary:has-text("2. Lighting a flat-lay")');
await page.click('button[data-vsopen="Product:2"]');
await page.waitForSelector('#stage');
check('lesson opens Virtual Studio in Product mode', (await page.locator('button[data-kind="Product"]:not(.sec)').count()) === 1);
await page.evaluate(() => (location.hash = 'course-1'));
check('video course opens with S-Log3 lesson', (await page.locator('.page details > summary').first().innerText()).includes('S-Log3'));
await page.evaluate(() => (location.hash = 'course-5'));
check('course 5 has 5 lessons', (await page.locator('.page details > summary').count()) >= 5);

// --- Free tier: a fresh visitor with no plan ---
await page.evaluate(() => { localStorage.clear(); });
await page.reload();
await page.evaluate(() => (location.hash = 'course-15'));
check('beginner course: all 6 lessons free and open', (await page.locator('.page details > summary').count()) >= 6 && (await page.locator('text=🔒').count()) === 0);
await page.evaluate(() => (location.hash = 'course-4'));
check('paid course: lessons 2+ locked with a plans link', (await page.locator('text=🔒').count()) >= 4 && (await page.locator('a[href="#membership"]').count()) >= 1);
await page.evaluate(() => (location.hash = 'course-16'));
check('program: day 1 open, days 2-14 locked', (await page.locator('.page details > summary').count()) === 1 && (await page.locator('text=🔒').count()) === 13);
check('no free-preview shortcut for visitors', (await page.locator('button[data-trial]').count()) === 0);
await page.evaluate(() => (location.hash = 'membership'));
check('plans show Coming soon, not Preview', (await page.locator('button:has-text("Preview this plan")').count()) === 0 && (await page.locator('button:has-text("Coming soon")').count()) === 3);
await page.evaluate(() => { localStorage.setItem('sp3_aiday', JSON.stringify({ d: new Date().toDateString(), n: 5 })); });
await page.evaluate(() => (location.hash = 'shoot'));
await page.reload();
await page.fill('#ask', 'My coffee photos look dull');
await page.click('#go');
await page.waitForSelector('#aiout .bub');
check('after 5 free questions: upgrade message, no AI call', (await page.locator('#aiout').innerText()).includes('free questions'));
await page.evaluate(() => { localStorage.clear(); });
await page.evaluate(() => (location.hash = 'course-15'));
await page.reload();
await page.evaluate(() => document.querySelectorAll('[data-dn]').forEach((b) => b.click()));
await page.reload();
check('finish screen after the beginner course', (await page.content()).includes('You finished the basics'));

check('no page errors', errors.length === 0);
if (errors.length) console.log(errors.join('\n'));
await browser.close(); server.close();
process.exit(failed ? 1 : 0);
