import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guidePractice } from '../src/data/guidePractice.ts';
import { lessons } from '../scripts/content-checks.mjs';

const routes = {
  spa: ['map/spa-routing', 'fix/spa-404'],
  cors: ['map/cors-basics', 'fix/cors'],
  fetch: ['fix/failed-to-fetch'],
  preflight: ['fix/preflight-405'],
};
for (const lang of ['ko', 'en']) {
  test(lang + ' guide exercises offer two distinct choices, feedback and a matching page contract', () => {
    assert.deepEqual(Object.keys(guidePractice).sort(), Object.keys(routes).sort());
    for (const [topic, paths] of Object.entries(routes)) {
      const exercise = guidePractice[topic];
      assert.equal(new Set(exercise.options.map(option => option[lang])).size, 2);
      assert.ok(exercise.options[exercise.correct][lang]);
      for (const key of ['question', 'title', 'hint', 'explanation']) {
        assert.ok(exercise[key][lang].trim());
        assert.equal(/[가-힣]/.test(exercise[key][lang]), lang === 'ko');
      }
      for (const path of paths) {
        const page = readFileSync('src/pages/' + (lang === 'en' ? 'en/' : '') + path + '.astro', 'utf8');
        assert.ok(page.includes(`<GuidePractice lang="${lang}" topic="${topic}" />`));
        assert.ok(lessons['/' + path + '/'].includes('details#guide-practice'));
      }
    }
  });
}
