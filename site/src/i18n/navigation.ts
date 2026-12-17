import type { Lang } from './ui';
import { useTranslations, getLocalePath } from './utils';

interface NavItem {
  label: string;
  href?: string;
  badge?: string;
  tags?: string[];
  indent?: number;
}

interface NavGroupType {
  title: string;
  storageKey: string;
  items: NavItem[];
}

interface NavSection {
  title: string;
  href?: string;
  groups?: NavGroupType[];
  items?: NavItem[];
}

export function getNavigation(lang: Lang): NavSection[] {
  const t = useTranslations(lang);
  const lp = (path: string) => getLocalePath(lang, path);

  return [
    {
      title: t('nav.path'),
      href: lp('/path'),
      groups: [
        {
          title: t('nav.courseList'),
          storageKey: 'path-courses',
          items: [
            { label: lang === 'en' ? 'Choorai Check · Find a lesson' : 'Choorai Check · 시작점 찾기', href: lp('/check'), indent: 1 },
            { label: t('nav.60min'), href: lp('/path/60min'), tags: ['🌱'], indent: 1 },
            { label: lang === 'ko' ? '2주 완주 미션 (베타)' : '2-Week Mission (Beta)', href: lp('/path/mission'), tags: ['🧭'], indent: 1 },
            { label: lang === 'ko' ? 'AI 서비스 빌더' : 'AI Service Builder', href: lp('/path/ai-builder'), tags: ['🤖'], indent: 1 },
            { label: lang === 'ko' ? '프론트엔드' : 'Frontend', indent: 1 },
            { label: lang === 'ko' ? '처음 코딩하기: 버튼으로 메시지 바꾸기' : 'First code lesson: change a button message', href: lp('/learn/web-button'), tags: ['🌱'], indent: 2 },
            { label: 'React', href: lp('/start/60min/frontend/react'), indent: 2 },
            { label: 'Vue', href: lp('/start/60min/frontend/vue'), indent: 2 },
            { label: lang === 'ko' ? '백엔드' : 'Backend', indent: 1 },
            { label: 'FastAPI', href: lp('/start/60min/backend/fastapi'), indent: 2 },
            { label: 'Hono', href: lp('/start/60min/backend/hono'), indent: 2 },
            { label: lang === 'ko' ? '연결' : 'Connect', href: lp('/start/60min/connect'), indent: 1 },
            { label: lang === 'ko' ? '배포' : 'Deploy', href: lp('/start/60min/deploy'), indent: 1 },
            { label: t('nav.complete'), href: lp('/start/60min/complete'), indent: 1 },
            { label: t('nav.miniSaas'), badge: t('nav.preparing'), indent: 1 },
            { label: t('nav.b2bAdmin'), badge: t('nav.preparing'), indent: 1 },
          ],
        },
      ],
      items: [
        { label: lang === 'en' ? 'Choorai Lab · Web requests' : 'Choorai Lab · 웹 요청 실험실', href: lp('/lab') },
        { label: lang === 'en' ? 'Choorai Tools · Utilities' : 'Choorai Tools · 변환과 비교', href: lp('/tools') },
        { label: t('nav.tools'), href: lp('/map/tools') },
        { label: lang === 'en' ? 'Git Basics' : 'Git 기초', href: lp('/map/git'), indent: 1 },
        { label: lang === 'en' ? 'CLI Basics' : 'CLI 기초', href: lp('/map/cli-basics'), indent: 1 },
        { label: lang === 'en' ? 'Package Basics' : '패키지 기초', href: lp('/map/package-basics'), indent: 1 },
      ],
    },
    {
      title: t('nav.map'),
      href: lp('/map'),
      groups: [
        {
          title: t('nav.basicCycles'),
          storageKey: 'map-basic',
          items: [
            { label: t('nav.roadmap'), href: lp('/map') },
            { label: lang === 'en' ? 'HTTP/API Basics' : 'HTTP/API 기초', href: lp('/map/http-api') },
            { label: t('nav.dns'), href: lp('/map/dns') },
            { label: t('nav.frontend'), href: lp('/map/frontend'), indent: 1 },
            { label: lang === 'en' ? 'HTML/CSS/JavaScript: change a button message' : 'HTML/CSS/JavaScript: 버튼으로 메시지 바꾸기', href: lp('/learn/web-button'), tags: ['🌱'], indent: 2 },
            { label: 'React', href: lp('/map/frontend/react'), badge: 'Lv.1', tags: ['🌱'], indent: 2 },
            { label: lang === 'en' ? 'Data Flow' : '데이터 흐름', href: lp('/map/frontend-data-flow'), indent: 2 },
            { label: lang === 'en' ? 'SPA Routing' : 'SPA 라우팅', href: lp('/map/spa-routing'), indent: 2 },
            { label: 'Vue', href: lp('/map/frontend/vue'), badge: 'Lv.2', indent: 2 },
            { label: t('nav.backend'), href: lp('/map/backend'), indent: 1 },
            { label: 'Hono', href: lp('/map/backend/hono'), badge: 'Lv.1', tags: ['🌱'], indent: 2 },
            { label: 'FastAPI', href: lp('/map/backend/fastapi'), badge: 'Lv.2', indent: 2 },
            { label: 'Go', href: lp('/map/backend/go'), badge: 'Lv.3', indent: 2 },
            { label: '.NET', href: lp('/map/backend/dotnet'), badge: 'Lv.3', indent: 2 },
            { label: 'NestJS', href: lp('/map/backend/nest'), badge: 'Lv.4', indent: 2 },
            { label: t('nav.database'), href: lp('/map/database'), indent: 1 },
            { label: 'SQL Basics', href: lp('/map/database/sql-basics'), badge: 'Lv.1', tags: ['🌱'], indent: 2 },
            { label: 'RDB', href: lp('/map/database/rdb'), badge: 'Lv.2', indent: 2 },
            { label: 'NoSQL', href: lp('/map/database/nosql'), badge: 'Lv.2', indent: 2 },
            { label: 'Cache', href: lp('/map/database/cache'), badge: 'Lv.3', indent: 2 },
            { label: 'Vector DB', href: lp('/map/database/vector'), badge: 'Lv.4', indent: 2 },
            { label: t('nav.envVars'), href: lp('/map/runtime'), indent: 1 },
            { label: lang === 'en' ? 'Env Basics' : '환경변수 기초', href: lp('/map/env-basics'), indent: 2 },
            { label: lang === 'en' ? 'Multi-Environment Ops' : '멀티 환경 운영', href: lp('/map/runtime/environments'), indent: 2 },
            { label: lang === 'en' ? 'Choose a Secret Manager version' : 'Secret Manager 버전 선택하기', href: lp('/map/runtime/secret-manager'), indent: 2 },
            { label: lang === 'en' ? 'Liveness and readiness' : '헬스체크와 준비 상태', href: lp('/map/runtime/health-readiness'), indent: 2 },
            { label: t('nav.monitoring'), href: lp('/map/ops'), indent: 1 },
            { label: lang === 'en' ? 'Release/Rollback Runbook' : '릴리즈/롤백 런북', href: lp('/map/ops/release-rollback'), indent: 2 },
            { label: lang === 'en' ? 'Send one alert per incident' : '장애와 복구 알림 구분하기', href: lp('/map/ops/alerts'), indent: 2 },
            { label: lang === 'en' ? 'Back up and restore SQLite' : 'SQLite 백업과 복구 연습', href: lp('/map/ops/backup-restore'), indent: 2 },
            { label: lang === 'en' ? 'Find an error in JSON logs' : 'JSON 로그로 오류 찾기', href: lp('/map/ops/logging'), indent: 2 },
            { label: lang === 'en' ? 'Check costs before a batch' : '비용 한도 미리 점검하기', href: lp('/map/ops/cost-guardrail'), indent: 2 },
          ],
        },
        {
          title: lang === 'en' ? 'AI Builder' : 'AI 빌더',
          storageKey: 'map-ai',
          items: [
            { label: lang === 'en' ? 'AI Builder Overview' : 'AI 빌더 개요', href: lp('/map/ai'), indent: 1 },
            { label: lang === 'en' ? 'AI Harness' : 'AI 하네스', href: lp('/map/ai/harness'), badge: 'Lv.2', indent: 2 },
            { label: lang === 'en' ? 'RAG Basics' : 'RAG 기초', href: lp('/map/ai/rag-basics'), badge: 'Lv.3', indent: 2 },
            { label: lang === 'en' ? 'AI Skills' : 'AI Skills', href: lp('/map/ai/skills'), badge: 'Lv.3', indent: 2 },
            { label: lang === 'en' ? 'Local LLM' : 'Local LLM', href: lp('/map/ai/local-llm'), badge: 'Lv.4', indent: 2 },
          ],
        },
        {
          title: t('nav.advanced'),
          storageKey: 'map-advanced',
          items: [
            { label: 'Docker', href: lp('/map/docker'), indent: 1 },
            { label: 'CI/CD', href: lp('/map/cicd'), indent: 1 },
            { label: lang === 'en' ? 'Deploy Basics' : '배포 기초', href: lp('/map/deploy-basics'), indent: 1 },
            { label: lang === 'en' ? 'CORS Basics' : 'CORS 기초', href: lp('/map/cors-basics'), indent: 1 },
            { label: lang === 'en' ? 'Auth Basics' : '인증 입문', href: lp('/map/auth-basics'), indent: 1 },
            { label: lang === 'en' ? 'Auth Overview' : '인증 개요', href: lp('/map/auth'), indent: 2 },
            { label: 'Clerk', href: lp('/map/auth/clerk'), badge: 'Lv.2', tags: ['👍'], indent: 2 },
            { label: 'Better Auth', href: lp('/map/auth/better-auth'), badge: 'Lv.3', indent: 2 },
            { label: lang === 'en' ? 'NextAuth v4 (existing)' : 'NextAuth v4 (기존)', href: lp('/map/auth/nextauth'), badge: 'Lv.3', indent: 2 },
            { label: 'Auth0', href: lp('/map/auth/auth0'), badge: 'Lv.3', indent: 2 },
            { label: 'Firebase Auth', href: lp('/map/auth/firebase'), badge: 'Lv.2', indent: 2 },
            { label: lang === 'en' ? 'Testing Basics' : '테스트 기초', href: lp('/map/testing-basics'), indent: 1 },
            { label: lang === 'en' ? 'Testing Overview' : '테스팅 개요', href: lp('/map/testing'), indent: 2 },
            { label: lang === 'en' ? 'Unit Testing' : '단위 테스트', href: lp('/map/testing/unit'), indent: 2 },
            { label: lang === 'en' ? 'E2E Testing' : 'E2E 테스트', href: lp('/map/testing/e2e'), indent: 2 },
          ],
        },
      ],
    },
    {
      title: t('nav.baas'),
      items: [
        { label: 'Supabase', href: lp('/baas/supabase'), badge: 'Lv.3', tags: ['👍'] },
        { label: 'Firebase', href: lp('/baas/firebase'), badge: 'Lv.2' },
      ],
    },
    {
      title: t('nav.fix'),
      href: lp('/fix'),
      items: [
        { label: t('nav.troubleshooting'), href: lp('/fix') },
        { label: t('nav.corsError'), href: lp('/fix/cors'), indent: 1 },
        { label: t('nav.envVar'), href: lp('/fix/env'), indent: 1 },
        { label: 'SPA 404', href: lp('/fix/spa-404'), indent: 1 },
        { label: lang === 'en' ? 'npm install errors' : 'npm 설치 오류', href: lp('/fix/npm-install'), indent: 1 },
        { label: t('nav.buildFail'), href: lp('/fix/build-fail'), indent: 1 },
        { label: lang === 'en' ? '401 vs 403' : '401과 403 차이', href: lp('/fix/http-401-403'), indent: 1 },
        { label: t('nav.authCookie'), href: lp('/fix/auth-cookie'), indent: 1 },
        { label: t('nav.dnsNxdomain'), href: lp('/fix/dns-nxdomain'), indent: 1 },
        { label: t('nav.sslCert'), href: lp('/fix/ssl-cert'), indent: 1 },
        { label: t('nav.failedFetch'), href: lp('/fix/failed-to-fetch'), indent: 1 },
        { label: t('nav.nodeVersion'), href: lp('/fix/node-version'), indent: 1 },
        { label: t('nav.rateLimit'), href: lp('/fix/rate-limit'), indent: 1 },
        { label: t('nav.mixedContent'), href: lp('/fix/mixed-content'), indent: 1 },
        { label: t('nav.gatewayTimeout'), href: lp('/fix/gateway-timeout'), indent: 1 },
        { label: t('nav.buildOom'), href: lp('/fix/build-oom'), indent: 1 },
        { label: t('nav.preflight405'), href: lp('/fix/preflight-405'), indent: 1 },
        { label: t('nav.webhookSignature'), href: lp('/fix/webhook-signature'), indent: 1 },
      ],
    },
    {
      title: t('nav.recipes'),
      href: lp('/recipes'),
      items: [
        { label: 'Agent Recipes', href: lp('/recipes') },
        { label: lang === 'en' ? 'React Bootstrap' : 'React 부트스트랩', href: lp('/recipes/react-bootstrap'), indent: 1 },
        { label: lang === 'en' ? 'FastAPI Bootstrap' : 'FastAPI 부트스트랩', href: lp('/recipes/fastapi-bootstrap'), indent: 1 },
        { label: lang === 'en' ? 'Hono Bootstrap' : 'Hono 부트스트랩', href: lp('/recipes/hono-bootstrap'), indent: 1 },
        { label: lang === 'en' ? 'Add CRUD Endpoints' : 'CRUD 엔드포인트 추가', href: lp('/recipes/add-crud-endpoint'), indent: 1 },
        { label: lang === 'en' ? 'Add Auth (Cookie)' : '인증 추가(쿠키)', href: lp('/recipes/add-auth-cookie'), indent: 1 },
        { label: lang === 'en' ? 'Review PR Quality' : 'PR 품질 점검', href: lp('/recipes/review-pr-quality'), indent: 1 },
        { label: lang === 'en' ? 'Make Eval Harness' : '평가 하네스 만들기', href: lp('/recipes/make-eval-harness'), indent: 1 },
        { label: lang === 'en' ? 'Add Mini RAG' : '미니 RAG 추가', href: lp('/recipes/add-mini-rag'), indent: 1 },
        { label: lang === 'en' ? 'Write Project Skill' : '프로젝트 Skill 작성', href: lp('/recipes/write-project-skill'), indent: 1 },
        { label: lang === 'en' ? 'Run Local LLM' : 'Local LLM 실행', href: lp('/recipes/run-local-llm'), indent: 1 },
      ],
    },
    {
      title: t('nav.reference'),
      href: lp('/reference'),
      items: [
        { label: t('nav.examples'), href: lp('/reference') },
      ],
    },
    {
      title: t('nav.deploy'),
      href: lp('/deploy'),
      items: [
        { label: 'Cloudflare Pages', href: lp('/deploy/cloudflare-pages') },
        { label: 'Vercel', href: lp('/deploy/vercel') },
        { label: 'Netlify', href: lp('/deploy/netlify') },
        { label: 'Railway', href: lp('/deploy/railway') },
        { label: 'Workers Static Assets', href: lp('/deploy/workers') },
        { label: 'Cloud Run', href: lp('/deploy/cloud-run') },
      ],
    },
  ];
}
