import { useReviewSlot } from '../hooks/useLabReview';
import { isProblem } from '../lib/learning/labReview';

export default function LabReviewLink({ lang }: { lang: 'ko' | 'en' }) {
  const { slot } = useReviewSlot();
  if (!isProblem(slot)) return null;
  const en = lang === 'en';
  return <div>
    <a href={(en ? '/en' : '') + '/lab/#review'} className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-primary/50 bg-primary/5 px-4 py-2 text-sm font-bold text-primary hover:underline">
      {en ? 'Try your saved problem' : '저장한 문제 다시 풀기'} · {slot === 'list' ? (en ? 'Load the list' : '목록 조회') : (en ? 'Save a project' : '프로젝트 저장')} →
    </a>
  </div>;
}
