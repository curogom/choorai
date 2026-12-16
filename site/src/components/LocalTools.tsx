import { useId, useState } from 'react';
import { inputLimit, transform, type Tool } from '../lib/tools';

type Language = 'ko' | 'en';
type Pair = [string, string];
type Spec = {
  id: Tool; name: Pair; tip: Pair; modes: [string, string, string, string][];
  second?: string; lesson: string; link: Pair;
};

const tools: Spec[] = [
  {
    id: 'json', name: ['JSON 정리', 'JSON'], lesson: '/map/http-api/', link: ['API 응답 읽기', 'Read API responses'],
    tip: ['문법을 검사하고 들여쓰기를 바꿉니다. 숫자 표기와 키 순서는 유지합니다.', 'Validate syntax and adjust spacing. Number literals and key order stay intact.'],
    modes: [['pretty', '들여쓰기', 'Pretty print', '{"items":[{"id":1,"name":"Demo"}],"total":1}'],
      ['compact', '한 줄로', 'Compact', '{\n  "total": 1\n}']],
  },
  {
    id: 'time', name: ['시간 변환', 'Timestamp'], lesson: '/map/ops/logging/', link: ['로그의 시각 확인하기', 'Read a log timestamp'],
    tip: ['UTC 기준입니다. 유닉스 시간은 정수로, ISO 시각은 끝에 Z를 붙여 입력하세요.', 'Use UTC. Enter integer Unix values or an ISO timestamp ending in Z.'],
    modes: [['s', '초 → UTC', 'Seconds → UTC', '1704067200'], ['ms', '밀리초 → UTC', 'Milliseconds → UTC', '1704067200123'],
      ['iso', 'UTC → 유닉스', 'UTC → Unix', '2024-01-01T00:00:00.123Z']],
  },
  {
    id: 'url', name: ['URL 변환', 'URL'], lesson: '/map/spa-routing/', link: ['경로와 라우팅 배우기', 'Learn how paths work'],
    tip: ['경로 한 조각이나 쿼리 값 하나를 변환합니다. 공백은 %20, 더하기 기호는 %2B로 표현합니다.', 'Encode a single path segment or query value. A space becomes %20 and a plus sign becomes %2B.'],
    modes: [['encode', '인코딩', 'Encode', 'hello + 세계'], ['decode', '디코딩', 'Decode', 'hello%20%2B%20world']],
  },
  {
    id: 'base64', name: ['Base64', 'Base64'], lesson: '/map/auth-basics/', link: ['인증 기초 읽기', 'Read authentication basics'],
    tip: ['UTF-8 텍스트와 표준 Base64 사이를 변환합니다. 누구나 원문을 복원할 수 있어요.', 'Convert UTF-8 text to standard Base64 and back. Anyone can recover the original text.'],
    modes: [['encode', '인코딩', 'Encode', 'Choorai 🌱'], ['decode', '디코딩', 'Decode', 'Q2hvb3JhaQ==']],
  },
  {
    id: 'diff', name: ['텍스트 비교', 'Diff'], lesson: '/map/git/', link: ['Git 변경 이력 배우기', 'Explore Git changes'],
    tip: ['각 입력은 400줄까지 비교합니다. − 삭제, + 추가입니다. 줄바꿈 방식의 차이는 무시합니다.', 'Compare up to 400 lines per side. − marks removed lines and + marks additions. Line ending styles are ignored.'],
    modes: [['diff', '줄 단위 비교', 'Compare lines', 'const title = "Demo";\nshow(title);']],
    second: 'const title = "Choorai";\nshow(title);',
  },
];
const messages: Record<string, Pair> = {
  empty: ['변환할 값을 입력하세요.', 'Enter a value.'],
  json: ['JSON 문법을 확인하세요. 키에 큰따옴표를 쓰고 마지막 쉼표를 빼세요.', 'Check the JSON syntax. Double-quote keys and remove trailing commas.'],
  depth: ['중첩을 64단계 이하로 줄이세요.', 'Use at most 64 nesting levels.'],
  limit: ['입력이나 결과가 너무 큽니다. 작은 예시로 나눠 보세요.', 'Input or output too large. Try a smaller example.'],
  iso: ['예시처럼 실제 UTC 날짜와 시간을 입력하세요. 예) 2024-01-01T00:00:00Z', 'Use a valid UTC timestamp such as 2024-01-01T00:00:00Z.'],
  time: ['단위와 정수 값을 확인하세요. 0000~9999년까지 지원합니다.', 'Check the unit and integer value. Years 0000–9999 are supported.'],
  url: ['% 뒤의 두 자리 16진수와 UTF-8 인코딩을 확인하세요.', 'Check for valid percent escapes and UTF-8 text.'],
  base64: ['표준 Base64로 인코딩된 UTF-8 텍스트를 사용하세요.', 'Use standard Base64 containing UTF-8 text.'],
  lines: ['양쪽 각각 400줄 이내로 줄이세요.', 'Limit each side to 400 lines.'],
};
const button = 'min-h-11 rounded-lg border px-4 py-2 text-sm font-bold';
const field = 'mt-2 block w-full rounded-lg border border-border bg-background p-3 font-mono text-sm text-white';

function Workspace({ tool, lang }: { tool: Spec; lang: Language }) {
  const [mode, setMode] = useState(0);
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [copy, setCopy] = useState('');
  const base = useId();
  const en = lang === 'en', i = en ? 1 : 0;
  const diff = tool.id === 'diff';
  const active = tool.modes[mode];
  const resetOutput = () => { setCopy(''); setResult(null); setError(''); };
  const run = () => {
    resetOutput();
    if (!left && !right) return setError(messages.empty[i]);
    try { setResult(transform(tool.id, active[0], left, right)); }
    catch (e) { setError((messages[(e as Error).message] || messages.limit)[i]); }
  };
  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(result ?? '');
      setCopy(en ? 'Copied.' : '복사했습니다.');
    } catch { setCopy(en ? 'Select the result and copy it manually.' : '결과를 선택해 직접 복사해 주세요.'); }
  };

  return <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6" id={'tool-'+tool.id} data-tool={tool.id}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-bold">{tool.name[i]}</h2>
      {!diff && <label className="text-sm">{en ? 'Action' : '변환 방식'}
        <select className="ml-2 min-h-11 rounded-lg border border-border bg-background px-2"
          value={mode} onChange={event => { setMode(Number(event.target.value)); resetOutput(); }}>
          {tool.modes.map(([id, ko, english], n) => <option key={id} value={n}>{en ? english : ko}</option>)}
        </select>
      </label>}
    </div>
    <p className="text-sm text-slate-300">{tool.tip[i]}</p>
    <div className={diff ? 'grid gap-4 lg:grid-cols-2' : ''}>
      <label htmlFor={base}>{diff ? (en ? 'Before' : '변경 전') : (en ? 'Input' : '입력')}
        <textarea id={base} className={field} rows={6} autoComplete="off" spellCheck={false} placeholder={active[3]}
          value={left} onChange={e => { setLeft(e.target.value); resetOutput(); }} />
      </label>
      {diff && <label htmlFor={base+'-right'}>{en ? 'After' : '변경 후'}
        <textarea id={base+'-right'} className={field} rows={6} autoComplete="off" spellCheck={false} placeholder={tool.second}
          value={right} onChange={e => { setRight(e.target.value); resetOutput(); }} />
      </label>}
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="button" data-run className={button+' border-primary bg-primary text-background'} onClick={run}>
        {diff ? (en ? 'Compare' : '비교하기') : (en ? 'Convert' : '변환하기')}
      </button>
      <button type="button" data-example disabled={!!left || !!right} className={button+' border-border disabled:opacity-50'}
        onClick={() => { setLeft(active[3]); setRight(tool.second || ''); resetOutput(); }}>{en ? 'Load example' : '예시 넣기'}</button>
      <button type="button" data-clear className={button+' border-border'}
        onClick={() => { setLeft(''); setRight(''); resetOutput(); }}>{en ? 'Clear' : '비우기'}</button>
    </div>
    <p className="text-xs text-slate-300">{en ? 'Per input' : '입력 칸마다'} ≤ {inputLimit.toLocaleString('en-US')} {en ? 'UTF-16 units. Clear the input fields to load an example.' : 'UTF-16 단위 · 예시는 입력을 비운 뒤 넣을 수 있어요.'}</p>
    {error && <p role="alert" className="text-amber-200">{error}</p>}
    {result !== null && <div>
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-bold">{en ? 'Result' : '결과'}</h3>
        <button type="button" className="min-h-11 text-sm font-bold text-primary" onClick={copyText}>{en ? 'Copy' : '복사'}</button>
      </div>
      <pre className={field+' max-h-96 overflow-auto whitespace-pre-wrap [overflow-wrap:anywhere]'} tabIndex={0}>{result}</pre>
    </div>}
    <p role="status" className="text-sm text-emerald-300">{copy || (result !== null
      ? diff && !/^[+-] /m.test(result) ? (en ? 'No differences.' : '차이가 없습니다.') : (en ? 'Result ready.' : '결과를 확인하세요.') : '')}</p>
    <a className="inline-block py-2 text-primary hover:underline" href={(en ? '/en' : '') + tool.lesson}>{tool.link[i]} →</a>
  </section>;
}

export default function LocalTools({ lang }: { lang: Language }) {
  const [selected, select] = useState<Tool>('json');
  const en = lang === 'en';
  return <div className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-8">
    <h1 className="text-3xl font-black">Choorai Tools</h1>
    <p className="text-slate-300">{en ? 'Inputs stay in this tab while you switch tools. The tools do not send or save them. Use sample data and leave out secrets.' : '도구를 바꿔도 입력은 이 탭에 남습니다. 도구는 내용을 전송하거나 저장하지 않아요. 비밀값을 제외한 예시로 연습하세요.'}</p>
    <div className="flex flex-wrap gap-2" role="group" aria-label={en ? 'Choose a tool' : '도구 선택'}>
      {tools.map(tool => <button key={tool.id} type="button" aria-pressed={selected===tool.id} onClick={() => select(tool.id)}
        className={button+(selected===tool.id ? ' border-primary bg-primary/10 text-primary' : ' border-border')}>{tool.name[en ? 1 : 0]}</button>)}
    </div>
    {tools.map(tool => <div key={tool.id} hidden={tool.id !== selected}><Workspace tool={tool} lang={lang} /></div>)}
  </div>;
}
