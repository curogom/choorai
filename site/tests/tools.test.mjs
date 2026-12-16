import { test } from 'node:test';
import assert from 'node:assert/strict';
import { transform as run } from '../src/lib/tools.ts';

test('JSON adjusts whitespace without changing tokens', () => {
  const raw = '{"id":9007199254740993,"id":1e-07,"a":[{},[],true,null,"a, \\"b\\" {}"]}';
  const pretty = run('json','pretty',raw);
  assert.deepEqual(JSON.parse(pretty), JSON.parse(raw));
  assert.match(pretty, /\n  "id": 9007199254740993/);
  assert.equal(run('json','compact',pretty), raw);
  assert.throws(() => run('json','pretty','[1,]'), /json/);
  assert.throws(() => run('json','pretty','['.repeat(65)+']'.repeat(65)), /depth/);
});
test('UTC seconds, milliseconds and ISO enforce valid calendar and unit', () => {
  assert.equal(run('time','s','-1'),'1969-12-31T23:59:59.000Z');
  assert.equal(run('time','ms','123'),'1970-01-01T00:00:00.123Z');
  assert.equal(run('time','iso','1970-01-01T00:00:00Z'),'0 s\n0 ms');
  assert.equal(run('time','iso','1970-01-01T00:00:00.123Z'),'0.123 s\n123 ms');
  for (const bad of ['2025-02-29T00:00:00Z','2024-02-29T24:00:00Z','2025-01-01']) {
    assert.throws(() => run('time','iso',bad),/iso/);
  }
  for (const bad of ['1e3','1.2',' ', '9999999999999999']) assert.throws(() => run('time','s',bad),/time/);
});
test('URL components and standard Base64 preserve UTF-8', () => {
  for (const tool of ['url','base64']) {
    const sample = '\ufeff서울 /+? # 🌱';
    assert.equal(run(tool,'decode',run(tool,'encode',sample)),sample);
  }
  assert.equal(run('url','encode',' +/'),'%20%2B%2F');
  assert.equal(run('base64','decode',' Q2hvb3JhaQ==\n'),'Choorai');
  assert.throws(() => run('url','decode','%zz'),/url/);
  for (const bad of ['/w==','A','Zg===','AA-_']) assert.throws(() => run('base64','decode',bad),/base64/);
});
test('diff aligns lines, handles empty sides and respects caps', () => {
  assert.equal(run('diff','diff','a\r\nb\nc','a\nB\nc'),'  a\n- b\n+ B\n  c');
  assert.equal(run('diff','diff','','x'),'+ x');
  assert.equal(run('diff','diff','x',''),'- x');
  assert.throws(() => run('diff','diff','','\n'.repeat(400)),/lines/);
  assert.throws(() => run('diff','diff','','x'.repeat(50001)),/limit/);
  assert.throws(() => run('json','pretty','['.repeat(60)+'0,'.repeat(4000)+'0'+']'.repeat(60)),/limit/);
});
