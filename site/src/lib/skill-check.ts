type Pair = [string, string];
type Topic = { title: Pair; href: string; practice: Pair };
type Question = {
  topic: number;
  prompt: Pair;
  sample?: string;
  choices: [Pair, Pair, Pair];
  correct: number;
  why: Pair;
};

export const topics: Topic[] = [
  { title: ['화면', 'HTML & CSS'], href: '/learn/web-button/', practice: ['버튼의 문구와 색 바꾸기', 'Change the button label and color'] },
  { title: ['자바스크립트', 'JavaScript'], href: '/map/frontend-data-flow/', practice: ['화면에 값이 표시되는 순서 읽기', 'Trace how data reaches the screen'] },
  { title: ['웹 요청', 'HTTP'], href: '/lab/#api', practice: ['실험실에서 API 연결 복구하기', 'Restore the API connection in the lab'] },
  { title: ['데이터베이스', 'Database'], href: '/map/database/', practice: ['저장한 데이터를 다시 불러오는 과정 읽기', 'Follow a database write and read'] },
  { title: ['배포', 'Deployment'], href: '/map/deploy-basics/', practice: ['배포한 화면과 API 따로 확인하기', 'Check the deployed page and API separately'] },
];
export const questions: Question[] = [
  {
    topic: 0, sample: '<button class="save">Save</button>',
    prompt: ['버튼에 보이는 글자를 바꾸려면 어디를 고칠까요?', 'Which part sets the visible label on this button?'],
    choices: [['save', 'save'], ['Save', 'Save'], ['class', 'class']], correct: 1,
    why: ['두 태그 사이의 Save가 화면에 보입니다. 소문자 save는 클래스 이름입니다.', 'The text between the tags is Save. The lowercase save names a class.'],
  },
  {
    topic: 0, sample: '<button class="save">Save</button>',
    prompt: ['save 클래스에 스타일을 적용할 CSS 선택자는?', 'Which CSS selector targets the save class?'],
    choices: [['#save','#save'], ['save','save'], ['.save','.save']], correct: 2,
    why: ['점은 클래스, #은 ID를 선택합니다.', 'A dot selects a class. A hash selects an ID.'],
  },
  {
    topic: 1, sample: 'const names = ["A", "B"];\nconsole.log(names[1]);',
    prompt: ['콘솔에 어떤 값이 찍힐까요?', 'What is logged?'],
    choices: [['B','B'], ['A','A'], ['undefined','undefined']], correct: 0,
    why: ['배열의 첫 위치는 0이라서 1은 두 번째 값입니다.', 'Array positions start at zero, so index 1 selects the second value.'],
  },
  {
    topic: 1, sample: 'let n = 0;\nbutton.onclick = () => { n += 1; };',
    prompt: ['이 코드가 실행된 후 버튼을 두 번 누르면 n은?', 'After this runs, what is n after two clicks?'],
    choices: [['0','0'], ['1','1'], ['2','2']], correct: 2,
    why: ['클릭할 때마다 함수가 실행되어 n이 1씩 늘어납니다.', 'Each click calls the handler and adds one to n.'],
  },
  {
    topic: 2, sample: 'GET /api/notes → 404',
    prompt: ['서버가 요청한 경로를 찾지 못했습니다. 먼저 무엇을 확인할까요?', 'The server could not find this resource. What should you check first?'],
    choices: [['버튼 크기','Button size'], ['요청 경로와 서버 경로','Request path and server route'], ['화면 배율','Screen zoom']], correct: 1,
    why: ['404는 서버가 응답했다는 뜻입니다. 요청 주소와 리소스가 맞는지 대조하세요.', 'A 404 is a response. Check that the URL points to an existing resource.'],
  },
  {
    topic: 2, sample: 'fetch("http://localhost:8000/api/notes")',
    prompt: ['친구가 자신의 노트북에서 공개 페이지를 엽니다. 이 주소가 가리키는 곳은?', 'A friend opens your public page on their laptop. Where does this URL point?'],
    choices: [['친구의 노트북','Their laptop'], ['내 개발 컴퓨터','Your development computer'], ['사이트의 배포 서버','The hosting server']], correct: 0,
    why: ['브라우저에서 localhost는 그 브라우저가 실행되는 기기입니다.', 'In browser code, localhost refers to the device running that browser.'],
  },
  {
    topic: 3, sample: 'SELECT title FROM notes WHERE done = 1;',
    prompt: ['이 쿼리가 반환하는 것은?', 'What does this query return?'],
    choices: [['모든 행의 제목','Every title'], ['완료한 행의 개수','A count of completed rows'], ['done이 1인 행의 제목','Titles where done equals 1']], correct: 2,
    why: ['WHERE가 행을 거르고 SELECT title이 제목 열만 고릅니다.', 'WHERE filters rows and SELECT title picks the title column.'],
  },
  {
    topic: 3, sample: 'id INTEGER PRIMARY KEY, title TEXT',
    prompt: ['같은 제목의 메모가 두 개 있습니다. 한 행만 고를 때 쓸 열은?', 'Two notes share a title. Which column identifies just one row?'],
    choices: [['title','title'], ['id','id'], ['제목 길이','Title length']], correct: 1,
    why: ['기본 키인 id는 각 행을 고유하게 구분합니다.', 'The primary key id uniquely identifies each row.'],
  },
  {
    topic: 4, sample: 'GET / → 200\nGET /api/notes → 503',
    prompt: ['홈 화면이 열렸습니다. 지금 확인된 것은?', 'The home page opens. What do these results show?'],
    choices: [['화면은 열리지만 메모 요청은 실패','The page loads but the notes request failed'], ['두 요청 모두 성공','Both requests worked'], ['두 요청 모두 실패','Both requests failed']], correct: 0,
    why: ['200은 이 화면 요청의 성공이고 503은 메모 서비스가 현재 요청을 처리하지 못했다는 뜻입니다.', 'The page returned 200. The notes service returned 503 and could not serve the request.'],
  },
  {
    topic: 4, sample: 'GET /api/health → 200\nContent-Type: text/html\n<!doctype html>…',
    prompt: ['상태 API의 약속된 응답은 JSON입니다. 이 결과를 어떻게 판단할까요?', 'The health endpoint should return JSON. How would you interpret this result?'],
    choices: [['200이므로 검증 완료','200 proves the API works'], ['응답 형식이 달라 경로 확인 필요','Unexpected format, check routing'], ['데이터베이스 삭제 확인','The database was deleted']], correct: 1,
    why: ['화면용 HTML이 반환됐습니다. 상태 코드와 함께 내용과 경로도 확인하세요.', 'The body is HTML. Check the content and route along with the status code.'],
  },
];

export function grade(answers: number[]) {
  if (answers.length !== questions.length || !questions.every((q, i) =>
    Number.isInteger(answers[i]) && answers[i] >= 0 && answers[i] < q.choices.length)) return null;
  const scores = topics.map(() => 0);
  questions.forEach((q, i) => { if (q.correct === answers[i]) scores[q.topic]++; });
  return scores;
}

export const total = (scores: number[]) => scores.reduce((sum, n) => sum + n, 0);
export function recommendation(scores: number[]) {
  const lowest = Math.min(...scores);
  return lowest === 2 ? null : topics[scores.indexOf(lowest)];
}

export const scoreKey = 'choorai:check:v1';
export function parseScores(raw: string | null): number[] | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) && data.length === topics.length &&
      data.every(n => Number.isInteger(n) && n >= 0 && n <= 2) ? data : null;
  } catch { return null; }
}
