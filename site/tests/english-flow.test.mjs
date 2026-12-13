import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = 'src/pages/en';
const pages = readdirSync(root, { recursive: true })
  .filter(file => file.endsWith('.astro'))
  .map(file => [file, readFileSync(join(root, file), 'utf8')]);

test('English learning links stay in English except the labeled Korean SQL practice', () => {
  for (const [file, source] of pages) {
    for (const [, path, label] of source.matchAll(/<a\b[^>]*\bhref=["'](\/[^"']*)["'][^>]*>([^<]*)/g)) {
      if (file === 'map/database/sql-basics.astro' && path === '/learn/sql' && label.trim() === 'Open Korean SQL practice') continue;
      if (path.startsWith('/sql/') && path.endsWith('.txt')) continue;
      assert.match(path, /^\/en(?:\/|$)/, file + ' links to ' + path);
    }
  }
});

test('English learning controls explicitly select their locale', () => {
  for (const [file, source] of pages) {
    for (const [tag] of source.matchAll(/<(?:ChallengeProgressBar|Checklist|CodeBlock|PromptBox|Callout|Stepper)\b[^>]*>/g)) {
      assert.match(tag, /\blocale="en"/, file + ' ' + tag.split(/\s/)[0]);
    }
  }
});
