import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { parse } from 'parse5';

// Only patch rendered anchors to known pages. Preserve code samples,
// attributes, encoded queries and fragments byte for byte.
export function canonicalLinks(html, routes) {
  const offsets = [];
  function visit(node) {
    if (['pre', 'code', 'template', 'script', 'style'].includes(node.tagName)) return;
    if (node.tagName === 'a') {
      const href = node.attrs.find(attr => attr.name === 'href')?.value ?? '';
      const path = href.split(/[?#]/, 1)[0];
      const loc = node.sourceCodeLocation?.attrs?.href;
      if (loc && path.startsWith('/') && !path.endsWith('/') && routes.has(path + '/')) {
        const raw = html.slice(loc.startOffset, loc.endOffset);
        const prefix = raw.match(/^href\s*=\s*["']?/i)?.[0];
        if (prefix && raw.slice(prefix.length).startsWith(path)) {
          offsets.push(loc.startOffset + prefix.length + path.length);
        }
      }
    }
    for (const child of node.childNodes ?? []) visit(child);
  }
  visit(parse(html, { sourceCodeLocationInfo: true }));
  let start = 0;
  const parts = [];
  for (const offset of offsets.sort((a, b) => a - b)) {
    parts.push(html.slice(start, offset), '/');
    start = offset;
  }
  return parts.join('') + html.slice(start);
}

export function canonicalPages(redirects) {
  return {
    name: 'canonical-pages',
    hooks: {
      'astro:build:done': ({ dir, pages }) => {
        const root = fileURLToPath(dir);
        const routes = new Set(pages.map(({ pathname }) => {
          const path = pathname.split('/').filter(Boolean).join('/');
          return path ? '/' + path + '/' : '/';
        }));
        for (const route of routes) {
          const file = resolve(root, '.' + route, 'index.html');
          const html = readFileSync(file, 'utf8');
          const result = canonicalLinks(html, routes);
          if (result !== html) writeFileSync(file, result);
        }
        // Direct redirects on Cloudflare Pages. Astro still provides static fallbacks.
        const rules = Object.entries(redirects).flatMap(([from, to]) => {
          if (!routes.has(to)) throw new Error('Missing redirect destination ' + to);
          return [from + ' ' + to + ' 301', from + '/ ' + to + ' 301'];
        });
        writeFileSync(resolve(root, '_redirects'), rules.join('\n') + '\n');
      },
    },
  };
}
