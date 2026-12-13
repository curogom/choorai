import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
const script = layout.split('<!-- Google Analytics 4 -->')[1].split('<script is:inline>')[1].split('</script>')[0];
function boot(origin, navigator = {}) {
  const tags = [];
  const window = {};
  const document = {
    referrer: 'https://example.org/start?secret=hidden#message',
    createElement: () => ({}), addEventListener() {},
    head: { appendChild: tag => tags.push(tag.src) },
  };
  runInNewContext(script, { window, document, navigator, location: new URL(origin + '/path/mission/?secret=hidden#message') });
  return { tags, window };
}

test('No analytics loader or queue on previews, local sites or opt-out', () => {
  assert.doesNotMatch(layout, /<script[^>]+src="https:\/\/www.googletagmanager/);
  for (const [origin, prefs] of [
    ['http://localhost:4339'], ['https://test.choorai.pages.dev'], ['https://choorai.com.example.com'],
    ['https://choorai.com', { doNotTrack: '1' }], ['https://choorai.com', { globalPrivacyControl: true }],
  ]) {
    const { tags, window } = boot(origin, prefs);
    assert.deepEqual(tags, []);
    assert.equal(window.chooraiTrack, undefined);
    assert.equal(window.dataLayer, undefined);
  }
});

test('Production config loads once and excludes query strings and fragments', () => {
  const { tags, window } = boot('https://choorai.com');
  assert.equal(tags.length, 1);
  assert.equal(window.dataLayer[1][0], 'config');
  assert.equal(window.dataLayer[1][2].page_location, 'https://choorai.com/path/mission/');
  assert.doesNotMatch(JSON.stringify(window.dataLayer), /hidden|message/);
  assert.doesNotMatch(script, /click_external_/);
});

test('GitHub link never includes feedback or current path', () => {
  const box = readFileSync('src/components/FeedbackBox.tsx', 'utf8');
  assert.match(box, /href="https:\/\/github.com\/curogom\/choorai\/issues\/new\?labels=feedback"/);
  assert.doesNotMatch(box, /URLSearchParams|href=\{/);
});
