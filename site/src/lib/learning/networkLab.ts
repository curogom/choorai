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

export function api(running: boolean, port: Port): Observation[] {
  const reachesServer = running && port === apiServerPort;
  return [
    { request: '127.0.0.1:' + port, response: reachesServer ? 'TCP OK' : 'ERR_CONNECTION_REFUSED', expected: 'TCP OK' },
    { request: 'GET /api/v1/projects', response: reachesServer ? '200 JSON' : '—', expected: '200 JSON' },
    { request: 'UI', response: reachesServer ? 'Demo' : 'Failed to fetch', expected: 'Demo' },
  ];
}

// JSON POST with no credentials, a fixed request origin and no cached preflight.
// The server allows Content-Type and sends the same origin header on the POST.
export function cors(origin: Origin, optionsEnabled: boolean): Observation[] {
  const matches = origin === 'http://localhost:5173';
  return [
    { request: 'OPTIONS /api/v1/projects', response: optionsEnabled ? '204' : '405', expected: '204' },
    { request: 'Access-Control-Allow-Origin', response: optionsEnabled ? origin : '—', expected: 'http://localhost:5173' },
    { request: 'POST /api/v1/projects', response: optionsEnabled && matches ? '201 JSON' : '—', expected: '201 JSON' },
  ];
}

export function passes(rows: Observation[]) {
  return rows.length > 0 && rows.every(row => row.response === row.expected);
}
