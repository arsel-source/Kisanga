// Bundles src/ into ONE self-contained HTML file (CSS, scripts and images inlined).
// Used to publish the page as a Claude artifact or to email/preview a single file.
// Usage: node tools/build-single.mjs   ->   dist/studio-protocol-single.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
let html = readFileSync(join(src, 'index.html'), 'utf8');

// 1) Inline the stylesheet, turning url(../assets/...) images into data URIs.
html = html.replace(/<link rel="stylesheet" href="([^"]+)"\s*\/?>/, (_, href) => {
  const cssPath = join(src, href);
  const css = readFileSync(cssPath, 'utf8').replace(/url\("?([^")]+\.(?:jpe?g|png|webp|gif))"?\)/g, (m, p) => {
    const file = join(dirname(cssPath), p);
    const type = /png$/i.test(p) ? 'image/png' : /webp$/i.test(p) ? 'image/webp' : /gif$/i.test(p) ? 'image/gif' : 'image/jpeg';
    return `url("data:${type};base64,${readFileSync(file).toString('base64')}")`;
  });
  return `<style>\n${css}\n</style>`;
});

// 2) Replace all <script src> tags with a single inline script (order preserved).
const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const code = files.map((f) => `/* ---- ${f} ---- */\n${readFileSync(join(src, f), 'utf8')}`).join('\n');
if (/<\/script>/i.test(code)) throw new Error('A source file contains "</script>"; it cannot be inlined.');
// A replacer function is required: with a plain string, "$&"-style sequences inside the code would be expanded.
html = html
  .replace(/\s*<script src="[^"]+"><\/script>/g, '')
  .replace('</body>', () => `    <script>\n${code}\n    </script>\n  </body>`);

mkdirSync(join(root, 'dist'), { recursive: true });
const out = join(root, 'dist', 'studio-protocol-single.html');
writeFileSync(out, html);
console.log(`Wrote ${out} (${(html.length / 1024).toFixed(0)} KB, ${files.length} scripts inlined)`);
