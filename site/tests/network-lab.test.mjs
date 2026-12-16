import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { routing, cors, api, passes } from '../src/lib/learning/networkLab.ts';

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
