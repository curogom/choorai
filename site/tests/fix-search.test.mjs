import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { errorMessages, normalizeSearch } from '../src/lib/fixSearch.ts';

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
        const query = normalizeSearch('  ' + message.toUpperCase().replaceAll(' ', '   ') + '  ');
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
