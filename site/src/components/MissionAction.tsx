import { useMissionProgress } from '../hooks/useMissionProgress';
import type { Mission } from '../lib/learning/missionProgress';

interface Props {
  items: (Mission & { duration: string; goal: string })[];
  locale: 'ko' | 'en';
  compact?: boolean;
  overview?: boolean;
}

export default function MissionAction({ items, locale, compact, overview }: Props) {
  const en = locale === 'en';
  const { checked, next, percent } = useMissionProgress(items);
  const path = (en ? '/en' : '') + '/path/mission/';
  const item = items.find(mission => mission.id === next?.id);
  const href = checked == null ? path : item ? path + '#mission-' + item.id : path + 'complete/';
  const label = checked == null ? (en ? 'Open missions' : '미션 열기')
    : !item ? (en ? 'Review all 14 missions' : '14일 완주 회고 보기')
    : !checked.size ? (en ? 'Start Day 1' : '1일차 시작하기')
    : (en ? 'Continue · ' : '이어서 하기 · ') + item.day;
  const action = (
    <a href={href} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-background transition-colors hover:bg-primary-hover sm:w-auto">
      {label} <span aria-hidden="true">→</span>
    </a>
  );
  if (compact) return action;
  return (
    <div>
      <h2 className="mb-2 text-lg font-bold text-white">{en ? 'Today’s mission' : '오늘의 미션'}</h2>
      <p className="mb-3 text-sm text-text-secondary" role="status">
        {checked === null ? (en ? 'Cannot read progress. Open the checklist.' : '진도를 읽을 수 없습니다. 체크리스트를 확인하세요.')
          : checked ? (en ? 'Completed' : '완료') + ' ' + checked.size + '/' + items.length + ' · ' + percent + '%'
          : (en ? '14-day mission checklist' : '14일 미션 체크리스트')}
      </p>
      <div className="rounded-xl border border-primary/25 bg-gradient-to-br from-primary/15 to-accent-purple/10 p-6">
        {item && checked !== null ? <>
          <p className="mb-2 text-sm font-bold text-primary">{item.day} · {item.duration}</p>
          <h3 className="mb-2 text-lg font-bold text-white">{item.title}</h3>
          <p className="mb-5 text-sm leading-relaxed text-text-secondary">{item.goal}</p>
        </> : checked && <h3 className="mb-5 text-lg font-bold text-white">
          {en ? 'All missions checked! What would you improve next?' : '모두 체크했어요! 다음엔 무엇을 개선할까요?'}
        </h3>}
        {!overview && action}
      </div>
    </div>
  );
}
