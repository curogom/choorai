import { useEffect, useState } from 'react';
import { withMissionLock } from '../lib/learning/missionProgress';

const key = 'choorai-mission-reflection-v1';
const fields = [
  ['service', '서비스 이름', 'Service name'],
  ['web', '웹 주소', 'Website URL'],
  ['api', 'API 주소', 'API URL'],
  ['win', '잘된 점', 'What worked'],
  ['blocker', '막힌 점', 'What got in the way'],
  ['first', '다음 개선 1', 'Next improvement 1'],
  ['second', '다음 개선 2', 'Next improvement 2'],
  ['third', '다음 개선 3', 'Next improvement 3'],
] as const;
type Notes = Partial<Record<typeof fields[number][0], string>>;
function readNotes(): Notes {
  const notes = JSON.parse(localStorage.getItem(key) ?? '{}');
  if (!notes || typeof notes !== 'object' || Array.isArray(notes) ||
    Object.values(notes).some(value => typeof value !== 'string')) throw Error('Invalid notes');
  return notes;
}

export default function MissionNotes({ en }: { en: boolean }) {
  const [base, setBase] = useState<Notes>({});
  const [draft, setDraft] = useState<Notes>({});
  const [status, setStatus] = useState<'loading'|'ready'|'saved'|'error'|'saving'>('loading');
  const [incoming, setIncoming] = useState<Notes | null>(null);
  const dirty = fields.some(([id]) => draft[id] !== base[id]);
  function accept(notes: Notes) {
    setBase(notes);
    setDraft(notes);
    setIncoming(null);
    setStatus('ready');
  }
  useEffect(() => {
    const refresh = () => {
      try {
        const notes = readNotes();
        if (!dirty) {
          setBase(notes);
          setDraft(notes);
          setIncoming(null);
          setStatus(old => old === 'saved' ? old : 'ready');
        }
        else setIncoming(notes);
      } catch { setStatus('error'); }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', refresh);
    refresh();
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', refresh);
    };
  }, [dirty]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function save() {
    setStatus('saving');
    withMissionLock(key, () => {
      const latest = readNotes();
      const merged = { ...latest };
      for (const [id] of fields) {
        if (draft[id] === base[id]) continue;
        if (latest[id] !== base[id] && latest[id] !== draft[id]) {
          setIncoming(latest);
          setStatus('ready');
          return;
        }
        merged[id] = draft[id];
      }
      localStorage.setItem(key, JSON.stringify(merged));
      accept(merged);
      setStatus('saved');
    }, () => setStatus('error'));
  }

  const busy = status === 'loading' || status === 'saving';
  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <h2 className="text-xl font-bold text-white">{en ? 'Project reflection · optional' : '프로젝트 회고 · 선택'}</h2>
      <p className="my-3 text-sm text-text-secondary">{en
        ? 'Save before leaving. Notes stay in this browser. Leave out passwords, keys and private URLs.'
        : '떠나기 전에 저장하세요. 회고는 이 브라우저에만 남습니다. 비밀번호, 키, 비공개 주소는 적지 마세요.'}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([id, ko, english]) => {
          const label = en ? english : ko;
          const remote = draft[id] !== base[id] && incoming && incoming[id] !== base[id] && incoming[id] !== draft[id];
          return (
            <div key={id} className="min-w-0">
              <label className="block text-sm text-white">
                {label}
                <textarea disabled={busy} autoComplete="off" rows={id === 'win' || id === 'blocker' ? 3 : 2}
                  maxLength={2000} value={draft[id] ?? ''}
                  className="mt-2 block w-full rounded-lg border border-border bg-background p-3 focus:border-primary"
                  onChange={event => { setDraft({ ...draft, [id]: event.target.value }); setStatus('ready'); }} />
              </label>
              {remote && incoming && <div className="mt-2 break-words text-sm" role="alert">
                {en ? 'Other tab' : '다른 탭'} · {incoming[id] || (en ? '(empty)' : '(비어 있음)')}
                <div className="flex flex-wrap gap-3 text-primary">
                  <button disabled={busy} onClick={() => setBase({ ...base, [id]: incoming[id] })}>
                    {en ? 'Keep my edit' : '내 편집 유지'}
                  </button>
                  <button disabled={busy} onClick={() => {
                    setBase({ ...base, [id]: incoming[id] });
                    setDraft({ ...draft, [id]: incoming[id] });
                  }}>{en ? 'Use other edit' : '다른 탭 값 사용'}</button>
                </div>
              </div>}
            </div>
          );
        })}
      </div>
      <button className="mt-4 rounded-lg bg-primary px-5 py-3 font-bold text-background disabled:opacity-60"
        disabled={busy || !dirty} onClick={save}>{en ? 'Save reflection' : '회고 저장'}</button>
      <p className="mt-2 text-sm text-text-secondary" role="status">
        {status === 'error' ? (en ? 'Browser storage unavailable. Copy edits before leaving.' : '저장소를 사용할 수 없습니다. 떠나기 전에 편집 내용을 복사하세요.')
          : status === 'saved' ? (en ? 'Saved in this browser.' : '이 브라우저에 저장했습니다.')
          : dirty ? (en ? 'Unsaved edits' : '저장되지 않은 편집 내용이 있습니다.') : ''}
      </p>
    </section>
  );
}
