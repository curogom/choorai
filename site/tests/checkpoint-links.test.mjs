import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const locale of ['ko', 'en']) {
  const prefix = locale === 'ko' ? '' : '/en';
  const missions = readFileSync('src/data/missions.' + locale + '.ts', 'utf8');
  const page = readFileSync('src/pages' + prefix + '/path/mission.astro', 'utf8');
  test(locale + ' recovery guides return to the matching first-week mission', () => {
    assert.ok(page.includes('<MissionCheckpoints client:load mission={mission.id} locale="' + locale + '"'));
    assert.ok(page.includes('id={"mission-" + mission.id}'));
    for (const [id, guide] of [['connect', 'cors'], ['first-deploy', 'build-fail']]) {
      const target = prefix + '/fix/' + guide;
      const card = missions.split("id: '" + id + "'")[1].split('week: 2')[0].split('\n  },')[0];
      assert.ok(card.includes("href: '" + target + "'"));
      const fix = readFileSync('src/pages' + target + '.astro', 'utf8');
      assert.ok(fix.includes('href="' + prefix + '/path/mission/#mission-' + id + '"'));
    }
  });
}
