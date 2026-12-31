import { useEffect, useState } from 'react';

const groups = {
  connect: [
    ['address', 'API 주소를 설정하고 서버를 실행했어요.', 'Set the API address and start the server.'],
    ['request', '목록을 열고 개발자 도구의 Network 탭에서 요청 주소와 상태 코드 200을 확인했어요.', 'Open the list and check the request URL and status 200 in the Network tab.'],
    ['response', '응답의 첫 항목과 화면의 내용이 같고 로딩 표시가 사라져요.', 'Match the first response item to the screen and check that loading ends.'],
    ['recovery', '로컬 서버를 멈춰 오류 안내를 보고, 다시 실행해 목록이 돌아오는지 확인했어요.', 'Stop the local server, check the error message, then restart it and reload the list.'],
  ],
  'first-deploy': [
    ['build', '로컬 빌드가 끝나고 출력 폴더가 생겼어요.', 'Run the local build and check the output folder.'],
    ['config', '배포 서비스에 저장소를 연결하고 빌드 명령과 출력 폴더를 맞췄어요.', 'Connect the repository and set the build command and output folder.'],
    ['env', '공개 API 주소를 환경 변수로 설정했어요. 프론트엔드에 비밀 키가 없는지 확인했어요.', 'Set the public API address in the environment. Keep secret keys out of frontend code.'],
    ['verify', '공개 화면을 새로고침하고 다른 기기에서 GET 200과 목록을 대조했어요. README에 주소와 두 결과를 적었어요.', 'Refresh the public page and match the list to a GET 200 on another device. Record the URL and both checks in the README.'],
  ],
} as const;

type Props = { mission: keyof typeof groups; locale: 'ko' | 'en' };

export default function MissionCheckpoints({ mission, locale }: Props) {
  const en = locale === 'en';
  const steps = groups[mission];
  // One key per task keeps simultaneous edits of different tasks independent.
  const prefix = 'choorai-checkpoint-v1:' + mission + ':';
  const [done, setDone] = useState(new Set<string>());
  const [pending] = useState(new Map<string, boolean>());
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => {
      try {
        const saved = new Set<string>();
        for (const [id] of steps) {
          if (pending.get(id) ?? (localStorage.getItem(prefix + id) === '1')) saved.add(id);
        }
        setDone(saved);
        setFailed(pending.size > 0);
      } catch { setFailed(true); }
      setReady(true);
    };
    const sync = (event: StorageEvent) => {
      if (event.key === null || event.key.startsWith(prefix)) load();
    };
    load();
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', load);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', load);
    };
  }, [steps, prefix, pending]);

  function change(id: string, value: boolean) {
    setDone(previous => {
      const next = new Set(previous);
      if (value) next.add(id);
      else next.delete(id);
      return next;
    });
    try {
      if (value) localStorage.setItem(prefix + id, '1');
      else localStorage.removeItem(prefix + id);
      pending.delete(id);
      setFailed(pending.size > 0);
    } catch {
      pending.set(id, value);
      setFailed(true);
    }
  }

  const next = steps.find(([id]) => !done.has(id));
  return (
    <fieldset className="mb-5 min-w-0 rounded-xl border border-primary/30 bg-background p-4">
      <legend className="px-2 text-sm font-bold text-primary">
        {en ? 'Save your place' : '단계별 이어하기'} · {done.size}/{steps.length}
      </legend>
      <p className="mb-2 text-sm text-text-secondary" role="status">
        {failed ? (en ? 'Storage unavailable. Changes may be lost on reload.' : '저장할 수 없어요. 새로고침하면 변경이 사라질 수 있어요.')
          : (en ? 'Saved in this browser. Check off the day separately.' : '이 브라우저에 저장돼요. 하루 완료는 위 진도표에서 따로 체크하세요.')}
      </p>
      {steps.map(([id, ko, english]) => (
        <label key={id} className="flex cursor-pointer items-start gap-3 border-t border-border py-3 text-sm">
          <input type="checkbox" className="h-5 w-5 shrink-0 accent-primary" disabled={!ready}
            checked={done.has(id)} onChange={event => change(id, event.target.checked)} />
          <span>
            {ready && next?.[0] === id && <strong className="mr-2 text-primary">{en ? 'Next' : '다음'}</strong>}
            {en ? english : ko}
          </span>
        </label>
      ))}
      {ready && !next && <a className="mt-2 inline-block font-bold text-primary underline" href={'#mission-check-' + mission}>
        {en ? 'Review the day and mark it done' : '오늘의 완료 기준 확인하고 체크하기'} →
      </a>}
    </fieldset>
  );
}
