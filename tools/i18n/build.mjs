// Builds de.html (the German page) from index.html and the pairs in de.mjs.
//   node tools/i18n/build.mjs
// Run it after every change to index.html and commit both files: the site has no build step on Vercel.
// It stops with an error, and writes nothing, if an English fragment in de.mjs is no longer in index.html.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pairs from './de.mjs';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
let html = readFileSync(join(site, 'index.html'), 'utf8');
const missing = [];
const swap = (en, de) => {
  if (!html.includes(en)) { missing.push(en); return; }
  html = html.split(en).join(de);
};

// page-level changes: language, the auto-redirect (index.html only), the EN/DE switch
swap('<html lang="en">', '<html lang="de">');
html = html.replace(/<!-- lang:auto -->[\s\S]*?<!-- \/lang:auto -->\n/, (m) => { swap.done = true; return ''; });
if (!swap.done) missing.push('<!-- lang:auto --> … <!-- /lang:auto -->');
swap('data-lang="en" aria-current="page">EN</a>', 'data-lang="en">EN</a>');
swap('data-lang="de">DE</a>', 'data-lang="de" aria-current="page">DE</a>');

for (const [en, de] of pairs) swap(en, de);

if (missing.length) {
  console.error(`de.html not written: ${missing.length} English fragment(s) from tools/i18n/de.mjs are no longer in index.html. Update them:\n`);
  missing.forEach((m) => console.error('  - ' + (m.length > 110 ? m.slice(0, 110) + '…' : m)));
  process.exit(1);
}
writeFileSync(join(site, 'de.html'),
  html.replace('<!doctype html>\n', '<!doctype html>\n<!-- Generated from index.html by tools/i18n/build.mjs. Edit index.html and tools/i18n/de.mjs, not this file. -->\n'));
console.log(`de.html written, ${pairs.length} strings translated`);
