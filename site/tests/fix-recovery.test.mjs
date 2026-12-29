import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { errorMessages } from '../src/lib/fixSearch.ts';

for (const locale of ['', 'en/']) {
  const read = slug => readFileSync('src/pages/' + locale + 'fix/' + slug + '.astro', 'utf8');
  const link = (source, slug) => assert.ok(source.includes('href="/' + locale + 'fix/' + slug + '/"'), slug);

  test((locale || 'ko/') + 'interactive solution buttons hydrate on every troubleshooting card', () => {
    for (const file of readdirSync('src/pages/' + locale + 'fix/').filter(name => name.endsWith('.astro'))) {
      const source = read(file.slice(0, -6));
      for (const [card] of source.matchAll(/<ErrorCard\b[\s\S]*?\/>/g)) {
        assert.match(card, /\sclient:load\b/, file + ' needs a click handler for Copy solution');
      }
    }
  });

  test((locale || 'ko/') + 'readable HTTP responses and browser rejections have separate paths', () => {
    const fetch = read('failed-to-fetch');
    assert.match(fetch, /!response\.ok/);
    for (const slug of ['http-401-403', 'gateway-timeout', 'cors', 'preflight-405', 'mixed-content', 'ssl-cert', 'dns-nxdomain']) link(fetch, slug);
    for (const slug of ['http-401-403', 'preflight-405']) link(read('cors'), slug);
    assert.doesNotMatch(read('cors'), /errorCode="403"/);
    assert.deepEqual(errorMessages(read('gateway-timeout'), 'gateway-timeout'), ['502 Bad Gateway', '504 Gateway Timeout']);
    assert.deepEqual(errorMessages(read('http-401-403'), 'http-401-403'), ['401 Unauthorized', '403 Forbidden']);
    link(read('http-401-403'), 'auth-cookie');
    link(read('auth-cookie'), 'http-401-403');
  });

  test((locale || 'ko/') + 'installation and build recovery keep the original lockfile', () => {
    const install = read('npm-install');
    const build = read('build-fail');
    link(build, 'npm-install');
    link(install, 'node-version');
    assert.match(install, /ERESOLVE/);
    assert.match(install, /EUSAGE/);
    assert.match(install, /npm install --package-lock-only/);
    assert.doesNotMatch(build + install, /rm -rf|npm cache clean --force|npm install package-name/);
  });
}
