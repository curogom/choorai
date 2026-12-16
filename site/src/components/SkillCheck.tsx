import { useEffect, useRef, useState } from 'react';
import { grade, parseScores, questions, recommendation, scoreKey, topics, total } from '../lib/skill-check';

const button = 'min-h-11 rounded-lg border border-border px-4 py-2 text-sm font-bold disabled:opacity-50';
const primary = button + ' bg-primary text-background';
const link = 'inline-block py-2 font-bold text-primary hover:underline';

export default function SkillCheck({ lang }: { lang: 'ko' | 'en' }) {
  const en = lang === 'en', i = en ? 1 : 0;
  const path = (s: string) => (en ? '/en' : '') + s;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [previous, setPrevious] = useState<number[] | null>(null);
  const [saveState, setSaveState] = useState<'ready' | 'saving' | 'saved' | 'blocked' | 'changed'>('ready');
  const snapshot = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);

  function readPrevious() {
    try {
      snapshot.current = localStorage.getItem(scoreKey);
      const scores = parseScores(snapshot.current);
      setPrevious(scores);
      setSaveState(snapshot.current !== null && !scores ? 'blocked' : 'ready');
    } catch { setSaveState('blocked'); }
  }
  useEffect(readPrevious, []);
  useEffect(() => {
    if (moveFocus.current) {
      heading.current?.focus();
      moveFocus.current = false;
    }
  }, [step]);

  async function save(scores: number[]) {
    const expected = snapshot.current;
    const write = () => {
      if (localStorage.getItem(scoreKey) !== expected) return setSaveState('changed');
      localStorage.setItem(scoreKey, JSON.stringify(scores));
      setSaveState('saved');
    };
    setSaveState('saving');
    try {
      // Serialize read/compare/write across tabs when the browser supports Web Locks.
      if (navigator.locks) await navigator.locks.request(scoreKey, write);
      else write();
    } catch { setSaveState('blocked'); }
  }

  function go(n: number) {
    moveFocus.current = true;
    setStep(n);
  }

  const current = questions[step];
  const result = step === questions.length ? grade(answers) : null;
  const next = result ? recommendation(result) : null;
  return <div className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-8">
    <h1 className="text-3xl font-black">Choorai Check</h1>
    <p className="text-slate-300">{en
      ? '10 questions · 3–5 minutes. Choose where to start practicing. Your answers stay in this tab. Refreshing starts a new attempt.'
      : '10문항 · 3~5분. 어디부터 연습할지 찾아보세요. 답안은 이 탭에서만 사용합니다. 새로고침하면 처음부터 다시 시작합니다.'}</p>
    {previous && <p data-previous className="text-sm text-slate-300">{en ? 'Previous saved score' : '이전에 저장한 점수'} · {total(previous)} / 10</p>}
    <section id="skill-check" className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
      {result ? <>
        <h2 data-score tabIndex={-1} ref={heading} className="scroll-mt-20 text-2xl font-bold">{en ? 'Your result' : '이번 결과'} · {total(result)} / 10</h2>
        <div className="rounded-xl border border-primary/50 bg-primary/5 p-4">
          <h3 className="font-bold">{en ? 'Try this next' : '이어서 연습하기'}</h3>
          <p className="mt-2 text-sm text-slate-300">{next
            ? en ? 'Start with the lowest score. Ties follow the topic order below.' : '점수가 가장 낮은 영역부터 시작해 보세요. 동점이면 아래 순서대로 추천합니다.'
            : en ? 'You got all ten right. Apply the ideas in a project.' : '열 문제를 모두 맞혔어요. 프로젝트에서 직접 적용해 보세요.'}</p>
          <a data-next-lesson className={link} href={path(next?.href ?? '/path/mission/')}>{next ? next.practice[i] : en ? 'Start the 2-week mission' : '2주 완주 미션 시작하기'} →</a>
        </div>
        <ul className="divide-y divide-border">
          {topics.map((topic, index) => <li key={topic.href} className="flex flex-wrap items-center justify-between gap-2 py-1">
            <a className={link} href={path(topic.href)}>{topic.title[i]} →</a>
            <span className="text-sm">{previous && <span className="text-slate-300">{en ? 'Last' : '이전'} {previous[index]} → </span>}{result[index]} / 2</span>
          </li>)}
        </ul>
        <p className="text-sm text-slate-300">{en
          ? 'Saving replaces the five topic scores in this browser. Answers are never saved. These questions only sample each topic.'
          : '저장하면 이 브라우저의 영역별 점수 다섯 개만 교체합니다. 답안은 저장하지 않아요. 각 영역의 일부 개념만 확인한 결과입니다.'}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" data-save disabled={saveState !== 'ready'} onClick={() => save(result)} className={button}>{en ? 'Save scores here' : '이 브라우저에 저장'}</button>
          <button type="button" data-retake disabled={saveState === 'saving'} onClick={() => { readPrevious(); setAnswers([]); go(0); }} className={primary}>{en ? 'Try again' : '다시 풀기'}</button>
        </div>
        <p role="status" className="text-sm text-slate-200">
          {saveState === 'saving' && (en ? 'Saving scores…' : '점수를 저장하는 중입니다…')}
          {saveState === 'saved' && (en ? 'Scores saved for your next attempt.' : '다음에 비교할 점수를 저장했습니다.')}
          {saveState === 'blocked' && (en ? 'Saving unavailable. You can still review your results.' : '저장할 수 없어요. 지금 결과와 해설은 볼 수 있습니다.')}
          {saveState === 'changed' && (en ? 'Stored scores changed in another tab. They were left intact.' : '다른 탭에서 점수가 바뀌어 덮어쓰지 않았습니다.')}
        </p>
        <h3 className="text-lg font-bold">{en ? 'Review answers' : '답안과 해설'}</h3>
        {questions.map((q, n) => <details className="space-y-2 rounded-lg border border-border p-3" key={n}>
          <summary className="cursor-pointer font-semibold">{n+1}. {answers[n] === q.correct ? (en ? 'Correct' : '정답') : (en ? 'Review' : '복습')} · {q.prompt[i]}</summary>
          {q.sample && <pre className="overflow-auto whitespace-pre-wrap break-words text-sm">{q.sample}</pre>}
          <p>{en ? 'Your choice' : '내 선택'} · {q.choices[answers[n]][i]}</p>
          <p className="text-emerald-300">{en ? 'Answer' : '정답'} · {q.choices[q.correct][i]}</p>
          <p>{q.why[i]}</p>
        </details>)}
      </> : <>
        <h2 tabIndex={-1} ref={heading} className="scroll-mt-20 text-lg font-bold">{step+1} / {questions.length} · {topics[current.topic].title[i]}</h2>
        <progress aria-label={en ? 'Answered' : '응답한 문항 수'} className="w-full accent-primary" max={questions.length} value={answers.length} />
        <fieldset className="min-w-0 space-y-3" key={step}>
          <legend className="mb-3 text-xl font-bold">{current.prompt[i]}</legend>
          {current.sample && <pre className="overflow-auto whitespace-pre-wrap break-words rounded-xl bg-background p-4 text-sm">{current.sample}</pre>}
          {current.choices.map((choice, n) => <label key={n} className={'flex cursor-pointer items-center gap-3 rounded-xl border p-3 ' +
            (answers[step] === n ? 'border-primary bg-primary/10' : 'border-border')}>
            <input type="radio" name="choice" value={n} checked={answers[step] === n}
              onChange={() => { const updated = [...answers]; updated[step] = n; setAnswers(updated); }} />
            {choice[i]}
          </label>)}
        </fieldset>
        <div className="flex flex-wrap justify-between gap-2">
          <button type="button" className={button} data-back disabled={!step} onClick={() => go(step-1)}>{en ? 'Back' : '이전'}</button>
          <button type="button" className={primary} data-forward disabled={answers[step] === undefined} onClick={() => go(step+1)}>
            {step === questions.length-1 ? (en ? 'See results' : '결과 보기') : (en ? 'Next' : '다음')}
          </button>
        </div>
      </>}
    </section>
  </div>;
}
