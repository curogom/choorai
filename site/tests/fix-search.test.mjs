import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { errorMessages, normalizeQuery, normalizeSearch } from '../src/lib/fixSearch.ts';

for (const locale of ['', 'en/']) {
  test(`published ${locale || 'ko/'} error messages lead to a single matching guide`, () => {
    const folder = 'src/pages/' + locale + 'fix/';
    const read = name => readFileSync(folder + name, 'utf8');
    const index = read('index.astro');
    const guides = readdirSync(folder).filter(file => file.endsWith('.astro') && file !== 'index.astro');
    const records = guides.map(file => {
      const id = file.slice(0, -6);
      assert.ok(index.includes(`href: '/${locale}fix/${id}'`), id);
      const messages = errorMessages(read(file), id);
      assert.ok(messages.length, file);
      return { id, messages: messages.map(normalizeSearch) };
    });
    const phrases = records.flatMap(record => record.messages);
    assert.ok(phrases.length >= 17);
    for (const { id, messages } of records) {
      for (const message of messages) {
        const query = normalizeQuery('  ' + message.toUpperCase().replaceAll(' ', '   ') + '  ');
        assert.deepEqual(records.filter(r => r.messages.some(s => s.includes(query))).map(r => r.id), [id]);
      }
    }
  });
}

test('the index only reads literal messages, including embedded quotes', () => {
  const source = `<ErrorCard errorMessage='Command "npm run build" exited with 1' cause="omitted" />
    <ErrorCard errorMessage="Can't resolve 'package-name'" />`;
  assert.deepEqual(errorMessages(source, 'demo'), ['Command "npm run build" exited with 1', "Can't resolve 'package-name'"]);
  assert.throws(() => errorMessages('<ErrorCard errorMessage={computed} />', 'demo'), /literal/);
});

test('HTTP status lines and legacy npm errors match the displayed messages in both languages', () => {
  for (const locale of ['', 'en/']) {
    for (const [slug, variants] of [
      ['http-401-403', [' HTTP  401 ', 'HTTP 403', 'http 401 Unauthorized']],
      ['gateway-timeout', ['HTTP 502', 'HTTP 504 Gateway Timeout']],
      ['npm-install', ['npm ERR! code ERESOLVE', 'npm err!  code EUSAGE']],
    ]) {
      const source = readFileSync('src/pages/' + locale + 'fix/' + slug + '.astro', 'utf8');
      const messages = errorMessages(source, slug).map(normalizeSearch);
      for (const variant of variants) {
        assert.equal(messages.filter(message => message.includes(normalizeQuery(variant))).length, 1, variant);
      }
    }
  }
  assert.equal(normalizeSearch('HTTP 429 Too Many Requests'), 'http 429 too many requests');
  assert.equal(normalizeQuery('HTTP 4010'), 'http 4010');
  assert.equal(normalizeQuery('HTTP ok status'), 'http ok status');
  assert.equal(normalizeQuery('npm ERR! other'), 'npm err! other');
});
