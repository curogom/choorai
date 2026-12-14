import { useState } from 'react';
import { checkCounterVariation, checkMemoGuard } from '../lib/learning/memoProgram';

const guard = '  if note is empty:';
const reversed = '  if note is not empty:';
const counter = 'on input:\n  show remaining characters';
const baseline = `note_limit: 160
on add:
${guard}
    show empty_note_error
  else:
    add note to list`;
const proposal = baseline.replace(guard, reversed) + '\n\n' + counter;

function verify(source: string) {
  return [...checkMemoGuard(source).checks, ...checkCounterVariation(source).checks];
}

export default function MemoReview({ locale }: { locale: 'ko' | 'en' }) {
  const en = locale === 'en';
  const [source, setSource] = useState<string | null>(null);
  const [checks, setChecks] = useState<ReturnType<typeof verify>>([]);
  const changedGuard = source?.includes(reversed);
  const passed = checks.length > 0 && checks.every(check => check.passed);
  const button = 'min-h-11 rounded-lg border border-primary px-4 py-2 text-sm font-semibold hover:bg-primary/10';
  const labels = en
    ? ['Reject an empty note', 'Save a non-empty note', 'Start with 160 left', 'Show 159 after one character']
    : ['빈 메모 거부', '내용이 있는 메모 저장', '처음에 160자 남음', '한 글자 입력 후 159자 남음'];

  return <details id="memo-review" className="mb-5 rounded-xl border border-border bg-surface p-4">
    <summary className="min-h-11 py-2.5 cursor-pointer font-semibold text-primary">
      {en ? 'Optional · Review an AI change in 10 minutes' : '선택 · AI 변경 검토 10분 실습'}
    </summary>
    <div className="mt-4 space-y-4 text-sm leading-relaxed">
      <p>{en
        ? 'Use a fixed Choorai Steps example with a working empty-note check. No AI account, uploads or commits. Your files and progress stay separate.'
        : '빈 입력 검사가 정상인 Choorai Steps 예제로 연습합니다. AI 가입이나 외부 전송, 커밋 없이 진행하며 내 파일과 진도는 그대로 유지됩니다.'}</p>
      <h2 className="font-bold">{en ? '1. Request one change' : '1. 한 가지만 요청하기'}</h2>
      <blockquote className="border-l-2 border-primary pl-3">{en
        ? 'Show the remaining characters as I type. Keep the save rules unchanged.'
        : '입력할 때 남은 글자 수만 보여 줘. 저장 조건은 유지해 줘.'}</blockquote>
      {!source && <button type="button" className={button} onClick={() => setSource(proposal)}>
        {en ? 'Open sample change without AI' : 'AI 없이 예제 변경 열기'}
      </button>}
      {source && <>
        <h2 className="font-bold">{en ? '2. Read the diff. Which edit goes beyond the request?' : '2. diff 읽기 · 요청하지 않은 수정은 어느 줄인가요?'}</h2>
        <p>{en ? '− removed · + added' : '− 삭제한 줄 · + 추가한 줄'}</p>
        <pre className="overflow-auto rounded-lg bg-black/40 p-3" dir="ltr">
          {changedGuard && <><span className="text-red-300">{'-' + guard + '\n'}</span><span className="text-green-300">{'+' + reversed + '\n'}</span></>}
          <span className="text-green-300">{'+\n+' + counter.replace('\n', '\n+')}</span>
        </pre>
        <button type="button" className={button} onClick={() => setChecks(verify(source))}>
          {en ? '3. Test empty input, save and counter' : '3. 빈 입력·저장·글자 수 검사'}
        </button>
        <div aria-live="polite">
          {checks.map((check, i) => <p key={check.id} className={check.passed ? 'text-green-300' : 'text-red-300'}>
            {labels[i]} · {check.passed ? (en ? 'Pass' : '통과') : (en ? 'Fail' : '실패')}
          </p>)}
          {!changedGuard && !checks.length && <p>{en ? 'The counter remains. Run the tests again.' : '글자 수 기능은 남아 있습니다. 다시 검사하세요.'}</p>}
          {passed && <p>{en ? 'All checks passed. Only the counter was added.' : '모두 통과했습니다. 글자 수 기능만 추가됐습니다.'}</p>}
        </div>
        {checks.length > 0 && !passed && changedGuard && <>
          <p>{en ? 'The extra “not” saves an empty note and rejects valid text.' : '추가된 not 때문에 빈 메모가 저장되고 정상 입력이 거부됩니다.'}</p>
          <button type="button" className={button} onClick={() => {
            setSource(source.replace(reversed, guard));
            setChecks([]);
          }}>{en ? '4. Revert only the condition' : '4. 조건 변경만 되돌리기'}</button>
        </>}
        {passed && <p>{en ? 'Save your own work before leaving. ' : '이동 전 내 작업을 저장하세요. '}
          <a className="underline" href={(en ? '/en' : '') + '/path/mission/#mission-frontend-action'}>
            {en ? 'Practice input validation on Day 4' : '4일차 입력 검증 연습하기'} →
          </a>
        </p>}
      </>}
    </div>
  </details>;
}
