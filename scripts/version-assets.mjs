// Run before publishing. The same HTML works on GitHub Pages and from file://.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const check = process.argv.includes('--check');

function version(files) {
  const hash = createHash('sha256');
  for (const file of files) hash.update(readFileSync(file));
  return hash.digest('hex').slice(0, 12);
}

// All gallery entries share the initial screenshot's query string in main.js.
const gallery = join(root, 'screenshots');
const galleryVersion = version(readdirSync(gallery).filter(name => /\.(png|webp)$/.test(name))
  .sort().map(name => join(gallery, name)));

for (const name of ['index.html', 'privacy/index.html']) {
  const page = join(root, name);
  const html = readFileSync(page, 'utf8');
  const updated = html.replace(/(src|href)="([\w./-]+\.(?:css|js|png|svg|webp|ico))(?:\?v=[\da-f]+)?"/g,
    (_, attribute, url) => {
      const file = resolve(dirname(page), url);
      const id = dirname(file) === gallery ? galleryVersion : version([file]);
      return `${attribute}="${url}?v=${id}"`;
    });

  if (html === updated) continue;
  if (check) {
    console.error(`Stale URLs in ${name}. Run node scripts/version-assets.mjs before publishing.`);
    process.exitCode = 1;
  } else {
    writeFileSync(page, updated);
    console.log(`Updated asset URLs in ${name}`);
  }
}
