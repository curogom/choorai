export type Tool = 'json' | 'time' | 'url' | 'base64' | 'diff';
export const inputLimit = 50000;
const outputLimit = 300000;

// JSON.parse validates syntax. Format the original tokens so large integers,
// exponent notation and repeated object keys survive the transformation.
function formatJSON(input: string, compact: boolean) {
  try { JSON.parse(input); } catch { throw Error('json'); }
  const tokens = input.match(/"(?:[^"\\]|\\.)*"|[\[\]{},:]|[^\s\[\]{},:"]+/g)!;
  let result = '', depth = 0;
  const line = () => compact ? '' : '\n' + '  '.repeat(depth);
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '{' || t === '[') {
      if (++depth > 64) throw Error('depth');
      result += t;
      if (!['}', ']'].includes(tokens[i + 1])) result += line();
    } else if (t === '}' || t === ']') {
      depth--;
      if (!['{', '['].includes(tokens[i - 1])) result += line();
      result += t;
    } else if (t === ',') result += t + line();
    else if (t === ':') result += compact ? ':' : ': ';
    else result += t;
    if (result.length > outputLimit) throw Error('limit');
  }
  return result;
}

function time(input: string, mode: string) {
  const text = input.trim();
  if (mode === 'iso') {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(text)) throw Error('iso');
    const date = new Date(text);
    if (isNaN(date.getTime()) || date.toISOString() !== text.replace(/(\d\d:\d\d:\d\d)Z$/, '$1.000Z')) throw Error('iso');
    return (date.getTime()/1000) + ' s\n' + date.getTime() + ' ms';
  }
  if (!/^-?\d+$/.test(text)) throw Error('time');
  const date = new Date(Number(text) * (mode === 'ms' ? 1 : 1000));
  if (isNaN(date.getTime()) || date.getUTCFullYear() < 0 || date.getUTCFullYear() > 9999) throw Error('time');
  return date.toISOString();
}

function base64(text: string, decode: boolean) {
  if (!decode) {
    const bytes = new TextEncoder().encode(text);
    let data = '';
    for (const byte of bytes) data += String.fromCharCode(byte);
    return btoa(data);
  }
  try {
    const normalized = text.replace(/[\t\r\n ]/g, '');
    if (!normalized) throw Error();
    const bytes = atob(normalized);
    if (btoa(bytes).replace(/=+$/, '') !== normalized.replace(/=+$/, '')) throw Error();
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
      .decode(Uint8Array.from(bytes, c => c.charCodeAt(0)));
  } catch { throw Error('base64'); }
}

function lineDiff(left: string, right: string) {
  const lines = (s: string) => s === '' ? [] : s.split(/\r\n?|\n/);
  const a = lines(left), b = lines(right);
  if (a.length > 400 || b.length > 400) throw Error('lines');
  const lcs = Array.from({length: a.length + 1}, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; --i) {
    for (let j = b.length - 1; j >= 0; --j) {
      lcs[i][j] = a[i] === b[j] ? 1 + lcs[i+1][j+1] : Math.max(lcs[i+1][j], lcs[i][j+1]);
    }
  }
  let i = 0, j = 0;
  const result: string[] = [];
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      result.push('  ' + a[i++]);
      j++;
    } else if (i < a.length && (j === b.length || lcs[i+1][j] >= lcs[i][j+1])) result.push('- ' + a[i++]);
    else result.push('+ ' + b[j++]);
  }
  return result.join('\n');
}

export function transform(tool: Tool, mode: string, input: string, other = ''): string {
  if (input.length > inputLimit || other.length > inputLimit) throw Error('limit');
  if (tool === 'diff') return lineDiff(input, other);
  if (!input) throw Error('empty');
  switch (tool) {
    case 'json': return formatJSON(input, mode === 'compact');
    case 'time': return time(input, mode);
    case 'url':
      try { return mode === 'decode' ? decodeURIComponent(input) : encodeURIComponent(input); }
      catch { throw Error('url'); }
    case 'base64': return base64(input, mode === 'decode');
  }
}
