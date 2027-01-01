import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCalendar, refresh, summarize, validate } from '../scripts/github.mjs';
import { layout, totals } from '../scripts/city.mjs';
import { breakdown } from '../scripts/profile.mjs';
import { dir, render, updateReadme, start, end } from '../scripts/render.mjs';

const read = path => readFileSync(path,'utf8').replaceAll('\r\n','\n');
const config = JSON.parse(read('profile.json'));
const snapshot = JSON.parse(read(dir+'/snapshot.json'));
const { data } = snapshot;
const { files, section } = render(config,snapshot);

test('saved profile, preview and README are reproducible from public data', () => {
  for (const [name, content] of files) {
    assert.equal(content === read(name),true,name+' is stale, run npm run render');
  }
  const readme = read('README.md');
  assert.equal(updateReadme(readme,section),readme);
  assert(files.get('preview.html').includes(section));
  assert.equal((section.match(/<picture>/g) ?? []).length, 4 + config.projects.length);
  for (const [attr] of section.matchAll(/(?:src|srcset)="[^"]+"/g)) {
    const file = attr.split('"')[1].slice(2).split('#')[0];
    assert(files.has(file),file);
  }
  assert.doesNotMatch(section,/<script|javascript:|<iframe/i);
});

test('one correctly scaled lot per date in both SVGs, even across year boundaries', () => {
  const counts = new Map(data.days);
  const summary = totals(data.days);
  for (const suffix of ['', '-mobile']) {
    const svg = files.get(dir+'/city'+suffix+'.svg');
    const lots = [...svg.matchAll(/data-date="([^"]+)" data-count="(\d+)" data-height="([\d.]+)"/g)];
    assert.equal(lots.length,365);
    assert.equal(new Set(lots.map(m=>m[1])).size,365);
    const heights = new Map();
    for (const [,day,count,h] of lots) {
      assert.equal(counts.get(day), Number(count));
      if (heights.has(+count)) assert.equal(heights.get(+count),+h);
      heights.set(+count,+h);
    }
    const ordered = [...heights].sort((a,b) => a[0]-b[0]);
    assert(ordered.every(([, h],i) => !i || h > ordered[i-1][1]));
    assert(svg.includes(summary.contributions.toLocaleString('en-US')+' contributions'));
  }
  const peaks = layout(data.days.map(([d])=>[d,1000]));
  assert(peaks.every(b=>b.y-b.height>30 && b.x>20 && b.x<1020));
  assert(layout(data.days.map(([d])=>[d,0])).every(b=>b.height===3 && b.tier===0));
});

test('every SVG has local references, accessible text and both motion safeguards', () => {
  for (const [file, svg] of files) {
    if (!file.endsWith('.svg')) continue;
    assert.match(svg,/role="img" aria-labelledby="title"/);
    assert.match(svg,/<title id="title">[^<]+<\/title>/);
    assert.match(svg,/prefers-reduced-motion:reduce/);
    assert.match(svg,/#still:target \*\{animation:none!important\}/);
    assert.match(svg,/animation:/);
    assert.doesNotMatch(svg, /<script|<foreignObject|onload=|javascript:|\bNaN\b|undefined|Infinity|@import|href="https?:/i);
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size);
    for (const [,id] of svg.matchAll(/(?:href="#|url\(#)([\w-]+)/g)) assert(ids.includes(id),file+' #'+id);
  }
  assert.equal((section.match(/\.svg#still/g) ?? []).length, 2*(4+config.projects.length));
});

test('calendar parser joins labels by ID and rejects missing or partial dates', () => {
  const cells = '<td data-date="2025-12-31" id="a"></td><td id="b" data-date="2026-01-01"></td>';
  const labels = '<tool-tip for="b">1 contribution on Jan 1</tool-tip><tool-tip for="a">No contributions on Dec 31</tool-tip>';
  assert.deepEqual(parseCalendar(cells+labels),[['2025-12-31',0],['2026-01-01',1]]);
  assert.throws(()=>parseCalendar(cells));
  assert.throws(()=>validate({...data,days:data.days.slice(1)}));
  for (const invalid of [data.days[1], [data.days[0][0],-1], [data.days[0][0],null]]) {
    assert.throws(()=>validate({...data,days:[invalid,...data.days.slice(1)]}));
  }
});

test('repository aggregation and language shares count bytes, with an explicit empty case', () => {
  const source = { login:config.login, days:data.days, followers:0,
    repos:[{name:'a',stars:1,languages:{JS:20,HTML:20}},{name:'b',stars:2,languages:{JS:60}}] };
  const result = summarize(source,config,data.asOf);
  assert.equal(result.stars,3);
  assert.equal(result.repositories,2);
  assert.deepEqual(breakdown(result,config),[['JS','80.0%',.8],['HTML','20.0%',.2]]);
  assert.deepEqual(breakdown({...data,languages:[]},config),config.projectLanguages);
  assert.equal(breakdown({languages:['a','b','c','d','e'].map(n=>[n,1])},config)[3][1],'40.0%');
});

test('no links to nonpublic projects, and README edits outside markers survive', () => {
  const slug = config.projects[0].repository;
  const withPublic = render(config,{ ...snapshot, data:{...data,publicProjects:[slug]} }).section;
  assert(withPublic.includes('href="https://github.com/'+config.login+'/'+slug+'"'));
  const privateCards = render(config,{ ...snapshot, data:{...data,publicProjects:[]} }).section;
  for (const p of config.projects) assert(!privateCards.includes('/'+p.repository+'"'));
  assert.equal(privateCards.match(/Private Project/g).length,config.projects.length);
  const old = 'custom\n'+start+'\nold\n'+end+'\nfooter';
  assert.equal(updateReadme(old,'new'),old.replace('old','\nnew\n'));
  const crlf = old.replaceAll('\n','\r\n');
  assert.equal(updateReadme(crlf,'new'),crlf.replace('old','\r\nnew\r\n'));
  assert.throws(()=>updateReadme('unmanaged',section));
});

test('GraphQL uses cursor pagination, excludes fork bytes and never sends auth to the avatar host', async t => {
  const saved = process.env.GITHUB_TOKEN;
  process.env.GITHUB_TOKEN = 'test-only';
  t.after(()=>{
    if (saved === undefined) delete process.env.GITHUB_TOKEN;
    else process.env.GITHUB_TOKEN = saved;
  });
  let calls = 0;
  t.mock.method(globalThis,'fetch',async (url, options) => {
    if (String(url).startsWith('https://avatars.githubusercontent.com/')) {
      assert(!options.headers?.Authorization);
      return new Response(Buffer.from(snapshot.avatar.split(',')[1],'base64'), {headers:{'content-type':'image/jpeg'}});
    }
    assert.equal(url,'https://api.github.com/graphql');
    assert.equal(options.headers.Authorization,'Bearer test-only');
    const { query, variables } = JSON.parse(options.body);
    assert.match(query,/privacy:PUBLIC/);
    assert.equal(variables.after, calls ? 'second' : null);
    const days = data.days.map(([,contributionCount],i)=>({
      date:new Date(Date.parse(variables.from)+i*86400000).toISOString().slice(0,10),contributionCount
    }));
    const repo = {name:'r'+calls,owner:{login:config.login},isPrivate:false,isFork:!!calls,
      stargazerCount:1,languages:{edges:[{size:17,node:{name:'JS'}}],pageInfo:{hasNextPage:false}}};
    calls++;
    return Response.json({data:{user:{login:config.login,followers:{totalCount:1},
      avatarUrl:'https://avatars.githubusercontent.com/u/1',
      contributionsCollection:{contributionCalendar:{weeks:[{contributionDays:days}]}},
      repositories:{totalCount:2,nodes:[repo],pageInfo:{hasNextPage:calls===1,endCursor:'second'}}}}});
  });
  const result = await refresh(config,'--graphql');
  assert.equal(calls,2);
  assert.equal(result.data.stars,2);
  assert.deepEqual(result.data.languages,[['JS',17]]);
  assert(!JSON.stringify(result).includes('test-only'));
});
