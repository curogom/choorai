import { getChallengeTracks, getChallengePath, TRACK_STORAGE_KEY, type FrontendChoice, type BackendChoice } from '../data/challengePath';
import { useState, useEffect } from 'react';
import { calculateOverallProgress, calculateCurrentStep } from '../lib/progressStore';

interface NextActionCardProps {
  locale?: string;
  onStartClick?: (href: string) => void;
}

interface PathStep {
  id: string;
  step: number;
  title: string;
  description: string;
  estimatedTime: string;
  href: string;
}

function buildStepsKo(frontend: FrontendChoice, backend: BackendChoice): PathStep[] {
  const frontendTitle = frontend === 'vue' ? 'Vue로 UI 만들기' : 'React로 UI 만들기';
  const frontendDesc = frontend === 'vue' ? 'Vite + Vue로 프론트엔드 구축' : 'Vite + React로 프론트엔드 구축';
  const frontendHref = frontend === 'vue' ? '/start/60min/frontend/vue/' : '/start/60min/frontend/react/';

  const backendTitle = backend === 'hono' ? 'Hono로 API 서버 만들기' : 'FastAPI로 API 서버 만들기';
  const backendDesc = backend === 'hono' ? 'Hono로 백엔드 API 구축' : 'FastAPI로 백엔드 API 구축';
  const backendHref = backend === 'hono' ? '/start/60min/backend/hono/' : '/start/60min/backend/fastapi/';

  return [
    { id: 'tools', step: 1, title: '도구 준비하기', description: '편집기, Git, Node와 선택한 서버 준비 확인', estimatedTime: '10분', href: '/path/60min/' },
    { id: `frontend-${frontend}`, step: 2, title: frontendTitle, description: frontendDesc, estimatedTime: '15분', href: frontendHref },
    { id: `backend-${backend}`, step: 3, title: backendTitle, description: backendDesc, estimatedTime: '15분', href: backendHref },
    { id: 'connect', step: 4, title: '프론트-백엔드 연결', description: 'API 연동 및 CORS 설정', estimatedTime: '10분', href: '/start/60min/connect/' },
    { id: 'deploy', step: 5, title: '배포하기', description: 'Cloudflare Pages 화면 공개', estimatedTime: '10분', href: '/start/60min/deploy/' },
    { id: 'complete', step: 6, title: '완료!', description: '체크리스트와 실제 화면을 비교하세요', estimatedTime: '', href: '/start/60min/complete/' },
  ];
}

function buildStepsEn(frontend: FrontendChoice, backend: BackendChoice): PathStep[] {
  const frontendTitle = frontend === 'vue' ? 'Build UI with Vue' : 'Build UI with React';
  const frontendDesc = frontend === 'vue' ? 'Build frontend with Vite + Vue' : 'Build frontend with Vite + React';
  const frontendHref = frontend === 'vue' ? '/en/start/60min/frontend/vue/' : '/en/start/60min/frontend/react/';

  const backendTitle = backend === 'hono' ? 'Build API Server with Hono' : 'Build API Server with FastAPI';
  const backendDesc = backend === 'hono' ? 'Build backend API with Hono' : 'Build backend API with FastAPI';
  const backendHref = backend === 'hono' ? '/en/start/60min/backend/hono/' : '/en/start/60min/backend/fastapi/';

  return [
    { id: 'tools', step: 1, title: 'Set Up Tools', description: 'Check tools and the selected runtime', estimatedTime: '10 min', href: '/en/path/60min/' },
    { id: `frontend-${frontend}`, step: 2, title: frontendTitle, description: frontendDesc, estimatedTime: '15 min', href: frontendHref },
    { id: `backend-${backend}`, step: 3, title: backendTitle, description: backendDesc, estimatedTime: '15 min', href: backendHref },
    { id: 'connect', step: 4, title: 'Connect Front & Back', description: 'API integration & CORS setup', estimatedTime: '10 min', href: '/en/start/60min/connect/' },
    { id: 'deploy', step: 5, title: 'Deploy', description: 'Publish the screen on Cloudflare Pages', estimatedTime: '10 min', href: '/en/start/60min/deploy/' },
    { id: 'complete', step: 6, title: 'Done!', description: 'Review your checklist and public screen', estimatedTime: '', href: '/en/start/60min/complete/' },
  ];
}

const i18n = {
  ko: {
    completeBadge: '60분 과정 체크리스트 완료',
    completeTitle: '축하합니다!',
    completeDesc: '체크리스트에 모두 표시했습니다. 공개 화면과 API 응답은 각각 확인하세요.',
    browseMap: 'Map 둘러보기',
    reviewAction: '진도와 배포 확인',
    estimated: '예상',
    progressLabel: '60분 완주 진행률',
    start: '시작하기',
    continue: '계속하기',
    mapHref: '/map/',
    reviewHref: '/start/60min/complete/',
  },
  en: {
    completeBadge: '60-minute checklist complete',
    completeTitle: 'Congratulations!',
    completeDesc: 'You marked every checklist item. Verify the public screen and API response separately.',
    browseMap: 'Browse Map',
    reviewAction: 'Review deployment',
    estimated: 'Est.',
    progressLabel: '60-min challenge progress',
    start: 'Get Started',
    continue: 'Continue',
    mapHref: '/en/map/',
    reviewHref: '/en/start/60min/complete/',
  },
};

export default function NextActionCard({ locale = 'ko', onStartClick }: NextActionCardProps) {
  const [frontendChoice, setFrontendChoice] = useState<FrontendChoice>('react');
  const [backendChoice, setBackendChoice] = useState<BackendChoice>('fastapi');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [overallProgress, setOverallProgress] = useState(0);

  const t = locale === 'en' ? i18n.en : i18n.ko;
  const steps = locale === 'en'
    ? buildStepsEn(frontendChoice, backendChoice)
    : buildStepsKo(frontendChoice, backendChoice);
  const PATH_STEPS = steps.map((step, index) => ({ ...step, href: `${locale === 'en' ? '/en' : ''}${getChallengePath({ frontend: frontendChoice, backend: backendChoice })[index]}/` }));

  useEffect(() => {
    const update = () => {
      const { frontend: fe, backend: be } = getChallengeTracks();
      setFrontendChoice(fe);
      setBackendChoice(be);
      setOverallProgress(calculateOverallProgress());
      setCurrentStepIndex(calculateCurrentStep() - 1);
    };

    // 초기 로드
    update();

    // 같은 탭에서의 변경 감지 (커스텀 이벤트)
    window.addEventListener('60min-progress-change', update);

    // 다른 탭에서의 변경 감지 (storage 이벤트)
    const handleStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === TRACK_STORAGE_KEY || e.key?.startsWith('checklist-60min')) update();
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('60min-progress-change', update);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const currentStep = PATH_STEPS[currentStepIndex];
  const isCompleted = overallProgress === 100;

  const handleClick = () => {
    if (onStartClick) {
      onStartClick(currentStep.href);
    } else {
      window.location.href = currentStep.href;
    }
  };

  if (isCompleted) {
    return (
      <div className="p-6 bg-gradient-to-br from-success/20 to-success/5 rounded-xl border border-success/30">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-success/20">
            <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-xs text-success font-medium mb-1">{t.completeBadge}</p>
            <h3 className="text-lg font-bold text-white mb-2">{t.completeTitle}</h3>
            <p className="text-sm text-text-secondary mb-4">{t.completeDesc}</p>
            <div className="flex gap-2">
              <a href={t.mapHref} className="px-4 py-2 text-sm font-medium bg-surface hover:bg-surface-elevated border border-border rounded-lg transition-colors">
                {t.browseMap}
              </a>
              <a href={t.reviewHref} className="px-4 py-2 text-sm font-medium bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30 rounded-lg transition-colors">
                {t.reviewAction}
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border border-primary/20">
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-xl bg-primary/20">
          <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-medium bg-primary/20 text-primary rounded">
              Step {currentStep.step}/6
            </span>
            {currentStep.estimatedTime && (
              <span className="text-xs text-text-secondary">
                {t.estimated} {currentStep.estimatedTime}
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-white mb-1">{currentStep.title}</h3>
          <p className="text-sm text-text-secondary mb-4">{currentStep.description}</p>
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs text-text-secondary mb-1">
              <span>{t.progressLabel}</span>
              <span className="text-primary font-medium">{overallProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary-dark to-primary rounded-full transition-all duration-500" style={{ width: `${overallProgress}%` }} />
            </div>
          </div>
          <button onClick={handleClick} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary hover:bg-primary-hover text-background font-bold rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98]">
            <span>{currentStepIndex === 0 ? t.start : t.continue}</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
