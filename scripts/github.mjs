import assert from 'node:assert/strict';

const api = 'https://api.github.com';
const dayMs = 86400000;
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const integer = n => Number.isSafeInteger(n) && n >= 0;

async function request(url, options = {}) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(30000), redirect: 'error', ...options
  });
  if (!response.ok) throw new Error('GitHub request failed (HTTP ' + response.status + ')');
  return response;
}

// The token is sent only to the GraphQL endpoint, never to image or web hosts.
const query = `query Profile($login:String!, $from:DateTime!, $to:DateTime!, $after:String) {
  user(login:$login) {
    login avatarUrl(size:224)
    followers { totalCount }
    contributionsCollection(from:$from, to:$to) {
      contributionCalendar {
        weeks { contributionDays { date contributionCount } }
      }
    }
    repositories(first:100, after:$after, privacy:PUBLIC, ownerAffiliations:[OWNER]) {
      totalCount
      pageInfo { hasNextPage endCursor }
      nodes {
        name isFork isPrivate stargazerCount
        owner { login }
        languages(first:100) {
          pageInfo { hasNextPage }
          edges { size node { name } }
        }
      }
    }
  }
}`;

async function graphql(login, from, to) {
  const token = process.env.GITHUB_TOKEN;
  assert(token, 'Set GITHUB_TOKEN in the environment or run npm run refresh:public');
  const repos = [];
  let user, after = null;
  do {
    const result = await (await request(api + '/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ query, variables: { login, from, to, after } })
    })).json();
    // Never print API bodies, auth headers, or partial data on failure.
    assert(!result.errors && result.data?.user, 'Incomplete GitHub GraphQL result');
    user = result.data.user;
    const { nodes, pageInfo } = user.repositories;
    for (const r of nodes) {
      assert(r.isPrivate === false && r.owner.login === user.login, 'Expected an owned public repository');
      const languages = r.isFork ? {} : r.languages.pageInfo.hasNextPage
        ? await publicLanguages(login, r.name)
        : Object.fromEntries(r.languages.edges.map(e => [e.node.name, e.size]));
      repos.push({ name: r.name, stars: r.stargazerCount, languages });
    }
    after = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  } while (after);
  assert.equal(repos.length, user.repositories.totalCount);
  const days = user.contributionsCollection.contributionCalendar.weeks
    .flatMap(w => w.contributionDays.map(d => [d.date, d.contributionCount]));
  return { login: user.login, avatar: user.avatarUrl, followers: user.followers.totalCount, repos, days };
}

// A signed-out local build uses GitHub's own calendar, matching each cell to
// its English accessibility label by ID. Never infer a count from the color.
export function parseCalendar(html) {
  const amounts = new Map();
  for (const [, id, count] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi)) {
    amounts.set(id, count === 'No' ? 0 : Number(count.replaceAll(',', '')));
  }
  const days = [];
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/data-date="([^"]+)"/)[1];
    const id = cell.match(/\bid="([^"]+)"/)?.[1];
    assert(amounts.has(id), 'Missing contribution count on ' + date);
    days.push([date, amounts.get(id)]);
  }
  return days;
}

async function publicLanguages(login, name) {
  return (await request(api + '/repos/' + login + '/' + encodeURIComponent(name) + '/languages')).json();
}

async function signedOut(login) {
  const root = api + '/users/' + login;
  const user = await (await request(root)).json();
  const calendar = await request('https://github.com/users/' + login + '/contributions', {
    headers: { 'Accept-Language': 'en-US' }
  });
  const days = parseCalendar(await calendar.text());
  const repos = [];
  for (let page = 1; repos.length < user.public_repos; page++) {
    const list = await (await request(root + '/repos?type=owner&per_page=100&page=' + page)).json();
    assert(list.length, 'Incomplete public repository list');
    for (const r of list) {
      assert(r.private === false && r.owner.login === user.login);
      repos.push({ name: r.name, stars: r.stargazers_count,
        languages: r.fork ? {} : await publicLanguages(login, r.name) });
    }
  }
  assert.equal(repos.length, user.public_repos);
  return { login: user.login, avatar: user.avatar_url, followers: user.followers, repos, days };
}

export function validate(data) {
  assert.match(data.login, /^[a-z0-9-]+$/i);
  assert(integer(data.followers) && integer(data.stars) && integer(data.repositories));
  assert.equal(data.days.length, 365);
  const end = Date.parse(data.asOf);
  data.days.forEach(([date, count], i) => {
    assert.equal(date, iso(end - (364 - i) * dayMs), 'Missing or duplicate calendar date near ' + date);
    assert(integer(count), 'Invalid count for ' + date);
  });
  assert(data.languages.every(([name, bytes]) => name && integer(bytes) && bytes > 0));
  assert(data.publicProjects.every(name => /^[a-z0-9_.-]+$/i.test(name)));
}

export function summarize(source, config, asOf) {
  assert.equal(source.login, config.login);
  const start = iso(Date.parse(asOf) - 364 * dayMs);
  const languages = new Map();
  const names = new Set();
  let stars = 0;
  for (const repo of source.repos) {
    assert(integer(repo.stars) && !names.has(repo.name));
    names.add(repo.name);
    stars += repo.stars;
    for (const [name, bytes] of Object.entries(repo.languages)) {
      assert(integer(bytes));
      if (bytes) languages.set(name, (languages.get(name) ?? 0) + bytes);
    }
  }
  const data = {
    login: source.login, asOf, followers: source.followers, repositories: names.size, stars,
    publicProjects: [...names].filter(name => config.projects.some(p =>
      p.repository.toLowerCase() === name.toLowerCase())),
    languages: [...languages].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    days: source.days.filter(([date]) => date >= start && date <= asOf)
      .sort(([a], [b]) => a.localeCompare(b))
  };
  validate(data);
  return data;
}

export async function refresh(config, mode) {
  assert.match(config.login, /^[a-z0-9-]+$/i);
  const now = new Date();
  const from = iso(now - 364 * dayMs) + 'T00:00:00Z';
  const source = mode === '--graphql'
    ? await graphql(config.login, from, now.toISOString()) : await signedOut(config.login);
  const data = summarize(source, config, iso(now));
  const url = new URL(source.avatar);
  assert.equal(url.origin, 'https://avatars.githubusercontent.com');
  url.searchParams.set('s', '224');
  const response = await request(url);
  const type = response.headers.get('content-type');
  assert(['image/jpeg', 'image/png', 'image/webp'].includes(type));
  const avatar = Buffer.from(await response.arrayBuffer());
  assert(avatar.length > 0 && avatar.length < 500000);
  return { data, avatar: 'data:' + type + ';base64,' + avatar.toString('base64') };
}
