import { useReducer, useState, type ReactNode } from 'react';
import { api, changeApi, initialApi, type ApiSession, cors, labIds, passes, routing, type Lab, type Observation, type Origin, type Policy, type Port } from '../lib/learning/networkLab';
import Options from './NetworkOptions';
import RequestDiagnosis from './RequestDiagnosis';
import { useLabReview } from '../hooks/useLabReview';
import { ReviewChoice, ReviewPanel } from './LabReview';

type Locale = 'ko' | 'en';

function ApiSteps({ lang, step }: { lang: Locale; step: ApiSession['step'] }) {
  const en = lang === 'en';
  const labels = en ? ['Connect', 'Stop', 'Recover'] : ['연결', '중단', '복구'];
  const current = { connect: 0, stop: 1, restart: 2, done: 3 }[step];
  return <ol aria-label={en ? 'Simulation steps' : '모의 실험 단계'} className="grid grid-cols-3 gap-2 text-xs font-bold">
    {labels.map((label, i) => (
      <li key={label} aria-current={i === current ? 'step' : undefined}
        className={'flex items-center gap-1.5 border-t-2 pt-2 ' + (i < current ? 'border-emerald-400 text-emerald-300'
          : i === current ? 'border-primary text-primary' : 'border-border text-slate-400')}>
        {i < current ? <><span aria-hidden="true">✓</span><span className="sr-only">{en ? 'Done' : '완료'} </span></> : <span>{i + 1}</span>}
        {label}
      </li>
    ))}
  </ol>;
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
  const review = useLabReview();
  const [policy, setPolicy] = useState<Policy>('files');
  const [{ running, port, step }, dispatchApi] = useReducer(changeApi, initialApi);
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
      task: en ? 'The simulated API listens on port 8000. Get Demo to load, then stop and restart the server.'
        : '모의 API의 포트는 8000번이에요. Demo를 띄운 뒤 서버를 껐다 켜 보세요.',
      controls: <>
        <Options<boolean> title={en ? 'API server' : 'API 서버'} name="running" value={running}
          onChange={value => dispatchApi({ running: value })}
          options={[[false, en ? 'Stopped' : '정지'], [true, en ? 'Running' : '실행']]} />
        <Options<Port> title={en ? 'Port requested by the app' : '화면에서 요청할 포트'} name="port" value={port}
          onChange={value => dispatchApi({ port: value })}
          options={[[8000, '8000'], [8001, '8001']]} />
      </>,
      rows: api(running, port),
      hint: step === 'restart'
        ? (en ? 'Failed to fetch is back. Start the server again without changing the port.' : 'Failed to fetch가 다시 떴어요. 포트는 그대로 두고 서버를 실행하세요.')
        : running
          ? (en ? 'The server is on port 8000. The app is trying 8001. Match the ports.' : '서버는 8000번, 요청은 8001번이에요. 포트를 맞춰 보세요.')
          : (en ? 'The server is stopped. Select Running to start it.' : '서버가 꺼져 있어요. 실행을 선택하세요.'),
      solved: step === 'done'
        ? (en ? 'Demo is back. The simulated API returned 200 and the app read the JSON.' : 'Demo가 돌아왔어요. 모의 API가 200을 반환하고 화면이 JSON을 읽었어요.')
        : (en ? 'Demo loaded. Select Stopped and see what fails first.' : 'Demo가 보입니다. 정지를 선택하고 어디서 먼저 실패하는지 보세요.'),
      reset: () => dispatchApi('reset'), guide: '/fix/failed-to-fetch/',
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
  const isComplete = (id: Lab) => id === 'api' ? step === 'done' : passes(labs[id].rows);
  const completed = labIds.filter(isComplete).length;
  return <div className="mx-auto max-w-4xl space-y-7 px-4 py-8 [overflow-wrap:anywhere] sm:px-8">
    <header>
      <p className="font-mono text-sm font-bold tracking-widest text-primary">CHOORAI LAB</p>
      <h1 className="mb-3 mt-2 text-3xl font-black text-white">{en ? 'Follow a web request' : '웹 요청은 어디서 멈췄을까?'}</h1>
      <p className="text-slate-300">{en ? 'Change a setting to compare the result with the target. These examples simulate requests locally. A dash means the value is unavailable. Reload to reset attempts. A problem you save for later stays in this browser.' : '설정을 바꿔 현재 결과와 목표를 맞춰 보세요. 실제 요청을 보내지 않는 모의 실험입니다. 대시(—)는 확인할 값이 없다는 뜻이에요. 새로고침하면 시도가 초기화되고, 직접 저장한 복습 문제만 남아요.'}</p>
      {review.saved && <a href="#review" className="mt-2 inline-flex min-h-11 items-center text-sm font-bold underline" onClick={() => review.practiceNow(null)}>
        {en ? 'Try your saved problem' : '저장한 문제 다시 풀기'} →
      </a>}
      <noscript>{en ? 'Enable JavaScript to change settings. The guides below still work.' : '설정을 바꾸려면 자바스크립트를 켜세요. 아래 문서 링크는 그대로 이용할 수 있습니다.'}</noscript>
    </header>
    <nav aria-label={en ? 'Experiments' : '실험 선택'} className="grid gap-2 sm:grid-cols-3">
      {labIds.map((id, i) => <a key={id} href={'#' + id} className="rounded-xl border border-border bg-surface p-3 hover:border-primary">
        <span className="mr-2 font-mono text-primary">0{i + 1}</span>{labs[id].name}
        {isComplete(id) && <span className="ml-2 text-emerald-300">✓</span>}
      </a>)}
    </nav>
    {labIds.map((id, i) => {
      const lab = labs[id];
      const ok = passes(lab.rows);
      const next = labIds[i + 1];
      const isApi = id === 'api';
      const recovered = isApi && step === 'done';
      const status = !ok ? (en ? 'Hint' : '힌트')
        : recovered ? (en ? 'Recovered' : '복구 성공')
        : isApi ? (en ? 'Connected' : '연결 성공') : (en ? 'Matched' : '목표 일치');
      const feedback = (
        <p role="status" aria-atomic="true" className={'rounded-lg border-l-4 p-3 text-sm leading-relaxed ' + (ok ? 'border-emerald-400 bg-emerald-400/10 text-emerald-100' : 'border-amber-300 bg-amber-300/5 text-amber-100')}>
          <strong>{status}</strong> · {ok ? lab.solved : lab.hint}
        </p>
      );
      return <section key={id} id={id} data-language-anchor="" aria-labelledby={id+'-title'} className="scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-surface target:border-primary/70">
        <div className="space-y-2 px-4 pt-5 sm:px-6">
          <h2 id={id+'-title'} className="text-xl font-bold"><span className="mr-3 font-mono text-primary">0{i + 1}</span>{lab.name}</h2>
          <p className="break-keep text-sm leading-relaxed text-slate-300">{lab.task}</p>
          {isApi && review.saved && <a href="#review" onClick={() => review.practiceNow(null)} className="inline-flex min-h-11 items-center text-sm font-bold underline">
            {en ? 'Try your saved problem' : '저장한 문제 다시 풀기'} →
          </a>}
          {isApi && <noscript>
            <p className="text-amber-200">{en ? 'Enable JavaScript to run this simulation.' : '실험을 실행하려면 자바스크립트를 켜세요.'}</p>
            <a className="inline-block py-3 text-primary underline" href={prefix + '/fix/failed-to-fetch/#fetch-check'}>
              {en ? 'Read the troubleshooting steps' : '오류 진단 방법 읽기'}
            </a>
          </noscript>}
        </div>
        <div className="grid gap-5 p-4 sm:p-6 xl:grid-cols-[2fr_3fr]">
          <div className="min-w-0 space-y-4">
            {isApi && <ApiSteps lang={lang} step={step} />}
            {lab.controls}
            {isApi && feedback}
            {recovered && (
              <div className="flex flex-col items-start text-sm font-bold text-primary">
                <a href={prefix + '/fix/failed-to-fetch/#fetch-check'} className="flex min-h-11 items-center hover:underline">
                  {en ? 'Check the error in my own app' : '내 앱에서 오류 원인 찾기'} →
                </a>
                <a href={prefix + '/start/60min/connect/#retry'} className="flex min-h-11 items-center hover:underline">
                  {en ? 'Test my 60-minute app' : '60분 과정에서 다시 연결하기'} →
                </a>
              </div>
            )}
          </div>
          {recovered && <RequestDiagnosis lang={lang}
            reviewChoice={incident => <ReviewChoice lang={lang} review={review} incident={incident} />} />}
          <div className={'min-w-0 rounded-xl border border-border bg-background p-1 sm:px-3' + (recovered ? ' xl:col-start-2 xl:row-start-1' : '')}>
            {recovered && <p className="px-3 pt-2 text-xs font-bold text-slate-400 xl:hidden">
              {en ? 'API recovery result' : '기본 실험 · API 복구 결과'}
            </p>}
            <Results lang={lang} rows={lab.rows} />
          </div>
        </div>
        <div className="px-4 pb-3 sm:px-6">
          {!isApi && feedback}
          <div className="mt-2 flex flex-wrap items-center gap-x-5 text-sm">
            <button type="button" onClick={lab.reset} className="py-3 text-slate-300 underline">{en ? 'Reset experiment' : '이 실험 초기화'}</button>
            {!recovered && <a className="py-3 text-primary hover:underline" href={prefix + lab.guide}>{en ? 'Read the guide' : '원인과 해결 방법'}</a>}
            {isComplete(id) && next && <a className="py-3 font-bold text-primary hover:underline" href={'#'+next}>{en ? 'Next experiment' : '다음 실험'} →</a>}
          </div>
        </div>
      </section>;
    })}
    <ReviewPanel lang={lang} review={review} />
    <footer className="space-y-3 rounded-xl border border-border p-5">
      <p className="font-bold" role="status">{en ? 'Experiments completed' : '완료한 실험'} · {completed} / {labIds.length}</p>
      <p className="text-sm text-slate-300">{en ? 'Have the frontend and API from the 60-minute course? Test the real connection. Otherwise start with setup.' : '60분 과정의 화면과 서버가 준비됐다면 실제 연결을 확인하세요. 처음이면 준비 단계에서 시작하세요.'}</p>
      <div className="flex flex-wrap gap-x-5 font-bold text-primary">
        <a href={prefix + '/start/60min/connect/#retry'} className="py-3 hover:underline">{en ? 'Test a real connection' : '실제 연결 확인'} →</a>
        <a href={prefix + '/path/60min/'} className="py-3 hover:underline">{en ? 'Start with setup' : '준비 단계부터'}</a>
      </div>
    </footer>
  </div>;
}
