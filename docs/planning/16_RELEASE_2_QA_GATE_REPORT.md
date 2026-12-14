# Release 2 QA Gate Report (Issue #18)

작성일: 2026-02-17 (KST)  
기준 브랜치: `codex/release2-qa-gate`

## 1) 실행 범위
- 대상: Release 2 신규 콘텐츠 10개 주제 x ko/en = 20페이지
- 기준 문서: `docs/planning/14_RELEASE_2_CHECKLIST.md`

## 2) 실행 명령
```bash
npm -C site run build
node site/scripts/release2-qa-audit.mjs
```

## 3) 핵심 결과
- Gate A: 통과
  - build 성공
  - 신규 20페이지 렌더링 실패 0건
  - 신규 20페이지 내부 링크 404 0건
  - 구조화 데이터(Article + BreadcrumbList) 누락 0건
- Gate B: 미통과
  - 템플릿 섹션(`TL;DR`, `Prerequisites`, `Steps`, `Validation`, `Troubleshooting`, `References`) 누락 페이지: 20/20
  - ko/en 문서 쌍 누락: 0건

## 4) 이번 반영 사항 (Gate A blocker 해소)
- `/deploy`, `/en/deploy` 인덱스 페이지 추가
  - 기존 deploy 상세 페이지 breadcrumb가 가리키던 상위 경로 404 해소
- 반영 파일:
  - `site/src/pages/deploy/index.astro`
  - `site/src/pages/en/deploy/index.astro`
  - `site/src/i18n/navigation.ts`
  - `site/src/data/pageOrder.ts`

## 5) Gate B blocker 정리
- 공통 blocker:
  - 신규 20페이지 모두 템플릿 필수 섹션 일부 누락
- 누락 패턴:
  - Recipes: `Prerequisites`, `Troubleshooting` 공통 누락 + 일부 `TL;DR/Steps/Validation/References` 누락
  - Deploy: `Prerequisites`, `Steps`, `Troubleshooting`, `References` 중심 누락
  - Runtime/Ops: `TL;DR`, `Prerequisites`, `Steps`, `Troubleshooting`, `References` 누락

## 6) 권장 후속 조치
1. Release 2 신규 20페이지에 템플릿 섹션 표준화 적용
2. References를 공식 문서 우선으로 보강 (플랫폼/프레임워크 공식 링크)
3. 표준화 반영 후 `node site/scripts/release2-qa-audit.mjs` 재실행으로 Gate B 재검증

## 7) 재검증 결과 (Issue #22)
- 재검증 시각: 2026-02-17 (KST)
- 실행 브랜치: `codex/release2-gateb-template-standardization`
- 실행 명령:
  - `npm -C site run build`
  - `node site/scripts/release2-qa-audit.mjs`
- 결과:
  - `routeRenderFailures = 0`
  - `linkFailures = 0`
  - `jsonLdFailures = 0`
  - `templateFailures = 0`
  - `pairFailures = 0`
- 조치 요약:
  - `site/src/components/TemplateSections.astro` 공통 템플릿 섹션 컴포넌트 추가
  - Release 2 대상 20페이지에 템플릿 섹션 + 공식 문서 References 연결
  - `site/scripts/release2-qa-audit.mjs`를 렌더 결과 기반 점검으로 개선

<a id="recheck"></a>
## 8) 2026-12-14 재점검

- #17, #18의 10개 주제와 한영 20페이지에서 빌드 및 감사 성공. 렌더링, 내부 링크, 구조화 데이터, 템플릿, 번역 쌍 오류가 각각 0건이었다. References의 서로 다른 30개 주소에서 리디렉션을 포함해 HTTP 200을 확인했다.
- 한영 명령을 대조했다. 격리된 Linux의 Node 24에서 React TypeScript 템플릿 빌드와 개발 서버, Hono의 nodejs 템플릿 서버를 실행했다. Vite는 테스트 클라이언트와 같은 127.0.0.1에 바인딩했다. Python 3.12에서 합성 app/main.py에 app과 /health를 준비한 후 Uvicorn을 실행했다. 세 서버 모두 HTTP 200을 반환했다.
- Netlify 설정과 Railway 환경변수 예시는 문서로 검토했다. 외부 배포나 운영 비밀값은 사용하지 않았다.
- 이 점검은 당시의 72시간 운영 기록이나 승인 정보를 대체하지 않는다. #13, #14, #19는 미확인 항목을 유지하며 #27은 한영 문서 응답만 확인했고 원래 요청의 실패를 재현할 정보가 부족하다.
