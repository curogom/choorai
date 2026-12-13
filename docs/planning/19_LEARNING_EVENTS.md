# Choorai 학습 전환 보고서

운영 사이트에서만 GA4를 불러온다. DNT 또는 GPC가 켜져 있으면 태그와 중복 방지 표시를 만들지 않는다. 신규 이벤트는 이름에 행동을 표시하며 별도 매개변수는 course, step, locale로 제한한다. locale은 처음 체크한 페이지 언어다. 브라우저 사이트 데이터가 유지되는 동안 각 이벤트 이름을 한 번만 시도한다. 언어 전환, 체크 취소 후 재체크, 과정 초기화로 표시를 지우지 않는다. Web Locks를 지원하지 않는 환경의 동시 쓰기는 중복될 수 있다. 저장소 차단 시 수집하지 않는다. 전송 차단, 페이지 이동 또는 네트워크 오류가 있으면 실제 행동보다 적게 집계될 수 있다.

| 과정 | 시작 | 중간 | 완료 |
|---|---|---|---|
| mission | mission_start (첫 일차 체크 저장) | mission_day_1 ~ mission_day_14 | mission_complete (14개 모두 체크) |
| quickstart | quickstart_start (첫 항목 체크 저장) | quickstart_step_1 ~ quickstart_step_5 | quickstart_complete (선택 경로 5단계 모두 체크) |
| web_button | web_button_run (실행 가능한 미리보기 생성) | web_button_repair_confirmed, web_button_variation_confirmed (자가 확인) | web_button_next (다음 수업 링크 클릭) |

## GA4 탐색에서 확인하기

- 배포 다음 날부터 온전한 28일을 관찰한다. 이벤트 이름을 기준으로 사용자를 세고, 한 사용자가 단계 사이에 다른 행동을 할 수 있는 닫힌 퍼널을 사용한다. 시작 후 14일의 관찰 기회가 보장된 첫 14일 유입을 별도로 살핀다.
- 14일 과정은 mission_day_1 → mission_day_7 → mission_complete 순으로 본다. 1일차 사용자 중 7일차 도달자, 전체 체크 도달자 비중을 각각 계산한다. 순서를 건너뛴 사용자는 이벤트 보고서에서 별도로 확인한다. 실제 서비스 배포 성공률로 해석하지 않는다.
- 60분 과정은 quickstart_start → quickstart_step_1 → quickstart_step_2 → quickstart_step_3 → quickstart_step_4 → quickstart_complete 순으로 본다. start_60min은 기존 유입 링크 클릭이다. 마지막 요약 화면 방문만으로 완주를 기록하지 않는다.
- 버튼 과정은 위 표의 네 이벤트를 순서대로 적용한다. 시작부터 다음 수업 클릭까지의 비율과 각 단계 이탈을 비교한다.
- GA4 기본 click으로 외부 이동을 확인한다. 이전 click_external_*와 합산하지 않는다. 테스트할 때 실제 GA 수집과 GitHub 이동을 차단하고, 모의 문자열이 URL과 전송 본문에 없는지 확인한다.
