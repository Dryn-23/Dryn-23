import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { start, end } from './render.mjs';

// Only submit the public-facing block to GitHub's non-publishing GFM renderer.
const { login } = JSON.parse(await readFile('profile.json','utf8'));
const source = await readFile('README.md','utf8');
const text = source.split(start)[1].split(end)[0];
const response = await fetch('https://api.github.com/markdown', {
  method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
  headers: { 'Content-Type': 'application/json', Accept: 'application/vnd.github+json' },
  body: JSON.stringify({ text, mode: 'gfm', context: login+'/'+login })
});
assert(response.ok, 'GitHub Markdown API HTTP ' + response.status);
const html = await response.text();
for (const attr of ['src','srcset','href','media','alt']) {
  const items = [...text.matchAll(new RegExp(' '+attr+'="[^"]+"','g'))];
  assert(items.length > 0);
  for (const [item] of items) assert(html.includes(item), 'GitHub removed or changed ' + item);
}
const count = (html.match(/<picture>/g) ?? []).length;
assert.equal(count, text.match(/<picture>/g).length);
assert.equal(html.match(/<img [^>]*width="100%"/g)?.length, count);
console.log('GitHub GFM preserved ' + count + ' responsive images and all specified links.');
