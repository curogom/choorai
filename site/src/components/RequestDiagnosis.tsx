import { useReducer, useRef, useState, type ReactNode } from 'react';
import { changeDiagnosis, initialDiagnosis, scenarios, simulateRepair, type Incident, type Repair } from '../lib/learning/networkLab';
import NetworkOptions from './NetworkOptions';

function explanation(incident: Incident, repair: Repair, en: boolean, config: (typeof scenarios)[keyof typeof scenarios]) {
  if (incident === 'list') {
    switch (repair) {
      case 'restart': return en ? 'The API was already running. The app still tries port ' + config.wrongPort + '.'
        : 'API는 이미 실행 중이었어요. 다시 켜도 앱은 여전히 ' + config.wrongPort + '번으로 요청해요.';
      case 'origin': return en ? 'The connection was refused before the browser could check response headers.'
        : '연결부터 거부됐어요. 아직 브라우저가 응답 헤더를 확인할 단계에 도달하지 못했어요.';
      case 'port': return en ? 'The app now calls the running API on port ' + config.port + '. Demo appears in the list.'
        : '요청을 실행 중인 API의 ' + config.port + '번 포트로 보내니 목록에 Demo가 나타났어요.';
    }
  }
  switch (repair) {
    case 'restart': return en ? 'Restarting with the same settings still allows the origin ' + config.wrongOrigin + '.'
      : '같은 설정으로 다시 켜면 여전히 ' + config.wrongOrigin + ' 출처를 허용해요.';
    case 'port': return en ? 'The API already answered on port ' + config.port + '. Compare the page origin with the one allowed by OPTIONS.'
      : 'API는 이미 ' + config.port + '번에서 응답했어요. 화면 출처와 OPTIONS 응답이 허용한 출처를 비교해 보세요.';
    case 'origin': return en ? 'Once the API allowed ' + config.page + ', the browser sent the POST and the server saved the project. Only allow origins you trust.'
      : '허용 출처를 ' + config.page + '로 맞추자 POST가 전송되고 프로젝트가 저장됐어요. 실제 서비스에서는 신뢰하는 출처만 허용하세요.';
  }
}

export default function RequestDiagnosis({ lang, variation, reviewChoice }: {
  lang: 'ko' | 'en';
  variation?: Incident;
  reviewChoice?: (incident: Incident) => ReactNode;
}) {
  const en = lang === 'en';
  const prefix = en ? '/en' : '';
  const [selected, setIncident] = useState<Incident>('list');
  const incident = variation ?? selected;
  const scenario = variation ? 'review' : 'original';
  const config = scenarios[scenario];
  const [attempts, dispatch] = useReducer(changeDiagnosis, initialDiagnosis);
  const { choice, result: after } = attempts[incident];
  const before = simulateRepair(incident, undefined, scenario);
  const result = useRef<HTMLDivElement>(null);
  const saveButton = useRef<HTMLButtonElement>(null);

  function retry() {
    dispatch({ incident, action: 'retry', scenario });
    // Switching back to a tried case must not scroll its focused button away.
    requestAnimationFrame(() => result.current?.scrollIntoView({ block: 'nearest' }));
  }

  const notSent = en ? 'POST not sent' : 'POST 전송 안 됨';
  const evidence = before.incident === 'list' ? [
    [en ? 'Running API' : '실행 중인 API', before.server],
    [en ? 'GET target' : 'GET 요청 대상', before.target],
    ['Network', before.connection],
  ] : [
    [en ? 'API target' : 'API 요청 대상', before.target],
    [en ? 'Page origin' : '화면 출처', before.page],
    ['OPTIONS · Access-Control-Allow-Origin', before.allowed],
    ['Network', 'OPTIONS ' + before.options + ' · ' + notSent],
  ];
  const hints = incident === 'list' ? [
    en ? 'The API is running. Where did the browser try to connect?' : 'API는 실행 중이에요. 브라우저는 어디로 연결을 시도했나요?',
    en ? 'Compare the two port numbers. The API never received the HTTP request.' : '두 주소의 포트 번호를 비교하세요. HTTP 요청이 API에 도착하지 않았어요.',
  ] : [
    en ? 'OPTIONS got a response. What else does the browser check besides the status?' : 'OPTIONS에 응답이 왔어요. 브라우저는 상태 코드 외에 무엇을 확인할까요?',
    en ? 'Compare the ports in the page origin and the allowed origin. A 204 alone cannot unblock the POST.'
      : '화면 출처와 허용 출처의 포트를 비교하세요. 204 응답만으로는 POST를 보낼 수 없어요.',
  ];

  // Keep the order stable within each version, but change it for the variation.
  const repairs: [Repair, string][] = [
    ['restart', en ? 'Restart the API without changing settings' : '설정은 그대로 두고 API 재시작'],
    ['port', en ? 'Send API requests to port ' + config.port : 'API 요청을 ' + config.port + '번 포트로 보내기'],
    ['origin', en ? 'Allow the page origin in the API’s CORS settings' : 'CORS 허용 출처를 화면 출처와 맞추기'],
  ];
  const exercise = <div className="space-y-3 border-t border-border p-3 sm:space-y-4 sm:p-5">
      {!variation && <div role="group" aria-label={en ? 'Simulated failure' : '모의 오류 선택'} className="grid grid-cols-2 gap-2">
        {(['list', 'save'] as const).map(id =>
          <button key={id} type="button" ref={id === 'save' ? saveButton : undefined}
            aria-pressed={incident === id} onClick={() => setIncident(id)}
            className="min-h-11 scroll-mt-16 rounded-lg border border-border px-2 py-2 font-bold text-slate-300 hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-white">
            {id === 'list' ? (en ? 'List fails' : '목록 조회 실패') : (en ? 'Save fails' : '저장 실패')}
          </button>
        )}
      </div>}
      <div className="grid gap-3 sm:gap-4 xl:grid-cols-2 xl:gap-6">
        <div className="min-w-0 space-y-2 sm:space-y-3">
          <div aria-live="polite" aria-atomic="true" className="space-y-2">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-xs text-slate-400">{en ? 'First request' : '처음 요청'}</span>
              <span className="font-mono font-bold text-amber-200">TypeError: Failed to fetch</span>
            </p>
            <p className="break-keep text-slate-200">{incident === 'list'
              ? (en ? 'The project list is empty after a failed GET.' : 'GET 요청이 실패해서 프로젝트 목록이 비어 있어요.')
              : (en ? 'GET loaded Demo, but saving a new project as JSON failed.' : 'GET으로 Demo는 보이는데 새 프로젝트를 JSON으로 저장할 수 없어요.')}</p>
            <dl className="divide-y divide-border">
              {evidence.map(([label, value]) => <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 py-1.5">
                <dt className="text-xs text-slate-400">{label}</dt>
                <dd className="ml-auto font-mono text-xs font-bold text-white">{value}</dd>
              </div>)}
            </dl>
            {incident === 'save' && <p className="break-keep text-xs leading-relaxed text-slate-400">
              {en ? 'GET allows this page. POST and Content-Type are allowed. No credentials or cached preflight.'
                : 'GET은 이 화면 출처를 허용해요. POST와 Content-Type도 허용돼요. 인증 정보와 사전 요청 캐시는 없어요.'}
            </p>}
          </div>
          <div key={incident} className="border-t border-border">
            {hints.map((hint, i) => <details key={i}>
              <summary className="min-h-11 cursor-pointer py-3 text-primary">
                {en ? 'Hint ' : '단서 '}{i + 1} · {i === 0 ? (en ? 'Where to look' : '어디를 볼까요?') : (en ? 'What to compare' : '무엇을 비교할까요?')}
              </summary>
              <p className="break-keep pb-2 leading-relaxed text-slate-300">{hint}</p>
            </details>)}
          </div>
        </div>
        <div className="min-w-0 space-y-2 sm:space-y-3 [&_label]:w-full [&_label]:break-keep">
          <NetworkOptions<Repair> name={variation ? "review-repair" : "repair"} value={choice} title={en ? 'What would you change first?' : '어디를 먼저 고칠까요?'}
            options={variation ? [repairs[2], repairs[0], repairs[1]] : repairs}
            onChange={action => dispatch({ incident, action })} />
          <button type="button" disabled={!choice} className="min-h-11 w-full rounded-lg bg-primary px-3 py-2 font-bold text-background hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300"
            onClick={retry}>
            {en ? 'Retry with this change' : '바꿔서 다시 요청'}
          </button>
        </div>
      </div>
      <div ref={result} aria-live="polite" aria-atomic="true" className="scroll-mb-5 empty:!mt-0">
        {after && choice && <div className={'space-y-2 rounded-lg border-l-4 p-3 leading-relaxed ' + (after.ok
          ? 'border-emerald-400 bg-emerald-400/10 text-emerald-100' : 'border-amber-300 bg-amber-300/5 text-amber-100')}>
          <p className="font-bold">{after.ok ? (en ? 'Simulated request succeeded' : '모의 요청 성공') : (en ? 'Still failing' : '아직 오류가 남아 있어요')}</p>
          <p className="font-mono text-xs sm:text-sm">{after.incident === 'list'
            ? after.target + ' · ' + (after.ok ? 'GET ' + after.get + ' → ' + after.screen : after.connection)
            : 'OPTIONS ' + after.options + ' → ' + (after.ok ? 'POST ' + after.post : notSent)}</p>
          <p className="break-keep">{explanation(incident, choice, en, config)}</p>
          {after.ok && <div className="flex flex-wrap items-center gap-x-6 text-primary">
            {!variation && incident === 'list' && <button type="button" className="min-h-11 font-bold hover:underline" onClick={() => {
              setIncident('save');
              saveButton.current?.focus({ preventScroll: true });
              saveButton.current?.scrollIntoView({ block: 'start' });
            }}>{attempts.save.result ? (en ? 'Compare the save result' : '저장 결과와 비교하기') : (en ? 'Try saving' : '저장도 확인하기')} →</button>}
            {(variation || incident === 'save') && <a href={prefix + '/path/mission/#project-verification'} className="inline-flex min-h-11 items-center font-bold hover:underline">
              {en ? 'Check my project on Days 6–7' : '6~7일차 내 프로젝트에서 확인하기'} →
            </a>}
            <a href={prefix + (incident === 'list' ? '/map/http-api/' : '/map/cors-basics/')} className="inline-flex min-h-11 items-center underline">
              {incident === 'list' ? (en ? 'HTTP and API basics' : 'HTTP/API 기초') : (en ? 'CORS basics' : 'CORS 기초')}
            </a>
          </div>}
        </div>}
      </div>
      {reviewChoice?.(incident)}
      <p className="break-keep border-t border-border pt-3 text-xs leading-relaxed text-slate-300">
        {en ? 'If your code can read 403 from response.status, it received an HTTP response. ' : '코드에서 response.status로 403을 읽었다면 HTTP 응답을 받은 거예요. '}
        <a href={prefix + '/fix/http-401-403/'} className="text-primary underline">{en ? 'Check authentication and permissions' : '인증과 권한 확인하기'}</a>
      </p>
    </div>;

  if (variation) return exercise;
  return <details className="group min-w-0 scroll-mt-[4.5rem] rounded-xl border border-primary/40 bg-background text-sm xl:col-span-2"
    onToggle={({ currentTarget, target }) => {
      // Nested hint disclosures must not pull the reader back to the title.
      if (target === currentTarget && currentTarget.open) currentTarget.scrollIntoView({ block: 'start' });
    }}>
    <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-xl px-3 py-3 hover:bg-primary/5 sm:px-5 [&::-webkit-details-marker]:hidden">
      <span className="shrink-0 text-xs font-bold text-primary">{en ? 'Optional' : '선택 실습'}</span>
      <span className="flex-1 break-keep font-bold text-white">{en ? 'Same error, different causes' : '같은 오류, 다른 원인'}</span>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" className="shrink-0 text-primary group-open:rotate-180">
        <path d="m4 7 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </summary>
    {exercise}
  </details>;
}
