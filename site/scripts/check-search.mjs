import { parse } from 'parse5';

// Compare the public pages and error response with the actual generated URLs.
export function checkSearch(pages, sitemap, missing, read) {
  const errors = [];
  const urls = new Set(pages.map(page => page.path));
  const origin = 'https://choorai.com';
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  if (locs.length !== urls.size || new Set(locs).size !== urls.size) errors.push('Sitemap count or duplicates');
  const titles = new Set(), descriptions = new Set();
  for (const { path, links } of pages) {
    const html = read(path);
    const check = (ok, label) => { if (!ok) errors.push(path + ' ' + label); };
    check(locs.includes(origin + path), 'missing from sitemap');
    const tags = parse(html).childNodes.find(n => n.tagName === 'html').childNodes
      .find(n => n.tagName === 'head').childNodes;
    const attr = (n, key) => n?.attrs?.find(item => item.name === key)?.value;
    const find = (tag, key, value) => tags.find(n => n.tagName === tag && attr(n, key) === value);
    const title = tags.find(n => n.tagName === 'title')?.childNodes[0]?.value;
    const description = attr(find('meta', 'name', 'description'), 'content');
    check(title?.trim() && !titles.has(title), 'missing or repeated title');
    check(description?.trim() && !descriptions.has(description), 'missing or repeated description');
    titles.add(title);
    descriptions.add(description);
    check(attr(find('link', 'rel', 'canonical'), 'href') === origin + path, 'canonical');
    for (const { href } of links) {
      let target;
      try {
        target = new URL(href, origin + path);
      } catch {
        continue; // validate() reports malformed links.
      }
      if (target.origin === origin && urls.has(target.pathname + '/')) {
        errors.push(path + ' indirect link ' + href);
      }
    }
    for (const tag of tags.filter(n => attr(n, 'type') === 'application/ld+json')) {
      const data = JSON.parse(tag.childNodes[0].value);
      if (data['@type'] === 'Article') {
        check(data.mainEntityOfPage?.['@id'] === origin + path, 'article URL');
        if (data.dateModified) {
          check(/^\d{4}-\d{2}-\d{2}$/.test(data.dateModified) &&
            html.includes('datetime="' + data.dateModified + '"'), 'unverified modification date');
        }
      }
    }
  }
  if (!missing.includes('content="noindex"') || !missing.includes('lang="en"') ||
      !missing.includes('lang="ko"') || !missing.includes('data-pagefind-ignore')) {
    errors.push('Expected bilingual, non-indexable 404 page');
  }
  for (const path of ['/', '/map/', '/fix/', '/en/', '/en/map/', '/en/fix/']) {
    if (!urls.has(path) || !missing.includes('href="' + path + '"')) errors.push('Missing recovery link ' + path);
  }
  return errors;
}
