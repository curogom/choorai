// A deliberately small model of a static SPA and a local JSON API.
// These values describe examples only. No network access or server configuration.
export const labIds = ['routing', 'api', 'cors'] as const;
export type Lab = typeof labIds[number];
export type Policy = 'files' | 'all' | 'screens';
export type Port = 8000 | 8001;
export type Origin = 'http://localhost:5173' | 'http://localhost:5174';
export type Observation = { request: string; response: string; expected: string };

export function routing(policy: Policy): Observation[] {
  return [
    { request: 'GET /settings', response: policy === 'files' ? '404' : '200 index.html', expected: '200 index.html' },
    { request: 'GET /assets/app.js', response: '200 JS', expected: '200 JS' },
    { request: 'GET /assets/missing.js', response: policy === 'all' ? '200 index.html' : '404', expected: '404' },
  ];
}

const apiServerPort = 8000;
export type ApiSession = {
  running: boolean;
  port: Port;
  step: 'connect' | 'stop' | 'restart' | 'done';
};
export const initialApi: ApiSession = { running: false, port: 8001, step: 'connect' };

type ApiChange = { running: boolean } | { port: Port } | 'reset';

// A port mismatch can also break the connection. Only a server stop and
// restart on the working port demonstrates the recovery in this exercise.
export function changeApi(state: ApiSession, change: ApiChange): ApiSession {
  if (change === 'reset') return initialApi;
  const { running, port } = { ...state, ...change };
  if (running === state.running && port === state.port) return state;
  if (port !== apiServerPort) return { running, port, step: 'connect' };
  if (!running) {
    const stopped = state.running && state.port === apiServerPort;
    return { running, port, step: stopped ? 'restart' : 'connect' };
  }
  return { running, port, step: state.step === 'restart' ? 'done' : 'stop' };
}

export function api(running: boolean, port: number, listeningPort = apiServerPort): Observation[] {
  const reachesServer = running && port === listeningPort;
  return [
    { request: '127.0.0.1:' + port, response: reachesServer ? 'TCP OK' : 'ERR_CONNECTION_REFUSED', expected: 'TCP OK' },
    { request: 'GET /api/v1/projects', response: reachesServer ? '200 JSON' : '—', expected: '200 JSON' },
    { request: 'UI', response: reachesServer ? 'Demo' : 'Failed to fetch', expected: 'Demo' },
  ];
}

const pageOrigin: Origin = 'http://localhost:5173';

// JSON POST with no credentials, a fixed request origin and no cached preflight.
// The server allows Content-Type and sends the same origin header on the POST.
export function cors(origin: Origin, optionsEnabled: boolean, page: Origin = pageOrigin): Observation[] {
  const matches = origin === page;
  return [
    { request: 'OPTIONS /api/v1/projects', response: optionsEnabled ? '204' : '405', expected: '204' },
    { request: 'Access-Control-Allow-Origin', response: optionsEnabled ? origin : '—', expected: page },
    { request: 'POST /api/v1/projects', response: optionsEnabled && matches ? '201 JSON' : '—', expected: '201 JSON' },
  ];
}

export function passes(rows: Observation[]) {
  return rows.length > 0 && rows.every(row => row.response === row.expected);
}

export type Incident = 'list' | 'save';
export type Repair = 'restart' | 'port' | 'origin';

export const scenarios = {
  original: { port: apiServerPort, wrongPort: 8001, page: pageOrigin, wrongOrigin: 'http://localhost:5174' },
  review: { port: 8081, wrongPort: 8080, page: 'http://localhost:5174', wrongOrigin: pageOrigin },
} as const;
type Scenario = keyof typeof scenarios;

// Each retry starts with the original fault. The API is already running,
// so restarting it without a configuration change leaves both faults intact.
export function simulateRepair(incident: Incident, repair?: Repair, scenario: Scenario = 'original') {
  const config = scenarios[scenario];
  const port = incident === 'list' && repair !== 'port' ? config.wrongPort : config.port;
  const read = api(true, port, config.port);
  const [connection, get, screen] = read;
  const trace = {
    server: '127.0.0.1:' + config.port,
    target: connection.request,
    connection: connection.response,
    get: get.response,
    screen: screen.response,
  };
  if (incident === 'list') return { ...trace, incident, ok: passes(read) };

  // GET already permits the page. Only the write route's CORS policy differs.
  const write = cors(repair === 'origin' ? config.page : config.wrongOrigin, true, config.page);
  const [options, origin, post] = write;
  return {
    ...trace, incident, ok: passes(read) && passes(write),
    page: origin.expected, allowed: origin.response, options: options.response, post: post.response,
  };
}

type Attempt = { choice: Repair | null; result: ReturnType<typeof simulateRepair> | null };
type Diagnosis = Record<Incident, Attempt>;
export const initialDiagnosis: Diagnosis = {
  list: { choice: null, result: null },
  save: { choice: null, result: null },
};

// A new prediction clears that case's result. Only an explicit retry runs it.
export function changeDiagnosis(state: Diagnosis, { incident, action, scenario }: {
  incident: Incident; action: Repair | 'retry'; scenario?: Scenario;
}): Diagnosis {
  const choice = action === 'retry' ? state[incident].choice : action;
  if (!choice) return state;
  const result = action === 'retry' ? simulateRepair(incident, choice, scenario) : null;
  return { ...state, [incident]: { choice, result } };
}
