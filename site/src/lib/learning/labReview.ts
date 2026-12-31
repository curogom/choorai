import type { Incident } from './networkLab';

// One opt-in bookmark shared by both locales. Never serialize a trace or an answer.
export const reviewKey = 'choorai-lab-review-v1';
export type ReviewSlot = Incident | null | 'invalid' | 'unavailable';

export function readReview(): ReviewSlot {
  try {
    const value = localStorage.getItem(reviewKey);
    if (value === null) return null;
    if (value === '1') return 'list';
    if (value === '2') return 'save';
    return 'invalid';
  } catch {
    return 'unavailable';
  }
}

export function isProblem(slot: ReviewSlot): slot is Incident {
  return slot === 'list' || slot === 'save';
}

// Never overwrite a slot that changed in a different tab or has an unknown format.
export function changeReview(expected: ReviewSlot, next: Incident | null) {
  const current = readReview();
  if (current === 'invalid' || current === 'unavailable') return current;
  if (current !== expected) return 'stale';
  try {
    if (next === null) localStorage.removeItem(reviewKey);
    else localStorage.setItem(reviewKey, next === 'list' ? '1' : '2');
    return readReview() === next ? 'ok' : 'unavailable';
  } catch {
    return 'unavailable';
  }
}
