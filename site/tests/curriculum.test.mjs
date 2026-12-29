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
    assert.match(app, /catch \{\s*(?:setStatus\(|status\.value = )'[^']+'/);
  }
});

test('the local project client accepts changes and the production client never falls back to localhost', async () => {
  const compile = source => ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const local = await import('data:text/javascript,' + encodeURIComponent(compile(example('local.ts'))));
  await local.add('Synthetic');
  const rows = await local.load();
  assert.equal(rows.length, 2);
  await local.remove(rows[1].id);
  assert.equal((await local.load()).length, 1);

  const remote = compile(example('remote.ts')
    .replace("import { QueryClient } from '@tanstack/query-core'", 'class QueryClient { fetchQuery(o) { return o.queryFn() } }')
    .replaceAll('import.meta.env', 'env'));
  const client = async env => import('data:text/javascript,' + encodeURIComponent(
    'const env = ' + JSON.stringify(env) + '; const fetch = async url => ({ok:true,json:()=>({items:[url],total:1})});' + remote
  ));
  const screen = await client({ DEV: false });
  assert.equal(screen.editable, false);
  await assert.rejects(screen.load(), /API URL missing/);
  const published = await client({ DEV: false, VITE_API_URL: 'https://example.org' });
  assert.deepEqual(await published.load(), ['https://example.org/api/v1/projects']);
  const dev = await client({ DEV: true });
  assert.deepEqual(await dev.load(), ['http://127.0.0.1:8000/api/v1/projects']);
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
