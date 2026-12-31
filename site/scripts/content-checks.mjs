import { parse } from 'parse5';

const origin = 'https://choorai.com';
const skip = new Set(['script', 'style', 'template', 'noscript', 'svg']);
const attr = (node, key) => node.attrs?.find(item => item.name === key)?.value;
const locale = path => path.startsWith('/en/') ? 'en' : 'ko';
const base = path => path.replace(/^\/en\//, '/');
const normalize = path => path.endsWith('/') || /\.\w+$/.test(path) ? path : path + '/';

// Keep explicit contracts so losing the same feature in BOTH locales also fails.
const tracks = ['track:frontend', 'track:backend'];
export const lessons = {
  '/lab/': ['NetworkLab', 'section#routing', 'section#api', 'section#cors', 'section#review'],
  '/fix/http-401-403/': ['details#diagnosis'],
  '/fix/npm-install/': ['details#diagnosis'],
  '/fix/spa-404/': ['details#guide-practice'],
  '/fix/preflight-405/': ['details#guide-practice'],
  '/fix/cors/': ['details#guide-practice'],
  '/fix/failed-to-fetch/': ['details#guide-practice', 'direct API lab link', 'section#fetch-check'],
  '/map/ops/logging/': ['CodeBlock', '#first-output', '#second-output', '#original-line', '#replacement-line'],
  '/map/runtime/health-readiness/': ['CodeBlock', '#first-output', '#second-output', '#original-line', '#replacement-line'],
  '/map/ops/cost-guardrail/': ['CodeBlock', '#first-output', '#second-output', '#original-line', '#replacement-line'],
  '/map/ops/alerts/': ['CodeBlock', '#first-output', '#second-output', '#original-line', '#replacement-line'],
  '/map/ops/backup-restore/': ['CodeBlock', '#first-output', '#second-output', '#original-line', '#replacement-line'],
  '/map/runtime/secret-manager/': ['CodeBlock', '#first-output', '#second-output', '#original-line', '#replacement-line'],
  '/map/auth-basics/': ['2 code examples'],
  '/map/cors-basics/': ['2 code examples', 'details#guide-practice'],
  '/map/deploy-basics/': ['2 code examples'],
  '/map/frontend-data-flow/': ['2 code examples'],
  '/tools/': ['LocalTools', 'textarea', 'section#tool-json', 'section#tool-time', 'section#tool-url', 'section#tool-base64', 'section#tool-diff'],
  '/map/http-api/': ['2 code examples'],
  '/map/package-basics/': ['2 code examples'],
  '/map/spa-routing/': ['2 code examples', 'details#guide-practice'],
  '/map/testing-basics/': ['2 code examples'],
  '/learn/web-button/': ['ButtonMessageLesson', 'textarea#button-lesson-html', 'textarea#button-lesson-css', 'textarea#button-lesson-javascript'],
  '/project/memo/': ['ProjectStudio', 'input#preview-note-input', 'details#memo-review'],
  '/learn/sql/': ['SqlPractice', 'select#sql-question-picker', 'textarea#sql-answer'],
  '/check/': ['SkillCheck', 'section#skill-check'],
  '/path/mission/': ['MissionCheckpoints', '14 checkpoints', 'section#project-verification'],
  '/path/mission/complete/': ['MissionSummary', 'textarea'],
  '/path/60min/': ['ChallengeProgressBar', ...tracks],
  '/start/60min/frontend/react/': tracks,
  '/start/60min/frontend/vue/': tracks,
  '/start/60min/backend/fastapi/': tracks,
  '/start/60min/backend/hono/': tracks,
  '/start/60min/connect/': [...tracks, 'h2#retry'],
  '/start/60min/deploy/': [...tracks, 'section#verify-deploy'],
  '/start/60min/complete/': ['ChallengeCompletionSummary', ...tracks],
  '/path/ai-builder/': ['#ai-harness', '#ai-rag', '#ai-skill', '#ai-local-llm'],
};

export function inspect(path, html) {
  const ids = new Set(), features = new Set(), links = [], words = [], headings = [];
  const checkpoints = new Set(), examples = new Set(), languageAnchors = new Set();
  let lang, redirect, mains = 0, sqlLang, untranslatedHeading = false;
  function visit(node, main = false, prose = true, heading = null, language = '', example = null) {
    const tag = node.tagName;
    if (skip.has(tag)) return;
    if (tag === 'html') lang = attr(node, 'lang');
    language = attr(node, 'lang') || language;
    if (tag === 'meta' && attr(node, 'http-equiv')?.toLowerCase() === 'refresh') {
      redirect = attr(node, 'content')?.match(/url\s*=\s*(.+)/i)?.[1] || '';
    }
    const id = attr(node, 'id');
    if (id) ids.add(id);
    if (id && attr(node, 'data-language-anchor') !== undefined) languageAnchors.add(id);
    if (tag === 'main') {
      main = true;
      mains++;
    }
    if (tag === 'a' && attr(node, 'href') !== undefined) links.push({ href: attr(node, 'href'), main });
    if (main) {
      if (['h1', 'h2', 'h3'].includes(tag)) heading = tag;
      if (tag === 'h1') headings.push('');
      if (tag === 'a' && attr(node, 'href') === (locale(path) === 'en' ? '/en/lab/#api' : '/lab/#api')) {
        let parent = node.parentNode;
        while (parent && parent.tagName !== 'details') parent = parent.parentNode;
        if (!parent && attr(node, 'data-guide-next') === undefined) features.add('direct API lab link');
      }
      if (tag === 'pre') features.add('pre');
      if (tag === 'input' && attr(node, 'type') === 'checkbox' && id?.startsWith('mission-check-')) {
        checkpoints.add(id);
      }
      if (id) {
        features.add('#' + id);
        features.add(tag + '#' + id);
      }
      if (tag === 'select' && attr(node, 'data-track')) features.add('track:' + attr(node, 'data-track'));
      if (tag === 'textarea') features.add('textarea');
      if (tag === 'astro-island') {
        const component = attr(node, 'component-url')?.split('/').pop().split('.')[0];
        // The shared feedback form is not a lesson editor.
        if (component === 'FeedbackBox') main = false;
        else if (component) features.add(component);
        if (component === 'CodeBlock') example = node;
        if (component === 'SqlPractice') sqlLang = language;
      }
      if (example && tag === 'code' && node.childNodes.some(child => child.value?.trim())) examples.add(example);
      if (['pre', 'code', 'textarea'].includes(tag)) prose = false;
      if (node.nodeName === '#text') {
        if (heading && prose && language === 'en' && /[가-힣]/.test(node.value)) untranslatedHeading = true;
        if (heading === 'h1') headings[headings.length - 1] += node.value;
        if (prose) words.push(node.value);
      }
    }
    for (const child of node.childNodes || []) visit(child, main, prose, heading, language, example);
  }
  visit(parse(html));
  const text = words.join(' ').replace(/\s+/g, ' ');
  if (examples.size >= 2) features.add('2 code examples');
  if (checkpoints.size === 14) features.add('14 checkpoints');
  const signals = {
    TLDR: /TL;DR/i.test(text),
    Prompt: features.has('PromptBox'),
    Checklist: features.has('Checklist'),
    Code: features.has('CodeBlock') || features.has('pre'),
    Steps: features.has('Stepper') || /단계|\bstep\s*\d/i.test(text),
    Verification: /완료 조건|검증|성공!|확인 방법|\b(verify|verification|success criteria|definition of done|completion criteria)\b/i.test(text),
  };
  return { path, lang, redirect, mains, ids, languageAnchors, headings, links, features, sqlLang, untranslatedHeading, signals };
}

export function validate(pages, assets = new Set(), required = lessons) {
  const routes = new Map(pages.map(page => [page.path, page]));
  const errors = new Set();
  let internal = 0, fragments = 0;
  function check(page, href, main, redirect = false) {
    const fail = why => errors.add(`${page.path} → ${href}: ${why}`);
    try {
      if (!href.trim()) return fail('empty destination');
      const url = new URL(href, origin + page.path);
      if (url.origin !== origin) {
        if (redirect) fail('unexpected external redirect');
        return;
      }
      internal++;
      const path = normalize(url.pathname);
      const target = routes.get(path);
      if (!target) {
        if (!assets.has(url.pathname) || redirect) fail('missing destination');
        return;
      }
      if (redirect && target.redirect !== undefined) fail('redirect chain or loop');
      if (main && locale(path) !== locale(page.path)) fail('wrong locale');
      if (url.hash) {
        fragments++;
        if (!target.ids.has(decodeURIComponent(url.hash.slice(1)))) fail('missing anchor');
      }
    } catch {
      fail('malformed link');
    }
  }
  for (const path of Object.keys(required)) {
    if (!routes.has(path) || routes.get(path).redirect !== undefined) errors.add(`${path}: missing lesson`);
  }
  const active = pages.filter(page => page.redirect === undefined);
  for (const page of pages) {
    const { path, redirect, lang, mains, headings, features } = page;
    if (redirect !== undefined) {
      check(page, redirect, false, true);
      continue;
    }
    const fail = why => errors.add(`${path}: ${why}`);
    if (lang !== locale(path)) fail('incorrect html lang');
    if (page.untranslatedHeading) fail('unmarked Korean text in an English heading');
    if (mains !== 1) fail('expected one main');
    if (!headings.some(title => title.trim())) fail('missing main heading');
    const pair = locale(path) === 'ko' ? '/en' + path : base(path);
    const translated = routes.get(pair);
    if (!translated || translated.redirect !== undefined) fail('missing translation ' + pair);
    else {
      for (const id of page.languageAnchors) {
        if (!translated.languageAnchors.has(id)) fail('missing translated section ' + pair + '#' + id);
      }
    }
    for (const feature of required[base(path)] || []) {
      if (!features.has(feature)) fail('missing ' + feature);
    }
    if (path === '/en/learn/sql/' && page.sqlLang !== 'ko') fail('Korean SQL practice needs lang=ko');
    for (const link of page.links) check(page, link.href, link.main);
  }
  return { active, internal, fragments, errors: [...errors] };
}
