import type { GuideTopic } from '../../data/guidePractice';

type Locale = 'ko' | 'en';
type Course = 'mission' | 'quickstart' | 'web_button' | `guide_${GuideTopic}`;

// Count each observed milestone once in this browser, across tabs and languages.
// Never read lesson text or use the learner's identifiers as event parameters.
function once(course: Course, action: string, step: number, locale: Locale) {
  if (typeof window === 'undefined' || !window.chooraiTrack) return;
  const event = course + '_' + action;
  const key = 'choorai-seen-v1:' + event;
  const send = () => {
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
      window.chooraiTrack?.(event, { course, step, locale });
    } catch { /* Analytics must never interrupt saving or navigation. */ }
  };
  try {
    // A pending lock request can be cancelled as soon as a link navigates.
    if (action === 'next') send();
    else if (window.navigator?.locks) void window.navigator.locks.request(key, send).catch(() => {});
    else send();
  } catch { /* No storage access: skip the event. */ }
}

export function missionCheck(day: number, locale: Locale, complete: boolean) {
  if (!Number.isInteger(day) || day < 1 || day > 14) return;
  once('mission', 'start', day, locale);
  once('mission', 'day_' + day, day, locale);
  if (complete) once('mission', 'complete', 14, locale);
}

const steps = new Map([
  ['60min-step1', 1], ['60min-frontend-react', 2], ['60min-frontend-vue', 2],
  ['60min-backend-fastapi', 3], ['60min-backend-hono', 3], ['60min-connect', 4], ['60min-deploy', 5],
]);

export function quickCheck(key: string, locale: Locale, stageDone: boolean, allDone: boolean) {
  const step = steps.get(key);
  if (!step) return;
  once('quickstart', 'start', step, locale);
  if (stageDone) once('quickstart', 'step_' + step, step, locale);
  if (allDone) once('quickstart', 'complete', 5, locale);
}

const buttonSteps = { run: 1, repair_confirmed: 3, variation_confirmed: 4, next: 5 } as const;
export function buttonAction(action: keyof typeof buttonSteps, locale: Locale) {
  once('web_button', action, buttonSteps[action], locale);
}

export function guideAction(topic: string | undefined, action: 'try' | 'next', locale: string | undefined) {
  if (locale !== 'ko' && locale !== 'en') return;
  if (topic !== 'spa' && topic !== 'cors' && topic !== 'fetch' && topic !== 'preflight') return;
  once(`guide_${topic}`, action, action === 'try' ? 1 : 2, locale);
}
