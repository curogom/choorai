import { useEffect, useRef } from 'react';
import type { Incident } from '../lib/learning/networkLab';
import type { LabReview } from '../hooks/useLabReview';
import RequestDiagnosis from './RequestDiagnosis';

type Props = { lang: 'ko' | 'en'; review: LabReview };

function problemName(id: Incident, en: boolean) {
  return id === 'list' ? (en ? 'Load the list' : '목록 조회') : (en ? 'Save a project' : '프로젝트 저장');
}

function message(review: LabReview, en: boolean) {
  if (review.notice === 'stale') return en ? 'Another tab changed the saved problem. Check it before trying again.'
    : '다른 탭에서 복습 문제를 바꿨어요. 현재 문제를 확인하고 다시 선택하세요.';
  if (review.notice === 'removeFailed') return en ? 'Could not confirm removal. Check browser storage and try again.'
    : '삭제를 확인하지 못했어요. 브라우저 저장 설정을 확인하고 다시 시도하세요.';
  if (review.notice === 'unsaved' || review.blocked) return en ? 'Cannot save here. You can still practice in this tab.'
    : '저장할 수 없어요. 이 탭에서 바로 복습할 수 있어요.';
  return null;
}

export function ReviewChoice({ lang, review, incident }: Props & { incident: Incident }) {
  const en = lang === 'en';
  const { saved, busy, blocked } = review;
  const selected = saved === incident;
  const status = message(review, en);
  return <div className="border-t border-border pt-3 text-sm" data-review-choice="">
    <p className="break-keep leading-relaxed text-slate-300" aria-live="polite">
      {status || (saved
        ? problemName(saved, en) + (en ? ' · Saved in this browser. Reopen it from Home or the Lab.' : ' · 이 브라우저에 저장했어요. 홈이나 실험실에서 다시 열 수 있어요.')
        : (en ? 'Save one problem number in this browser. Get a new version on your next visit.'
          : '이 브라우저에 문제 번호 하나만 저장해요. 다음 방문에 조건을 바꿔 다시 풀어 보세요.'))}
    </p>
    <div className="mt-1 flex flex-wrap items-center gap-x-5">
      {!blocked && <button type="button" disabled={busy} className="min-h-11 text-left font-bold text-primary hover:underline disabled:opacity-60"
        onClick={() => review.change(selected ? null : incident)}>
        {selected ? (en ? 'Remove saved problem' : '저장한 문제 지우기')
          : saved ? (en ? 'Replace with this problem' : '이 문제로 바꿔 저장하기') : (en ? 'Save for later' : '나중에 다시 풀기')}
      </button>}
      <a className="inline-flex min-h-11 items-center font-semibold underline" href="#review"
        onClick={() => review.practiceNow(selected ? null : incident)}>
        {en ? 'Try a variation now' : '지금 변형 문제 풀기'} →
      </a>
    </div>
  </div>;
}

export function ReviewPanel({ lang, review }: Props) {
  const en = lang === 'en';
  const { saved, temporary, busy } = review;
  const active = temporary ?? saved;
  const panel = useRef<HTMLElement>(null);
  const status = message(review, en);

  // The translated anchor exists in the initial HTML, before storage is read.
  useEffect(() => {
    if (location.hash === '#review' && active) panel.current?.scrollIntoView({ block: 'start' });
  }, [active]);

  return <section ref={panel} id="review" data-language-anchor="" tabIndex={-1}
    aria-label={en ? 'Review problem' : '복습 문제'}
    className={'scroll-mt-20 rounded-2xl border border-primary/50 bg-surface text-sm ' + (active ? '' : 'hidden target:block')}>
    {active ? <>
      <div className="flex flex-wrap items-center justify-between gap-x-3 px-4 pt-3 sm:px-5">
        <h2 className="text-lg font-bold text-white">{en ? 'Review' : '복습'} · {problemName(active, en)}</h2>
        <button disabled={busy} type="button" className="min-h-11 text-slate-300 underline"
          onClick={() => temporary ? review.practiceNow(null) : review.change(null)}>
          {temporary ? (en ? 'End temporary review' : '임시 복습 닫기') : (en ? 'Remove saved problem' : '저장한 문제 지우기')}
        </button>
      </div>
      <p className="break-keep px-4 pb-3 text-slate-300 sm:px-5">
        {en ? 'The addresses have changed. Check the request again. Your answer stays in this tab.'
          : '주소가 바뀌었어요. 요청을 다시 살펴보세요. 답은 이 탭에서만 사용해요.'}
      </p>
      {status && <p className="px-4 pb-3 text-amber-200 sm:px-5" role="status">{status}</p>}
      <RequestDiagnosis key={active} lang={lang} variation={active} />
    </> : <p className="p-4" role="status">
      {status || (en ? 'No saved problem in this browser.' : '이 브라우저에 저장한 복습 문제가 없어요.')}
      {' '}<a href="#api" className="inline-flex min-h-11 items-center font-bold underline">{en ? 'Start API recovery' : 'API 연결 복구부터 시작하기'} →</a>
    </p>}
  </section>;
}
