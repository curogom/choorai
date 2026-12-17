import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { inspect, lessons, validate } from './content-checks.mjs';
import { checkSearch } from './check-search.mjs';

const site = resolve(import.meta.dirname, '..');
const dist = resolve(site, 'dist');
const out = process.argv.find(arg => arg.startsWith('--out='))?.slice(6);
const pages = [], assets = new Set();

if (!existsSync(dist)) throw new Error('Missing dist/. Run npm run build first.');
for (const name of readdirSync(dist, { recursive: true }).sort()) {
  const path = '/' + name.replaceAll('\\', '/');
  // The shared bilingual error page is checked separately.
  if (path === '/404.html') continue;
  if (name.endsWith('.html')) {
    pages.push(inspect(path.replace(/\/index\.html$/, '/'), readFileSync(resolve(dist, name), 'utf8')));
  } else if (statSync(resolve(dist, name)).isFile()) {
    assets.add(path);
  }
}
const { active, internal, fragments, errors } = validate(pages, assets);
const read = file => readFileSync(resolve(dist, file), 'utf8');
errors.push(...checkSearch(active, read('sitemap-0.xml'), read('404.html'),
  route => read('.' + route + 'index.html')));
const lines = [
  '# Rendered content audit',
  '',
  `${active.length} pages, ${pages.length - active.length} redirects, ${internal} internal links including ${fragments} fragments.`,
  '',
  'Signals describe rendered markup only. They do not measure translation quality, hydration or learning outcomes.',
  'English SQL includes an explicitly marked Korean practice area.',
  '',
  '| Language | Section | Pages | TLDR | Prompt | Checklist | Code | Steps | Verification |',
  '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
];
for (const lang of ['ko', 'en']) {
  const local = active.filter(page => page.lang === lang);
  const section = page => page.path.replace(/^\/en\//, '/').split('/')[1] || 'root';
  for (const group of ['All', ...[...new Set(local.map(section))].sort()]) {
    const rows = local.filter(page => group === 'All' || section(page) === group);
    const counts = Object.keys(rows[0]?.signals || {}).map(key => rows.filter(page => page.signals[key]).length);
    lines.push('| ' + [lang, group, rows.length, ...counts].join(' | ') + ' |');
  }
}
lines.push('', '## Paired content differences to review', '',
  'These are advisory. A code sample or prompt may have a different format in the translation.', '');
const byPath = new Map(active.map(page => [page.path, page]));
for (const ko of active.filter(page => page.lang === 'ko')) {
  const en = byPath.get('/en' + ko.path);
  if (!en) continue;
  for (const key of ['Prompt', 'Checklist', 'Code']) {
    if (ko.signals[key] !== en.signals[key]) {
      lines.push(`- ${ko.path} ↔ ${en.path} — ${key} detected in ${ko.signals[key] ? 'KO' : 'EN'} only`);
    }
  }
}
lines.push('', '## Required in both languages', '');
for (const [path, features] of Object.entries(lessons)) lines.push(`- ${path} — ${features.join(', ')}`);
lines.push('', `## Structural issues (${errors.length})`, '', ...errors.map(error => '- ' + error));
const report = lines.join('\n') + '\n';
if (out) writeFileSync(resolve(site, out), report);
console.log(report);
if (errors.length) process.exitCode = 1;
