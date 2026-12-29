import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { routing, cors, api, passes, initialApi, changeApi } from '../src/lib/learning/networkLab.ts';

test('routing distinguishes screens, existing scripts and missing scripts', () => {
  assert.deepEqual(routing('files').map(r => r.response), ['404', '200 JS', '404']);
  assert.deepEqual(routing('all').map(r => r.response), ['200 index.html', '200 JS', '200 index.html']);
  assert.deepEqual(routing('screens').map(r => r.response), ['200 index.html', '200 JS', '404']);
  assert.deepEqual(['all', 'screens', 'files'].map(policy => passes(routing(policy))), [false, true, false]);
  assert.equal(passes([]), false);
});

test('API restart only succeeds on the server port and stopping it removes stale results', () => {
  for (const [running, port] of [[false, 8000], [false, 8001], [true, 8001]]) {
    const rows = api(running, port);
    assert.equal(passes(rows), false);
    assert.deepEqual(rows.map(r => r.response), ['ERR_CONNECTION_REFUSED', '—', 'Failed to fetch']);
  }
  assert.ok(passes(api(true, 8000)));
  assert.equal(api(false, 8000)[2].response, 'Failed to fetch');
});

test('API recovery needs a working connection, a stop and a restart on the same port', () => {
  for (const first of [[{ running: true }, { port: 8000 }], [{ port: 8000 }, { running: true }]]) {
    const pending = changeApi(initialApi, first[0]);
    assert.equal(pending.step, 'connect');
    const connected = changeApi(pending, first[1]);
    assert.equal(connected.step, 'stop');
    const stopped = changeApi(connected, { running: false });
    assert.equal(stopped.step, 'restart');
    assert.equal(api(stopped.running, stopped.port)[2].response, 'Failed to fetch');
    assert.deepEqual(changeApi(stopped, { running: false }), stopped);
    const recovered = changeApi(stopped, { running: true });
    assert.equal(recovered.step, 'done');
    assert.ok(passes(api(recovered.running, recovered.port)));
    assert.deepEqual(changeApi(recovered, { port: 8000 }), recovered);
    assert.deepEqual(changeApi(recovered, { running: false }), stopped);
    for (const state of [pending, connected, stopped, recovered]) {
      assert.deepEqual(changeApi(state, 'reset'), initialApi);
    }
  }
});

test('changing ports cannot substitute for restarting a previously connected server', () => {
  for (const sequence of [
    [{ running: true }, { running: false }, { port: 8000 }, { running: true }],
    [{ running: true }, { port: 8000 }, { port: 8001 }, { port: 8000 }],
    [{ port: 8000 }, { running: true }, { running: false }, { port: 8001 }, { port: 8000 }, { running: true }],
    [{ port: 8000 }, { running: true }, { running: false }, 'reset', { port: 8000 }, { running: true }],
  ]) {
    const state = sequence.reduce(changeApi, initialApi);
    assert.deepEqual(state, { running: true, port: 8000, step: 'stop' });
  }
});

test('preflight needs both a successful OPTIONS and the precise page origin before POST', () => {
  for (const origin of ['http://localhost:5173', 'http://localhost:5174']) {
    assert.deepEqual(cors(origin, false).map(r => r.response), ['405', '—', '—']);
    const match = origin.endsWith('5173');
    const rows = cors(origin, true);
    assert.deepEqual(rows.map(r => r.response), ['204', origin, match ? '201 JSON' : '—']);
    assert.equal(passes(rows), match);
  }
});

test('lab logic never sends requests, writes progress or records decisions', () => {
  for (const path of ['src/components/NetworkLab.tsx', 'src/lib/learning/networkLab.ts']) {
    assert.doesNotMatch(readFileSync(path, 'utf8'), /\b(fetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|chooraiTrack|gtag\s*\()/);
  }
});
