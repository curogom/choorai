import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspect, lessons, validate } from '../scripts/content-checks.mjs';

const page = (path, body = '', lang = path.startsWith('/en/') ? 'en' : 'ko') =>
  inspect(path, `<html lang="${lang}"><main><h1>Lesson</h1>${body}</main></html>`);
const island = (name, body) => `<astro-island component-url="/_astro/${name}.abc.js">${body}</astro-island>`;

test('SSR signals come from teaching content, not examples, feedback or scripts', () => {
  const en = page('/en/', island('PromptBox', 'Step 1: Verify') + island('Checklist', 'Check'));
  assert.ok(en.signals.Steps && en.signals.Prompt && en.signals.Checklist && en.signals.Verification);
  assert.ok(page('/', '<p>완료 조건</p>').signals.Verification);
  const noise = page('/', '<pre>검증</pre><code>Verify</code><script>성공!</script>' +
    '<template>완료 조건</template>' + island('FeedbackBox', '<textarea>Verify</textarea>'));
  assert.equal(noise.signals.Verification, false);
  assert.equal(noise.features.has('textarea'), false);
});

test('both translations must keep a real memo input, the review and the React component', () => {
  const path = '/project/memo/';
  const body = island('ProjectStudio', '<input id="preview-note-input"><details id="memo-review"></details>');
  const required = { [path]: lessons[path] };
  const check = html => validate([page(path, html), page('/en' + path, html)], new Set(), required).errors;
  assert.deepEqual(check(body), []);
  assert.equal(check(body.replace('input id', 'div id')).length, 2);
  assert.equal(check(body.replace('ProjectStudio', 'Other')).length, 2);
  assert.equal(check(body.replace('memo-review', 'old')).length, 2);
  assert.match(validate([], new Set(), required).errors.join(), /missing lesson/);
});

test('the fetch lab is reachable before opening the quiz and separate from the course click', () => {
  for (const prefix of ['', '/en']) {
    const path = prefix + '/fix/failed-to-fetch/';
    const link = `<a href="${prefix}/lab/#api">Lab</a>`;
    const direct = html => page(path, html).features.has('direct API lab link');
    assert.ok(direct(link));
    assert.ok(!direct(`<details><div>${link}</div></details>`));
    assert.ok(!direct(link.replace('#api', '#cors')));
    assert.ok(!direct(link.replace('<a ', '<a data-guide-next ')));
  }
});

test('only explicitly paired sections survive a language switch', () => {
  const section = '<section id="fetch-check" data-language-anchor></section>';
  const original = page('/', section);
  assert.deepEqual(validate([original, page('/en/', section)], new Set(), {}).errors, []);
  for (const invalid of ['', section.replace('data-language-anchor', ''), section.replace('fetch-check', 'other')]) {
    assert.match(validate([original, page('/en/', invalid)], new Set(), {}).errors.join(), /missing translated section \/en\/#fetch-check/);
  }
});

test('a redirect cannot stand in for the other locale and duplicate landmarks fail', () => {
  const pages = [page('/', '<main></main>', 'en'), inspect('/en/', '<meta http-equiv="refresh" content="0;url=/">')];
  const { errors, active } = validate(pages, new Set(), {});
  assert.equal(active.length, 1);
  for (const pattern of [/missing translation/, /incorrect html lang/, /one main/]) assert.match(errors.join(), pattern);
});

test('links resolve relative to source, including encoded anchors, queries and assets', () => {
  const pages = [page('/', '<a href="./?x=1#%ED%95%9C"></a><p id="한"></p><a href="/a.pdf"></a>'),
    page('/en/', '<a href="https://choorai.com/en/#ok"></a><div id="ok"></div><a href="https://example.org"></a>')];
  const result = validate(pages, new Set(['/a.pdf']), {});
  assert.deepEqual(result.errors, []);
  assert.equal(result.internal, 3);
  assert.equal(result.fragments, 2);
});

test('local errors include source, wrong-language link, bad anchor, malformed URL and broken redirect', () => {
  const pages = [page('/', '<a href="/en/"></a><a href="#missing"></a><a href="#%XX"></a>'), page('/en/'),
    inspect('/old/', '<meta http-equiv="refresh" content="0;url=/missing">')];
  const report = validate(pages, new Set(), {}).errors.join('\n');
  for (const reason of ['wrong locale', 'missing anchor', 'malformed link', 'missing destination']) {
    assert.ok(report.includes(reason));
  }
  assert.ok(report.includes('/old/ → /missing'));
});

test('English SQL needs an explicit language boundary around Korean practice', () => {
  const exercise = island('SqlPractice', '<select id="sql-question-picker"></select><textarea id="sql-answer"></textarea>');
  const path = '/learn/sql/';
  const check = html => validate([page(path, exercise), page('/en' + path, html)], new Set(), { [path]: lessons[path] }).errors;
  assert.deepEqual(check('<div lang="ko">' + exercise + '</div>'), []);
  assert.match(check(exercise).join(), /lang=ko/);
});
test('unmarked Korean headings in English content are flagged, including React output', () => {
  const check = html => validate([page('/'), page('/en/', island('Lesson', html))], new Set(), {}).errors;
  assert.match(check('<h2>첫 단계</h2>').join(), /unmarked Korean/);
  assert.deepEqual(check('<h2>Step 1 <span lang="ko">첫 단계</span></h2>'), []);
});

test('14 daily checks must be distinct checkbox controls', () => {
  const path = '/path/mission/';
  const make = n => Array.from({ length: n }, (_, i) => `<input id="mission-check-${i}" type="checkbox">`).join('');
  const check = html => page(path, html).features.has('14 checkpoints');
  assert.ok(check(make(14)));
  assert.equal(check(make(13) + make(1)), false);
  assert.equal(check(make(14).replace('checkbox', 'hidden')), false);
});

test('paired map guides keep two rendered examples, even when both translations regress', () => {
  const path = '/map/http-api/';
  const sample = island('CodeBlock', '<pre><code>GET /todos</code></pre>');
  const check = html => validate([page(path, html), page('/en' + path, html)], new Set(), { [path]: lessons[path] }).errors;
  assert.deepEqual(check(sample + sample.replace('GET', 'POST')), []);
  assert.equal(check(sample + island('CodeBlock', '<pre><code> </code></pre>')).length, 2);
  assert.equal(check(sample + '<code>POST /todos</code>').length, 2);
});

test('paired labs and missions keep the review and project verification destinations in rendered content', () => {
  const days = Array.from({ length: 14 }, (_, day) => '<input id="mission-check-' + day + '" type="checkbox">').join('');
  for (const [path, body, id] of [
    ['/lab/', island('NetworkLab', '<section id="routing"></section><section id="api"></section><section id="cors"></section>'), 'review'],
    ['/path/mission/', island('MissionCheckpoints', days), 'project-verification'],
  ]) {
    const check = extra => validate([page(path, body + extra), page('/en' + path, body + extra)], new Set(), { [path]: lessons[path] }).errors;
    assert.deepEqual(check('<section id="' + id + '" data-language-anchor></section>'), []);
    assert.equal(check('').length, 2);
    assert.equal(check('<a href="#' + id + '" id="' + id + '">link</a>').length, 2);
  }
});
