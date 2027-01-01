import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { refresh } from './github.mjs';
import { dir, render, updateReadme } from './render.mjs';
import { totals } from './city.mjs';

const mode = process.argv[2];
assert([undefined, '--graphql', '--public'].includes(mode), 'Unknown refresh mode');
const json = async path => JSON.parse(await readFile(path, 'utf8'));
const config = await json('profile.json');
const snapshotFile = dir + '/snapshot.json';
const snapshot = mode ? await refresh(config, mode) : await json(snapshotFile);
const { files, section } = render(config, snapshot);
const old = await readFile('README.md','utf8');
files.set('README.md', updateReadme(old,section));
if (mode) files.set(snapshotFile,JSON.stringify(snapshot,null,2)+'\n');

// Fetch, validate and render everything before replacing any checked-in assets.
await mkdir(dir,{ recursive:true });
for (const [path, contents] of files) await writeFile(path,contents);
const { data } = snapshot;
const { active, contributions } = totals(data.days);
console.log(`${data.login} · ${data.asOf} · ${contributions} contributions across ${active} active days`);
