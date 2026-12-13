import { useMissionProgress } from '../hooks/useMissionProgress';
import type { Mission } from '../lib/learning/missionProgress';
import MissionNotes from './MissionNotes';

export default function MissionSummary({ items, locale }: { items: Mission[]; locale: 'ko' | 'en' }) {
  const en = locale === 'en';
  const { checked, next, percent } = useMissionProgress(items);
  const prefix = en ? '/en' : '';
  const path = prefix + '/path/mission/';
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <a className="text-sm text-primary" href={path}>← {en ? 'Mission checklist' : '미션 체크리스트'}</a>
      <h1 className="text-3xl font-black text-white">{en ? '14-day mission progress' : '14일 미션 진도'}</h1>
      <section className="rounded-xl border border-primary/30 bg-primary/10 p-5" aria-live="polite">
        {checked === undefined ? (en ? 'Loading…' : '불러오는 중…')
          : checked === null ? (en ? 'Could not read saved progress.' : '저장된 진도를 읽을 수 없습니다.')
          : <>
            <p className="mb-3 text-2xl font-bold text-primary">{checked.size}/{items.length} · {percent}%</p>
            {next ? (
              <a className="inline-block rounded-lg bg-primary px-4 py-3 font-bold text-background" href={path + '#mission-' + next.id}>
                {en ? 'Continue' : '이어서 하기'} · {next.day} {next.title} →
              </a>
            ) : <p className="font-bold text-white">{en ? 'All 14 missions checked! Reflect on your project below.' : '14일 미션을 모두 체크했어요! 아래에서 프로젝트를 돌아보세요.'}</p>}
            <ul className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              {items.map(item => <li key={item.id}>
                <a href={path + '#mission-' + item.id} className="hover:underline">
                  <span className={checked.has(item.id) ? 'text-primary' : 'text-text-secondary'}>
                    {checked.has(item.id) ? (en ? 'Done' : '완료') : (en ? 'To do' : '남음')}
                  </span> · {item.day} {item.title}
                </a>
              </li>)}
            </ul>
          </>}
      </section>
      <MissionNotes en={en} />
      <section>
        <h2 className="mb-3 text-xl font-bold text-white">{en ? 'What’s next?' : '다음으로 무엇을 할까요?'}</h2>
        <div className="flex flex-wrap gap-4 text-primary">
          <a href={prefix + '/path/ai-builder/'}>{en ? 'Build with AI' : 'AI 서비스 빌더'} →</a>
          <a href={prefix + '/map/'}>{en ? 'Explore the map' : '기술 지도 보기'} →</a>
          <a href={path + '#mission-' + items[items.length - 1].id}>{en ? 'Improve the project' : '프로젝트 개선하기'} →</a>
        </div>
      </section>
    </div>
  );
}
