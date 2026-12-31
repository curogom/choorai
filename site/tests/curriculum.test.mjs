import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const read = file => readFileSync('src/' + file, 'utf8');
const example = name => read('data/practice/' + name + '.txt');

test('both lesson servers provide the shared project list and restrict writes to practice mode', () => {
  for (const name of ['main.py', 'index.mjs']) {
    const server = example(name);
    const [defaults, practice] = server.split(/if .*LOCAL_PRACTICE/);
    assert.match(defaults, /\/api\/v1\/projects/);
    assert.match(defaults, /items.*total/);
    assert.doesNotMatch(defaults, /app\.(post|delete)\(/);
    assert.match(practice, /app\.post\(/);
    assert.match(practice, /app\.delete\(/);
    assert.doesNotMatch(server, /\/todos/);
  }
});

test('neither starter shows the previous list as a fresh API result while loading or on failure', () => {
  const react = example('App.tsx');
  const vue = example('App.vue');
  assert.match(react, /<ul hidden=\{!!status\}>/);
  assert.match(vue, /<ul :hidden="!!status">/);
  assert.match(react, /current === submitted \? '' : current/);
  assert.match(vue, /name.value === submitted/);
  for (const app of [react, vue]) {
    assert.match(app, /role="status"/);
    assert.match(app, /<label (?:htmlFor|for)="project-name"[^>]*>Name<\/label>/);
    assert.match(app, /<input id="project-name"/);
    assert.match(app, /recoveryHint\(error\)/);
  }
});

const compile = source => ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;

const remote = compile(example('remote.ts')
  .replace("import { QueryClient } from '@tanstack/query-core'", 'class QueryClient { fetchQuery(o) { return o.queryFn() } }')
  .replaceAll('import.meta.env', 'env'));

function client(env, reply = null) {
  const fixture = 'const env = ' + JSON.stringify(env) + '; const reply = ' + JSON.stringify(reply) + ';';
  const stub = 'const fetch = async url => reply ? new Response(reply.body, {status: reply.status})'
    + ' : Response.json({items:[{id:1, name:"Demo", description:url}],total:1});';
  return import('data:text/javascript,' + encodeURIComponent(fixture + stub + remote));
}

test('the local project client accepts changes and the production client never falls back to localhost', async () => {
  const local = await import('data:text/javascript,' + encodeURIComponent(compile(example('local.ts'))));
  await local.add('Synthetic');
  const rows = await local.load();
  assert.equal(rows.length, 2);
  await local.remove(rows[1].id);
  assert.equal((await local.load()).length, 1);

  assert.match(local.recoveryHint(new Error('private')), /Reload/);
  const screen = await client({ DEV: false });
  assert.equal(screen.editable, false);
  await assert.rejects(screen.load(), /Check API URL.*VITE_API_URL/);
  const published = await client({ DEV: false, VITE_API_URL: 'https://example.org' });
  assert.equal((await published.load())[0].description, 'https://example.org/api/v1/projects');
  const dev = await client({ DEV: true });
  assert.equal((await dev.load())[0].description, 'http://127.0.0.1:8000/api/v1/projects');
});

test('the practice client rejects invalid rows before either framework renders them', async () => {
  const env = { DEV: true };
  const row = { id: 1, name: 'Demo', description: 'First project' };
  for (const item of [null, {}, { ...row, id: '1' }, { ...row, name: [] }, { ...row, description: {} }]) {
    const body = JSON.stringify({ items: [row, item], total: 2 });
    const app = await client(env, { status: 200, body });
    await assert.rejects(app.load(), /Unexpected project list/);
  }
  for (const invalid of [null, {}, { items: {}, total: 0 }, { items: [row], total: 0 }]) {
    const app = await client(env, { status: 200, body: JSON.stringify(invalid) });
    await assert.rejects(app.load(), /Unexpected project list/);
  }
  const empty = await client(env, { status: 200, body: '{"items":[],"total":0}' });
  assert.deepEqual(await empty.load(), []);
});

test('practice hints distinguish HTTP, invalid JSON and network failures without echoing payloads', async () => {
  for (const [status, pattern] of [[401, /HTTP 401/], [503, /HTTP 503/], [200, /Expected JSON/]]) {
    const app = await client({ DEV: true }, { status, body: '<html>private example</html>' });
    await assert.rejects(app.load(), error => {
      const hint = app.recoveryHint(error);
      assert.match(hint, pattern);
      assert.doesNotMatch(hint, /private/);
      return true;
    });
    const unknown = app.recoveryHint(new TypeError('private address'));
    assert.match(unknown, /Check API URL/);
    assert.doesNotMatch(unknown, /private/);
  }
});

for (const [locale, prefix] of [['ko', ''], ['en', '/en']]) {
  test(locale + ' lessons use the shared example, and recovery targets exist', () => {
    const lesson = path => read('pages' + prefix + '/start/60min/' + path + '.astro');
    for (const framework of ['react', 'vue']) {
      assert.ok(lesson('frontend/' + framework).includes('framework="' + framework + '"'));
      assert.ok(lesson('frontend/' + framework).includes('my-admin -- --template ' + framework + '-ts'));
    }
    for (const server of ['fastapi', 'hono']) {
      assert.ok(lesson('backend/' + server).includes('server="' + server + '"'));
    }
    assert.match(lesson('connect/index'), /<ProjectConnection/);
    assert.match(read('components/ProjectConnection.astro'), /fix\/cors\/#quick-connect/);
    assert.match(lesson('deploy/index'), /fix\/build-fail\/#quick-deploy/);
    for (const [fragment, path, id, source] of [
      ['quick-connect', 'connect', 'retry', read('components/ProjectConnection.astro')],
      ['quick-deploy', 'deploy', 'verify-deploy', lesson('deploy/index')],
    ]) {
      const returns = read('components/QuickReturn.astro');
      assert.ok(returns.includes('id="' + fragment + '"'));
      assert.ok(returns.includes('/start/60min/' + path + '/#' + id));
      assert.ok(source.includes('id="' + id + '"'));
    }
    assert.doesNotMatch(read('pages' + prefix + '/path/ai-builder.astro'), /<PageNavigation/);
    assert.doesNotMatch(read('pages' + prefix + '/path/mission.astro'), /<PageNavigation/);
    assert.match(JSON.parse(read('data/projects/memoPath.json')).next[locale], /158/);
  });
}

test('server setup produces the files consumed by both Cloud Run recipes', () => {
  const setup = read('components/ProjectServer.astro');
  assert.match(setup, /> requirements[.]txt/);
  assert.match(setup, /pip install -r requirements[.]txt/);
  const py = example('fastapi.Dockerfile');
  assert.match(py, /COPY requirements[.]txt/);
  assert.match(py, /COPY main[.]py/);
  assert.match(py, /uvicorn main:app/);
  const hono = example('hono.Dockerfile');
  assert.match(hono, /package-lock[.]json/);
  assert.match(hono, /COPY index[.]mjs/);
  for (const image of [py, hono]) assert.doesNotMatch(image, /LOCAL_PRACTICE|COPY [.] [.]$/m);
});

test('after a successful save and a failed read, another GET can confirm the row without a second POST', async () => {
  const stub = `
    const env = { DEV: true };
    const rows = [{ id: 1, name: 'Demo', description: 'First project' }];
    let interruptRead = false;
    export const methods = [];
    async function fetch(url, options) {
      const method = options?.method ?? 'GET';
      methods.push(method);
      if (method === 'POST') {
        const created = { id: rows.length + 1, ...JSON.parse(options.body) };
        rows.push(created);
        interruptRead = true;
        return Response.json(created, { status: 201 });
      }
      if (interruptRead) { interruptRead = false; throw new TypeError('offline'); }
      return Response.json({ items: rows, total: rows.length });
    }
  `;
  const app = await import('data:text/javascript,' + encodeURIComponent(stub + remote));
  const before = await app.load();
  await app.add('Day6-Test');
  await assert.rejects(app.load(), /offline/);
  const recovered = await app.load();
  assert.equal(recovered.length, before.length + 1);
  assert.deepEqual(recovered.filter(row => row.name === 'Day6-Test'), [{ id: 2, name: 'Day6-Test', description: 'Practice' }]);
  assert.deepEqual(app.methods, ['GET', 'POST', 'GET', 'GET']);
});
