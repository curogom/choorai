import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalLinks } from '../scripts/canonical-links.mjs';

const routes = new Set(['/map/', '/en/map/', '/en/', '/fix/cors/']);

test('known pages use one trailing slash and preserve encoded queries and fragments', () => {
  const input = '<a href="/map?q=a&amp;x=b#lesson">KO</a><a HREF = "/en/map">EN</a><a href="/fix/cors#quick-connect">Retry</a>';
  const expected = '<a href="/map/?q=a&amp;x=b#lesson">KO</a><a HREF = "/en/map/">EN</a><a href="/fix/cors/#quick-connect">Retry</a>';
  assert.equal(canonicalLinks(input, routes), expected);
  assert.equal(canonicalLinks(expected, routes), expected);
});

test('assets, examples, unrelated URLs and user-facing code are unchanged', () => {
  const html = '<pre><a href="/map">example</a></pre><a href="/map.pdf"></a><a href="/unknown"></a><a href="//map"></a><a href="https://example.com/map"></a><a href="#local"></a><script>const s = "/map"</script>';
  assert.equal(canonicalLinks(html, routes), html);
});

import { checkSearch } from '../scripts/check-search.mjs';
import { readFileSync } from 'node:fs';

test('SEO audit catches duplicate descriptions, indirect links and broken 404 recovery', () => {
  const pages = ['/', '/map/', '/fix/', '/en/', '/en/map/', '/en/fix/'].map(path => ({path, links: []}));
  const sitemap = pages.map(p => '<loc>https://choorai.com' + p.path + '</loc>').join('');
  const missing = readFileSync('public/404.html', 'utf8');
  const page = path => '<title>' + path + '</title><meta name="description" content="' + path +
    '"><link rel="canonical" href="https://choorai.com' + path + '">';
  assert.deepEqual(checkSearch(pages, sitemap, missing, page), []);
  pages[0].links.push({href: '/map?sample=1#lesson'});
  const bad = checkSearch(pages, sitemap, missing.replace('href="/en/"', ''), path =>
    page(path).replace('content="/map/"', 'content="/"'));
  assert.ok(bad.some(s => s.includes('indirect link')));
  assert.ok(bad.some(s => s.includes('repeated description')));
  assert.ok(bad.some(s => s.includes('Missing recovery link')));
});
