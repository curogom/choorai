import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unixPractice, windowsPractice } from '../src/data/cliPractice.ts';

for (const shell of ['bash', 'zsh', 'pwsh']) {
  const windows = shell === 'pwsh';
  const args = windows ? ['-NoProfile', '-NonInteractive', '-Command'] : ['-c'];
  const available = !spawnSync(shell, [...args, 'exit 0']).error;
  for (const command of windows ? ['Get-Location', 'Get-ChildItem'] : ['pwd', 'ls']) {
    test(`CLI practice stops before creating a directory when ${command} fails in ${shell}`, { skip: !available }, t => {
      const cwd = mkdtempSync(join(tmpdir(), 'choorai inspection '));
      t.after(() => rmSync(cwd, { recursive: true, force: true }));
      const script = windows
        ? `function ${command} { Write-Error 'inspection failed' }\n${windowsPractice}`
        : `${command}() { echo 'inspection failed' >&2; return 1; }\n${unixPractice}`;
      const result = spawnSync(shell, [...args, script], { cwd, encoding: 'utf8' });
      assert.match(result.stderr, /inspection failed/);
      assert.deepEqual(readdirSync(cwd), []);
      assert.notEqual(result.status, 0);
    });
  }

  test(`CLI practice protects the working directory in ${shell}`, { skip: !available }, t => {
    const cwd = mkdtempSync(join(tmpdir(), 'choorai practice '));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    const practice = join(cwd, 'choorai-practice');
    const run = (prefix = '') => spawnSync(shell, [...args, prefix + (windows ? windowsPractice : unixPractice)], { cwd, encoding: 'utf8' });
    for (const dir of ['dist', 'src']) mkdirSync(join(cwd, dir));
    for (const name of ['.env', '.env.example', 'dist/index.html', 'src/original']) writeFileSync(join(cwd, name), name);
    const first = run();
    assert.equal(first.status, 0, first.stderr);
    assert.deepEqual(readdirSync(practice), ['src']);
    writeFileSync(join(practice, 'keep'), 'original');
    assert.notEqual(run().status, 0);
    assert.equal(readFileSync(join(practice, 'keep'), 'utf8'), 'original');
    for (const name of ['.env', '.env.example', 'dist/index.html', 'src/original']) {
      assert.equal(readFileSync(join(cwd, name), 'utf8'), name);
    }
    const other = mkdtempSync(join(tmpdir(), 'choorai blocked '));
    t.after(() => rmSync(other, { recursive: true, force: true }));
    const failed = spawnSync(shell, [...args, windows
      ? "function Set-Location { throw 'blocked' }\n" + windowsPractice
      : 'cd() { return 1; }\n' + unixPractice], { cwd: other });
    assert.notEqual(failed.status, 0);
    assert.deepEqual(readdirSync(other), ['choorai-practice']);
    assert.deepEqual(readdirSync(join(other, 'choorai-practice')), []);
  });
}

test('both CLI pages use the same guarded examples', () => {
  for (const lang of ['', 'en/']) {
    const page = readFileSync(`src/pages/${lang}map/cli-basics.astro`, 'utf8');
    assert.equal(page.match(/commands: unixPractice/g)?.length, 2);
    assert.match(page, /commands: windowsPractice/);
    assert.doesNotMatch(page, /Remove-Item|rm -rf|\.env\.example|npm install/);
  }
});
