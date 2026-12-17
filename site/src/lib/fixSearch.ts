// Index only the public ErrorCard messages at build time. No page source goes to the browser.
export function errorMessages(source: string | undefined, slug: string): string[] {
  if (!source) throw new Error(`Missing troubleshooting page: ${slug}`);
  const cards = source.split(/<ErrorCard\b/).slice(1);
  return cards.map(card => {
    const tag = card.split('/>', 1)[0];
    const message = tag.match(/\berrorMessage\s*=\s*(["'])(.*?)\1/s)?.[2];
    if (!message?.trim()) throw new Error(`Expected a literal ErrorCard message in ${slug}`);
    return message;
  });
}

export function normalizeSearch(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

// Preserve literal index fields for partial matches while accepting common log prefixes.
export function normalizeQuery(text: string): string {
  return normalizeSearch(text)
    .replace(/^http (?=[45]\d{2}\b)/, '')
    .replace(/^npm err! (?=code\b)/, 'npm error ');
}
