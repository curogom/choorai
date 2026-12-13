export const MISSION_KEY = 'checklist-mission-2week-v2';
export const LEGACY_KEY = MISSION_KEY + '-en';

export type Mission = { id: string; day: string; title: string };

export function readMissions(items: Pick<Mission, 'id'>[]): Set<string> {
  const valid = new Set(items.map(item => item.id));
  const checked = new Set<string>();
  for (const key of [MISSION_KEY, LEGACY_KEY]) {
    const raw = localStorage.getItem(key);
    if (raw === null) continue;
    const ids: unknown = JSON.parse(raw);
    if (!Array.isArray(ids) || ids.some(id => typeof id !== 'string')) throw Error('Invalid mission progress');
    for (const id of ids) if (valid.has(id)) checked.add(id);
  }
  return checked;
}

// Serialize read/modify/write between tabs when Web Locks is available.
export function withMissionLock(name: string, action: () => void, failed: () => void) {
  if (typeof window !== 'undefined' && window.navigator?.locks) {
    void navigator.locks.request(name, action).catch(failed);
  } else {
    try { action(); } catch { failed(); }
  }
}

export function saveMissionChecks(items: Pick<Mission, 'id'>[], edits: Map<string, boolean>) {
  const checked = readMissions(items);
  for (const [id, value] of edits) value ? checked.add(id) : checked.delete(id);
  localStorage.setItem(MISSION_KEY, JSON.stringify([...checked]));
  localStorage.removeItem(LEGACY_KEY);
  return checked;
}
