// Keep prompts, options and explanations in the page. Analytics only needs the topic.
type Text = { ko: string; en: string };
interface Scenario {
  title: Text;
  trace: string;
  question: Text;
  options: [Text, Text];
  correct: 0 | 1;
  hint: Text;
  explanation: Text;
}

export const guidePractice = {
  spa: {
    title: { ko: '새로고침 때만 404가 뜬다면?', en: 'Why does only a refresh fail?' },
    trace: 'GET /               200 HTML\nGET /assets/app.js  200 JS\nGET /settings       404',
    question: {
      ko: '앱에서 설정 화면을 열면 잘 보이는데 새로고침하면 사라집니다. 서버에서 무엇을 바꿀까요?',
      en: 'Settings works when you click through the app. Refreshing breaks it. What should the server do?',
    },
    options: [
      { ko: '앱 경로 /settings에 index.html 제공', en: 'Serve index.html for the app route /settings' },
      { ko: '없는 JS 파일에도 index.html 제공', en: 'Serve index.html for missing JS files too' },
    ],
    correct: 0,
    hint: {
      ko: '브라우저는 JS 파일 자리에서 HTML을 실행할 수 없어요. 화면 경로와 파일 경로를 구분해 보세요.',
      en: 'A script request needs JavaScript. Look for the route that represents a screen.',
    },
    explanation: {
      ko: '새로고침은 서버에 /settings를 직접 요청해요. 앱을 다시 불러오면 라우터가 설정 화면을 보여 줍니다. 주소가 유지되는지 확인하세요.',
      en: 'Refresh requests /settings directly. The app shell loads and the router restores Settings. Check that the URL stays the same.',
    },
  },
  fetch: {
    title: { ko: 'API 응답이 아예 없다면?', en: 'What if the API never responds?' },
    trace: 'GET http://127.0.0.1:8000/api/v1/projects\nnet::ERR_CONNECTION_REFUSED',
    question: {
      ko: '로컬 API를 멈춘 뒤 목록을 다시 불렀습니다. 무엇부터 확인할까요?',
      en: 'You stopped the local API and reloaded the list. What should you check first?',
    },
    options: [
      { ko: '응답 JSON의 필드 이름', en: 'Field names in the JSON response' },
      { ko: '8000번 포트에서 서버가 실행 중인지', en: 'Whether the server is listening on port 8000' },
    ],
    correct: 1,
    hint: {
      ko: '아직 읽을 응답이 없어요. 연결이 거부된 이유를 먼저 찾아보세요.',
      en: 'There is no response to parse yet. Find out why the connection was refused.',
    },
    explanation: {
      ko: '서버를 다시 켜고 Reload를 누르세요. GET이 200을 반환하고 목록에 Demo가 다시 보이면 연결이 복구된 거예요.',
      en: 'Restart the API and click Reload. Look for a 200 GET response and Demo in the list.',
    },
  },
  cors: {
    title: { ko: '주소가 비슷한데 왜 차단될까?', en: 'Why do these origins differ?' },
    trace: 'Origin: http://localhost:5173\nAccess-Control-Allow-Origin: http://localhost:5174',
    question: {
      ko: '이 요청을 허용하려면 API가 어떤 출처를 응답 헤더에 넣어야 할까요?',
      en: 'Which origin should the API allow in its response to this request?',
    },
    options: [
      { ko: 'http://localhost:5174', en: 'http://localhost:5174' },
      { ko: 'http://localhost:5173', en: 'http://localhost:5173' },
    ],
    correct: 1,
    hint: {
      ko: '호스트 이름은 같지만 포트가 달라요. 요청의 Origin을 다시 확인하세요.',
      en: 'The hosts match but the ports differ. Check the Origin of the request again.',
    },
    explanation: {
      ko: '출처에는 프로토콜, 호스트, 포트가 모두 포함돼요. Network에서 요청의 Origin과 응답의 허용 출처를 비교하세요.',
      en: 'An origin includes scheme, host and port. Compare the request origin with the allowed origin in Network.',
    },
  },
  preflight: {
    title: { ko: 'POST가 보이지 않는 이유는?', en: 'Where did the POST go?' },
    trace: 'OPTIONS /api/v1/projects  405\nAccess-Control-Request-Method: POST',
    question: {
      ko: '브라우저가 사전 요청에서 멈췄습니다. 어디부터 확인할까요?',
      en: 'The browser stopped at preflight. What should you check first?',
    },
    options: [
      { ko: '서버와 프록시의 OPTIONS 처리', en: 'OPTIONS handling on the proxy and server' },
      { ko: 'POST로 전송할 프로젝트 이름', en: 'The project name in the POST body' },
    ],
    correct: 0,
    hint: {
      ko: 'POST가 아직 전송되지 않았어요. 그 직전의 요청 방식을 살펴보세요.',
      en: 'The POST has not been sent yet. Look at the method on the preceding request.',
    },
    explanation: {
      ko: 'OPTIONS가 성공하고 출처, 메서드, 요청 헤더가 허용돼야 해요. 다시 추가한 뒤 Network에 실제 POST가 나타나는지 확인하세요.',
      en: 'Preflight needs a successful response allowing the origin, method and requested headers. Retry adding a project and look for the POST in Network.',
    },
  },
} satisfies Record<string, Scenario>;

export type GuideTopic = keyof typeof guidePractice;
