import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const storage = new Map();
const calls = [];
const api = {};
const source = readFileSync('src/lib/learning/milestones.ts', 'utf8');
new Function('exports', ts.transpileModule(source, { compilerOptions: {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
} }).outputText)(api);

beforeEach(() => {
  storage.clear();
  calls.length = 0;
  globalThis.localStorage = { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) };
  globalThis.window = { chooraiTrack: (...event) => calls.push(event) };
});

test('mission rechecks and locale switches count once, day 14 alone is not completion', () => {
  api.missionCheck(14, 'en', false);
  api.missionCheck(14, 'ko', false);
  api.missionCheck(99, 'ko', false);
  assert.deepEqual(calls.map(([name]) => name), ['mission_start', 'mission_day_14']);
  api.missionCheck(7, 'ko', true);
  assert.equal(calls.at(-1)[0], 'mission_complete');
  assert.deepEqual(calls[0][1], { course: 'mission', step: 14, locale: 'en' });
});

test('alternative routes share one step, only explicit actions trigger milestones', () => {
  api.quickCheck('60min-frontend-react', 'ko', false, false);
  api.quickCheck('60min-frontend-vue', 'en', true, false);
  api.quickCheck('60min-frontend-react', 'ko', true, false);
  api.quickCheck('unrecognized', 'ko', true, true);
  api.buttonAction('run', 'ko');
  api.buttonAction('run', 'en');
  api.buttonAction('repair_confirmed', 'en');
  api.buttonAction('variation_confirmed', 'en');
  api.buttonAction('next', 'en');
  assert.deepEqual(calls.map(([name]) => name), [
    'quickstart_start', 'quickstart_step_2', 'web_button_run',
    'web_button_repair_confirmed', 'web_button_variation_confirmed', 'web_button_next',
  ]);
  for (const [, params] of calls) assert.deepEqual(Object.keys(params), ['course', 'step', 'locale']);
});

test('no tracker or blocked storage leaves lessons usable without counting', () => {
  const track = window.chooraiTrack;
  delete window.chooraiTrack;
  api.buttonAction('run', 'en');
  assert.equal(storage.size, 0);
  window.chooraiTrack = track;
  localStorage.setItem = () => { throw Error('blocked'); };
  api.missionCheck(1, 'ko', true);
  assert.deepEqual(calls, []);
});

test('next lesson click queues before the browser can discard the current document', () => {
  window.navigator = { locks: { request: () => new Promise(() => {}) } };
  api.buttonAction('next', 'ko');
  api.buttonAction('next', 'en');
  assert.deepEqual(calls, [['web_button_next', { course: 'web_button', step: 5, locale: 'ko' }]]);
});

test('guide practice counts reveals and onward clicks once per topic across languages', () => {
  for (const topic of ['spa', 'cors', 'fetch', 'preflight']) {
    for (const lang of ['en', 'ko']) {
      api.guideAction(topic, 'try', lang);
      api.guideAction(topic, 'next', lang);
    }
    const course = 'guide_' + topic;
    assert.deepEqual(calls.slice(-2), [
      [course + '_try', { course, step: 1, locale: 'en' }],
      [course + '_next', { course, step: 2, locale: 'en' }],
    ]);
  }
  assert.equal(calls.length, 8);
});

test('unknown guide topics, invalid languages, opt-out and blocked storage never count', () => {
  api.guideAction('https://example.org/?input=example', 'try', 'ko');
  api.guideAction('spa', 'try', 'invalid');
  const track = window.chooraiTrack;
  delete window.chooraiTrack;
  api.guideAction('spa', 'try', 'ko');
  assert.equal(storage.size, 0);
  window.chooraiTrack = track;
  localStorage.getItem = () => { throw Error('blocked'); };
  api.guideAction('spa', 'next', 'en');
  assert.deepEqual(calls, []);
});

test('a direct handoff queues immediately without claiming a practice attempt or completion', () => {
  window.navigator = { locks: { request: () => new Promise(() => {}) } };
  api.guideAction('fetch', 'next', 'ko');
  assert.deepEqual(calls, [['guide_fetch_next', { course: 'guide_fetch', step: 2, locale: 'ko' }]]);
});
