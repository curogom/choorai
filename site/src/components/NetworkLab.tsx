import { useState, type ReactNode } from 'react';
import { api, cors, labIds, passes, routing, type Lab, type Observation, type Origin, type Policy, type Port } from '../lib/learning/networkLab';

type Locale = 'ko' | 'en';

function Options<T extends string | number | boolean>({ title, name, options, value, onChange }: {
  title: string; name: string; options: [T, string][]; value: T; onChange: (v: T) => void;
}) {
  return <fieldset className="min-w-0">
    <legend className="mb-2 text-sm font-bold text-slate-200">{title}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map(([key, label]) => (
        <label key={String(key)} className={'flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-primary ' +
          (value === key ? 'border-primary bg-primary/10 text-white' : 'border-border text-slate-300 hover:border-primary')}>
          <input type="radio" className="shrink-0 accent-primary" name={name} value={String(key)}
            checked={key === value} onChange={() => onChange(key)} />
          {label}
        </label>
      ))}
    </div>
  </fieldset>;
}

function Results({ rows, lang }: { rows: Observation[]; lang: Locale }) {
  const en = lang === 'en';
  return <ol aria-label={en ? 'Simulated request trace' : '모의 요청 처리 결과'} className="divide-y divide-border">
    {rows.map(({ request, response, expected }) => {
      const matched = response === expected;
      const long = Math.max(response.length, expected.length) > 14;
      return <li key={request} className="p-3 sm:px-2">
        <div className="flex items-start gap-2">
          <span className={matched ? 'text-emerald-300' : 'text-amber-200'} aria-hidden="true">{matched ? '✓' : '!'}</span>
          <span className="sr-only">{matched ? (en ? 'Match' : '일치') : (en ? 'Mismatch' : '불일치')}</span>
          <code className="text-xs font-bold text-white sm:text-sm">{request}</code>
        </div>
        <dl className={'mt-2 grid gap-1 text-xs ' + (long ? 'grid-cols-1' : 'grid-cols-2')}>
          <div className={'flex gap-1 ' + (long ? 'items-baseline' : 'flex-col')}>
            <dt className="w-14 shrink-0 text-slate-400">{en ? 'Now' : '현재'}</dt>
            <dd className={'font-mono font-bold ' + (matched ? 'text-emerald-300' : 'text-amber-200')}>{response}</dd>
          </div>
          <div className={'flex gap-1 ' + (long ? 'items-baseline' : 'flex-col')}>
            <dt className="w-14 shrink-0 text-slate-400">{en ? 'Target' : '목표'}</dt>
            <dd className="font-mono text-slate-200">{expected}</dd>
          </div>
        </dl>
      </li>;
    })}
  </ol>;
}

export default function NetworkLab({ lang }: { lang: Locale }) {
  const en = lang === 'en';
  const prefix = en ? '/en' : '';
  const [policy, setPolicy] = useState<Policy>('files');
  const [running, setRunning] = useState(false);
  const [port, setPort] = useState<Port>(8001);
  const [origin, setOrigin] = useState<Origin>('http://localhost:5174');
  const [optionsEnabled, setOptions] = useState(false);

  const labs: Record<Lab, {
    name: string; task: string; controls: ReactNode; rows: Observation[]; hint: string;
    solved: string; reset: () => void; guide: string;
  }> = {
    routing: {
      name: en ? 'Refresh a screen' : '새로고침 404 고치기',
      task: en ? 'The router knows /settings. The server only has index.html and app.js. Restore Settings on refresh and keep missing scripts at 404.'
        : '라우터에는 /settings가 있지만 서버에는 index.html과 app.js만 있어요. 새로고침하면 설정 화면이 열리고, 없는 스크립트는 404가 되게 해 보세요.',
      controls: <Options<Policy> title={en ? 'Serve index.html for…' : 'index.html을 제공할 대상'} name="policy" value={policy} onChange={setPolicy}
        options={[['files', en ? 'Existing files only' : '실제 파일만'], ['all', en ? 'Every missing path' : '없는 경로 전부'], ['screens', en ? 'App screens only' : '앱 화면 경로만']]} />,
      rows: routing(policy),
      hint: policy === 'files'
        ? (en ? 'A refresh asks the server for /settings. Which rule will load the router?' : '새로고침은 서버에 /settings를 요청해요. 어떤 규칙이면 라우터가 로드될까요?')
        : (en ? 'The missing script got HTML. Compare the two paths under /assets/.' : '없는 스크립트에 HTML이 왔어요. /assets/ 아래 두 경로를 비교하세요.'),
      solved: en ? 'The router can restore Settings. Real files still load and missing scripts stay missing.' : '라우터가 설정 화면을 복원하고, 있는 파일과 없는 파일도 구분할 수 있어요.',
      reset: () => setPolicy('files'), guide: '/fix/spa-404/',
    },
    api: {
      name: en ? 'Reconnect the API' : 'API 연결 복구하기',
      task: en ? 'The API listens on port 8000 when running. Make Demo appear, then stop and restart the server to reproduce the failure.'
        : 'API는 켜지면 8000번에서 기다려요. Demo를 표시한 뒤 서버를 껐다 켜서 오류와 복구를 재현하세요.',
      controls: <>
        <Options<boolean> title={en ? 'API server' : 'API 서버'} name="running" value={running} onChange={setRunning}
          options={[[false, en ? 'Stopped' : '정지'], [true, en ? 'Running' : '실행']]} />
        <Options<Port> title={en ? 'Port requested by the app' : '화면에서 요청할 포트'} name="port" value={port} onChange={setPort}
          options={[[8000, '8000'], [8001, '8001']]} />
      </>,
      rows: api(running, port),
      hint: !running ? (en ? 'No server is listening. Start the API first.' : '요청을 받을 서버가 없어요. 먼저 API를 켜세요.')
        : (en ? 'The API is up. Compare the requested port with 8000.' : '서버는 실행 중이에요. 요청 포트가 8000과 같은지 보세요.'),
      solved: en ? 'The list arrived as JSON. Stop the server to see which step fails first.' : '목록을 JSON으로 받았어요. 서버를 끄면 어느 단계부터 실패하는지 살펴보세요.',
      reset: () => { setRunning(false); setPort(8001); }, guide: '/fix/failed-to-fetch/',
    },
    cors: {
      name: en ? 'Unblock a JSON POST' : 'POST가 멈춘 곳 찾기',
      task: en ? 'The page runs at http://localhost:5173. Allow its JSON POST. This simulation starts with an empty preflight cache and assumes POST and Content-Type are allowed.'
        : '화면 주소는 http://localhost:5173입니다. JSON POST가 전송되도록 설정하세요. 여기서는 사전 요청 캐시가 없고 POST와 Content-Type은 허용돼 있어요.',
      controls: <>
        <Options<boolean> title={en ? 'Handle OPTIONS' : 'OPTIONS 처리'} name="options" value={optionsEnabled} onChange={setOptions}
          options={[[false, en ? 'Reject' : '거부'], [true, en ? 'Allow' : '허용']]} />
        <Options<Origin> title={en ? 'Allowed origin' : '응답에서 허용할 출처'} name="origin" value={origin} onChange={setOrigin}
          options={[['http://localhost:5173', 'http://localhost:5173'], ['http://localhost:5174', 'http://localhost:5174']]} />
      </>,
      rows: cors(origin, optionsEnabled),
      hint: !optionsEnabled ? (en ? 'The server rejects the preflight. Allow OPTIONS first.' : '서버가 사전 요청을 거부했어요. 먼저 OPTIONS를 허용하세요.')
        : (en ? 'A 204 alone is not enough. Match the port to the page origin.' : '204가 와도 출처가 다르면 멈춰요. 화면 주소와 포트를 맞추세요.'),
      solved: en ? 'Preflight passed and the server created the example project. Real servers may also use 200 for preflight.' : '사전 요청이 통과해 예시 프로젝트가 생성됐어요. 실제 서버는 사전 요청에 200을 줄 수도 있어요.',
      reset: () => { setOptions(false); setOrigin('http://localhost:5174'); },
      guide: optionsEnabled ? '/fix/cors/' : '/fix/preflight-405/',
    },
  };
  const matched = labIds.filter(id => passes(labs[id].rows)).length;
  return <div className="mx-auto max-w-4xl space-y-7 px-4 py-8 [overflow-wrap:anywhere] sm:px-8">
    <header>
      <p className="font-mono text-sm font-bold tracking-widest text-primary">CHOORAI LAB</p>
      <h1 className="mb-3 mt-2 text-3xl font-black text-white">{en ? 'Follow a web request' : '웹 요청은 어디서 멈췄을까?'}</h1>
      <p className="text-slate-300">{en ? 'Change a setting to compare the result with the target. These examples simulate requests locally. A dash means the value is unavailable. Reload to reset.' : '설정을 바꿔 현재 결과와 목표를 맞춰 보세요. 실제 요청을 보내지 않는 모의 실험입니다. 대시(—)는 확인할 값이 없다는 뜻이에요. 새로고침하면 초기화됩니다.'}</p>
      <noscript>{en ? 'Enable JavaScript to change settings. The guides below still work.' : '설정을 바꾸려면 자바스크립트를 켜세요. 아래 문서 링크는 그대로 이용할 수 있습니다.'}</noscript>
    </header>
    <nav aria-label={en ? 'Experiments' : '실험 선택'} className="grid gap-2 sm:grid-cols-3">
      {labIds.map((id, i) => <a key={id} href={'#' + id} className="rounded-xl border border-border bg-surface p-3 hover:border-primary">
        <span className="mr-2 font-mono text-primary">0{i + 1}</span>{labs[id].name}
        {passes(labs[id].rows) && <span className="ml-2 text-emerald-300">✓</span>}
      </a>)}
    </nav>
    {labIds.map((id, i) => {
      const lab = labs[id];
      const ok = passes(lab.rows);
      const next = labIds[i + 1];
      return <section key={id} id={id} aria-labelledby={id+'-title'} className="scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-surface target:border-primary/70">
        <div className="space-y-2 px-4 pt-5 sm:px-6">
          <h2 id={id+'-title'} className="text-xl font-bold"><span className="mr-3 font-mono text-primary">0{i + 1}</span>{lab.name}</h2>
          <p className="text-sm leading-relaxed text-slate-300">{lab.task}</p>
        </div>
        <div className="grid gap-5 p-4 sm:p-6 xl:grid-cols-[2fr_3fr]">
          <div className="min-w-0 space-y-4">{lab.controls}</div>
          <div className="min-w-0 rounded-xl border border-border bg-background p-1 sm:px-3">
            <Results lang={lang} rows={lab.rows} />
          </div>
        </div>
        <div className="px-4 pb-3 sm:px-6">
          <p role="status" aria-atomic="true" className={'rounded-lg border-l-4 p-3 text-sm leading-relaxed ' + (ok ? 'border-emerald-400 bg-emerald-400/10 text-emerald-100' : 'border-amber-300 bg-amber-300/5 text-amber-100')}>
            <strong>{ok ? (en ? 'Matched' : '목표 일치') : (en ? 'Hint' : '힌트')}</strong> · {ok ? lab.solved : lab.hint}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 text-sm">
            <button type="button" onClick={lab.reset} className="py-3 text-slate-300 underline">{en ? 'Reset experiment' : '이 실험 초기화'}</button>
            <a className="py-3 text-primary hover:underline" href={prefix + lab.guide}>{en ? 'Read the guide' : '원인과 해결 방법'}</a>
            {ok && next && <a className="py-3 font-bold text-primary hover:underline" href={'#'+next}>{en ? 'Next experiment' : '다음 실험'} →</a>}
          </div>
        </div>
      </section>;
    })}
    <footer className="space-y-3 rounded-xl border border-border p-5">
      <p className="font-bold" role="status">{en ? 'Experiments matching the target' : '목표와 일치하는 실험'} · {matched} / {labIds.length}</p>
      <p className="text-sm text-slate-300">{en ? 'Have the frontend and API from the 60-minute course? Test the real connection. Otherwise start with setup.' : '60분 과정의 화면과 서버가 준비됐다면 실제 연결을 확인하세요. 처음이면 준비 단계에서 시작하세요.'}</p>
      <div className="flex flex-wrap gap-x-5 font-bold text-primary">
        <a href={prefix + '/start/60min/connect/#retry'} className="py-3 hover:underline">{en ? 'Test a real connection' : '실제 연결 확인'} →</a>
        <a href={prefix + '/path/60min/'} className="py-3 hover:underline">{en ? 'Start with setup' : '준비 단계부터'}</a>
      </div>
    </footer>
  </div>;
}
