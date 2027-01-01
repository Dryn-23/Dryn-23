import assert from 'node:assert/strict';
import { validate } from './github.mjs';
import { city } from './city.mjs';
import { header, stats, divider } from './profile.mjs';
import { project } from './projects.mjs';
import { esc } from './svg.mjs';

export const dir = 'assets/night-city';
export const start = '<!-- night-city:start -->', end = '<!-- night-city:end -->';

export function updateReadme(old, section) {
  const parts = old.split(start);
  assert.equal(parts.length, 2, 'Expected one night-city:start marker in README.md');
  const tail = parts[1].split(end);
  assert.equal(tail.length, 2, 'Expected one matching night-city:end marker in README.md');
  const newline = old.includes('\r\n') ? '\r\n' : '\n';
  const generated = ('\n\n' + section + '\n\n').replaceAll('\n',newline);
  return parts[0] + start + generated + end + tail[1];
}

export function render(config, { data, avatar }) {
  validate(data);
  assert.equal(config.login, data.login, 'Refresh data after changing the GitHub username');
  assert.match(avatar, /^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/);
  const profile = 'https://github.com/' + config.login;
  const files = new Map();
  const panels = [];
  function panel(id, make, url) {
    assert.match(id, /^[a-z-]+$/);
    const src = './' + dir + '/' + id;
    const desktop = make(false);
    const title = desktop.match(/<title id="title">([^<]+)<\/title>/)[1];
    const alt = id === 'city'
      ? title + '. One building per day. Taller buildings mean more contributions. Dark tiles mark days without contributions.'
      : title;
    files.set(dir+'/'+id+'.svg', desktop);
    files.set(dir+'/'+id+'-mobile.svg', make(true));
    // Some browsers do not pass the page's motion preference into an SVG
    // image. The fragment selects the same artwork with all animation off.
    const picture = `<picture>
  <source media="(max-width: 700px) and (prefers-reduced-motion: reduce)" srcset="${src}-mobile.svg#still">
  <source media="(prefers-reduced-motion: reduce)" srcset="${src}.svg#still">
  <source media="(max-width: 700px)" srcset="${src}-mobile.svg">
  <img width="100%" alt="${alt}" src="${src}.svg">
</picture>`;
    panels.push('<p>' + (url ? `<a href="${url}">${picture}</a>` : picture) + '</p>');
  }
  panel('header', m => header(config,avatar,m), profile);
  panel('city', m => city(data,m), profile+'?tab=overview');
  panel('activity', m => stats(data,config,m), profile+'?tab=repositories');
  panel('projects', divider);
  for (const p of config.projects) {
    const slug = data.publicProjects.find(s => s.toLowerCase() === p.repository.toLowerCase());
    const url = slug && profile + '/' + slug;
    panel(p.id, m => project(p,url,m), url);
  }
  const section = panels.join('\n\n');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(config.name)} · Night City</title>
<style>
:root {color-scheme: dark light}
body {background:#0d1117;margin:0}
main {max-width: 1012px;margin: 24px auto;padding:24px;border:1px solid #30363d;border-radius:8px}
p {margin:0 0 16px} p:last-child {margin-bottom:0}
a,picture,img {display:block;max-width:100%}
a:focus-visible {outline:3px solid #58f7fa;border-radius:18px}
@media (max-width:700px) {main{margin:0;border:none;padding:12px}p{margin-bottom:10px}}
@media (prefers-color-scheme:light) {body{background:#fff}main{border-color:#d1d9e0}}
</style>
</head>
<body>
<main aria-label="${esc(config.name)} on GitHub">
${section}
</main>
</body>
</html>
`;
  files.set('preview.html',html);
  return { files, section };
}
