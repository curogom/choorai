// Run after the static build. Accept another dist directory for a read-only comparison.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'parse5';

const root = resolve(process.argv[2] ?? resolve(import.meta.dirname, '../dist'));
const origin = 'https://choorai.com';
const read = path => readFileSync(resolve(root, path), 'utf8');
const sitemap = readdirSync(root).filter(name => /^sitemap-\d+\.xml$/.test(name)).map(read).join('');
const folders = ['fix/', 'en/fix/'];
const slugs = folder => readdirSync(resolve(root, folder), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name + '/').sort();
const routes = [...new Set(['', ...folders.flatMap(slugs)])];
const attr = (node, key) => node.attrs?.find(item => item.name === key)?.value;
const content = node => node.value ?? (node.childNodes ?? []).map(content).join('');
const errors = [];
const titles = new Set(), descriptions = new Set();
let questions = 0, count = 0;
for (const folder of folders) {
  for (const slug of routes) {
    const path = '/' + folder + slug;
    const check = (ok, reason) => { if (!ok) errors.push(path + ' ' + reason); };
    if (slug && !slugs(folder).includes(slug)) {
      check(false, 'missing translation');
      continue;
    }
    const nodes = [];
    function visit(node) {
      nodes.push(node);
      for (const child of node.childNodes ?? []) visit(child);
    }
    visit(parse(read(folder + slug + 'index.html')));
    count++;
    const tags = name => nodes.filter(node => node.tagName === name);
    const one = (items, reason) => {
      check(items.length === 1, reason);
      return items[0] ?? {};
    };
    const unique = (value, seen, reason) => {
      check(value?.trim() && !seen.has(value), reason);
      seen.add(value);
    };
    const links = rel => tags('link').filter(node => attr(node, 'rel') === rel);
    const meta = key => attr(one(tags('meta').filter(node =>
      (attr(node, 'property') || attr(node, 'name')) === key), key), 'content');
    const url = origin + path;
    const ko = origin + '/fix/' + slug;
    const en = origin + '/en/fix/' + slug;
    check(sitemap.includes('<loc>' + url + '</loc>'), 'sitemap');
    check(attr(one(links('canonical'), 'canonical'), 'href') === url, 'canonical URL');
    for (const [lang, expected] of Object.entries({ ko, en, 'x-default': ko })) {
      const alternate = links('alternate').filter(node => attr(node, 'hreflang') === lang);
      check(attr(one(alternate, lang), 'href') === expected, 'hreflang ' + lang);
    }
    unique(content(one(tags('title'), 'title')), titles, 'empty/duplicate title');
    unique(meta('description'), descriptions, 'empty/duplicate description');
    check(content(one(tags('h1'), 'H1')).trim(), 'empty H1');
    check(meta('og:url') === url && meta('og:title') && meta('og:description') === meta('description'), 'Open Graph');
    const schema = tags('script').filter(node => attr(node, 'type') === 'application/ld+json')
      .map(node => JSON.parse(content(node)));
    const article = one(schema.filter(item => item['@type'] === 'Article'), 'article');
    const crumbs = one(schema.filter(item => item['@type'] === 'BreadcrumbList'), 'breadcrumbs');
    check(article.mainEntityOfPage?.['@id'] === url, 'article URL');
    check(crumbs.itemListElement?.at(-1)?.item === url, 'breadcrumb URL');
    const answers = tags('details').map(content);
    for (const item of schema.filter(entry => entry['@type'] === 'FAQPage')) {
      for (const question of item.mainEntity) {
        questions++;
        check(answers.some(answer => answer.includes(question.name) && answer.includes(question.acceptedAnswer.text)), 'FAQ missing from details');
      }
    }
    if (!slug) {
      const cards = tags('a').filter(node => attr(node, 'class')?.split(/\s+/).includes('issue-card'));
      for (const suffix of routes.filter(Boolean)) {
        const match = cards.filter(card => attr(card, 'href')?.replace(/\/?$/, '/') === path + suffix);
        one(match, 'guide link ' + suffix);
      }
      check(cards.length === routes.length - 1, 'guide count');
      for (const button of tags('button').filter(node => attr(node, 'data-category') != null).slice(1)) {
        check(cards.some(card => attr(card, 'data-category') === attr(button, 'data-category')), 'empty category');
      }
    }
  }
}
console.log({ pages: count, guidePairs: routes.length - 1, questions, errors: errors.length });
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
