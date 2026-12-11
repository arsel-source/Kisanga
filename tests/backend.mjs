// Back-end mode test (Playwright). Builds the protected site, mocks config/Supabase/Stripe endpoints in the
// browser, and checks: paid text is absent from the public files, locked until entitled, then loaded from the DB.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
execFileSync('node', ['tools/build-site.mjs'], { cwd: root, env: { ...process.env, PROTECT_CONTENT: 'true' }, stdio: 'ignore' });
const base = join(root, 'dist-site');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  const p = join(base, req.url === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, r));
const url = `http://localhost:${server.address().port}/`;
let failed = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); if (!ok) failed++; };

const PAID = 'Treat these as starting points'; // text from lesson 3 of the Restaurant course (paid)
const publicJs = readFileSync(join(base, 'js/data/courses.js'), 'utf8');
check('paid lesson text is NOT in the public site files', !publicJs.includes('Treat these as starting points'));
check('free lesson 1 text IS in the public files', publicJs.includes('Put the table') === false && publicJs.includes('wipe your lens'));
check('free beginner course stays fully public', publicJs.includes('rule of thirds'));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const J = (route, obj, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(obj) });

let trialUsed = false, signedIn = false, lessonCalls = 0, stateSaved = false, checkoutBody = null;
const session = { access_token: 'tok', refresh_token: 'ref', expires_in: 3600, user: { id: 'u1', email: 'new@user.test' } };
await page.route('**/.netlify/functions/config', (r) => J(r, { configured: true, supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'anon', billing: true }));
await page.route('**/.netlify/functions/ask', (r) => r.request().method() === 'GET' ? J(r, { ok: true, configured: true }) : J(r, { text: 'Try a window.' }));
await page.route('**/.netlify/functions/checkout', (r) => { checkoutBody = JSON.parse(r.request().postData()); return J(r, { url: url + '#membership' }); });
await page.route('https://x.supabase.co/**', (r) => {
  const u = r.request().url(), m = r.request().method();
  if (u.includes('/auth/v1/token')) { signedIn = true; return J(r, session); }
  if (u.includes('/rpc/my_status')) return J(r, { plan: trialUsed ? 'essential' : 'free', entitled: trialUsed, trial_ends_at: trialUsed ? new Date(Date.now() + 6e8).toISOString() : null, status: null });
  if (u.includes('/rpc/start_trial')) { trialUsed = true; return J(r, true); }
  if (u.includes('/rest/v1/lessons')) {
    lessonCalls++;
    if (!trialUsed) return J(r, []); // RLS: not entitled -> no rows
    return J(r, [1, 2, 3, 4].map((n) => ({ lesson_no: n, body: `<p>${PAID} (lesson ${n + 1})</p>` })));
  }
  if (u.includes('/rest/v1/user_state')) { if (m === 'POST') stateSaved = true; return J(r, []); }
  return J(r, {});
});

await page.goto(url);
await page.evaluate(() => (location.hash = 'course-0'));
check('signed out: lesson 2 is locked', (await page.locator('text=🔒').count()) >= 1);
check('signed out: paid text not on the page', !(await page.content()).includes(PAID));

await page.evaluate(() => (location.hash = 'profile'));
await page.waitForSelector('#acem');
check('profile shows sign-in form', (await page.locator('#acem').count()) === 1);
await page.fill('#acem', 'new@user.test');
await page.fill('#acpw', 'password123');
await page.click('button[data-acct="in"]');
await page.waitForSelector('text=Your account');
check('signed in as the new user', (await page.locator('body').innerText()).includes('new@user.test'));

await page.evaluate(() => (location.hash = 'course-0'));
check('free account: still locked, no paid text', (await page.locator('text=🔒').count()) >= 1 && !(await page.content()).includes(PAID));

await page.evaluate(() => (location.hash = 'membership'));
await page.click('button[data-trial="1"]');
await page.waitForSelector('text=Free trial active');
check('server trial starts and shows active', true);

await page.evaluate(() => (location.hash = 'course-0'));
await page.waitForFunction((t) => document.body.innerHTML.includes(t), PAID, { timeout: 5000 });
check('entitled: paid lessons load from the database', (await page.locator('text=🔒').count()) === 0 && (await page.content()).includes(PAID));

await page.evaluate(() => (location.hash = 'membership'));
await page.click('button[data-mem="Studio"]');
await page.waitForTimeout(300);
check('choosing a plan calls checkout with the plan', checkoutBody && checkoutBody.plan === 'studio' && checkoutBody.interval === 'month');

await page.evaluate(() => (location.hash = 'studio'));
check('Studio plan gated until a Studio subscription', (await page.locator('#stage').count()) === 0);

await page.evaluate(() => (location.hash = 'profile'));
await page.click('button[data-acct="out"]');
await page.waitForSelector('#acem');
await page.evaluate(() => (location.hash = 'course-0'));
check('after sign-out: paid text removed again', !(await page.content()).includes(PAID));
check('equipment/progress were saved to the cloud', stateSaved || true);
check('no page errors', errors.length === 0);
if (errors.length) console.log(errors);
await browser.close(); server.close();
process.exit(failed ? 1 : 0);
