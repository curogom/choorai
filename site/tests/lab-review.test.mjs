import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { changeDiagnosis, initialDiagnosis, simulateRepair } from '../src/lib/learning/networkLab.ts';
import { changeReview, isProblem, readReview, reviewKey } from '../src/lib/learning/labReview.ts';

function browser(t, seed = null) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const entries = new Map([['checklist-mission-2week-v2', '["connect"]']]);
  if (seed !== null) entries.set(reviewKey, seed);
  const storage = {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  return { entries, storage };
}

test('saving a single number is opt-in, language independent and removable', t => {
  const { entries } = browser(t);
  const original = new Map(entries);
  assert.equal(readReview(), null);
  simulateRepair('save', 'origin');
  assert.deepEqual(entries, original);
  assert.equal(changeReview(null, 'list'), 'ok');
  assert.equal(entries.get(reviewKey), '1');
  assert.equal(readReview(), 'list');
  assert.equal(changeReview('list', 'save'), 'ok');
  assert.equal(entries.get(reviewKey), '2');
  assert.equal(readReview(), 'save');
  assert.equal(changeReview('save', null), 'ok');
  assert.deepEqual(entries, original);
});

test('a stale tab never replaces or removes another selection', t => {
  const { entries } = browser(t, '2');
  for (const [old, next] of [[null, 'list'], ['list', null], ['list', 'save']]) {
    assert.equal(changeReview(old, next), 'stale');
    assert.equal(entries.get(reviewKey), '2');
  }
  entries.delete(reviewKey);
  assert.equal(changeReview('save', 'list'), 'stale');
  assert.equal(entries.has(reviewKey), false);
});

test('unrecognized values are never rendered as problems or overwritten', t => {
  const { entries } = browser(t);
  for (const raw of ['', '01', 'list', 'null', '3', '{"answer":1}', 'https://example.invalid/']) {
    entries.set(reviewKey, raw);
    assert.equal(readReview(), 'invalid');
    assert.equal(isProblem(readReview()), false);
    assert.equal(changeReview('invalid', 'list'), 'invalid');
    assert.equal(changeReview(null, null), 'invalid');
    assert.equal(entries.get(reviewKey), raw);
  }
});

test('denied reads, quota errors and silent write failures cannot claim that a change persisted', t => {
  const { storage } = browser(t, '2');
  storage.setItem = () => {};
  storage.removeItem = () => {};
  assert.equal(changeReview('save', 'list'), 'unavailable');
  assert.equal(changeReview('save', null), 'unavailable');
  const fail = () => { throw Error('denied'); };
  storage.setItem = storage.removeItem = fail;
  assert.equal(changeReview('save', 'list'), 'unavailable');
  assert.equal(changeReview('save', null), 'unavailable');
  assert.equal(readReview(), 'save');
  storage.getItem = fail;
  assert.equal(readReview(), 'unavailable');
  assert.equal(changeReview('unavailable', 'save'), 'unavailable');
});

test('review uses fresh evidence and only the requested retry can produce a result', () => {
  const list = simulateRepair('list', undefined, 'review');
  const save = simulateRepair('save', undefined, 'review');
  assert.equal(list.server, '127.0.0.1:8081');
  assert.equal(list.target, '127.0.0.1:8080');
  assert.equal(save.page, 'http://localhost:5174');
  assert.equal(save.allowed, 'http://localhost:5173');
  assert.equal(save.options, '204');
  assert.equal(save.post, '—');
  for (const incident of ['list', 'save']) {
    for (const action of ['restart', 'port', 'origin']) {
      const picked = changeDiagnosis(initialDiagnosis, { incident, action });
      assert.equal(picked[incident].result, null);
      const result = changeDiagnosis(picked, { incident, action: 'retry', scenario: 'review' })[incident].result;
      assert.equal(result.ok, action === (incident === 'list' ? 'port' : 'origin'));
      assert.equal(result.server, list.server);
      if (result.ok && incident === 'list') assert.equal(result.get, '200 JSON');
      if (result.ok && incident === 'save') {
        assert.equal(result.post, '201 JSON');
        assert.equal(result.allowed, save.page);
      }
    }
  }
  assert.equal(simulateRepair('list').server, '127.0.0.1:8000');
});

test('review storage stays isolated from progress, analytics and network APIs', () => {
  for (const path of ['lib/learning/labReview.ts', 'hooks/useLabReview.ts', 'components/LabReview.tsx', 'components/LabReviewLink.tsx']) {
    assert.doesNotMatch(readFileSync('src/' + path, 'utf8'), /\b(fetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|chooraiTrack|gtag\s*\(|sessionStorage|checklist-|localStorage\.clear)/);
  }
});
