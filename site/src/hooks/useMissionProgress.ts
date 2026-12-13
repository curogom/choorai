import { useEffect, useState } from 'react';
import { LEGACY_KEY, MISSION_KEY, readMissions, type Mission } from '../lib/learning/missionProgress';

export function useMissionProgress(items: Mission[]) {
  const [checked, setChecked] = useState<Set<string> | null>();
  useEffect(() => {
    const load = () => {
      try { setChecked(readMissions(items)); } catch { setChecked(null); }
    };
    const changed = (e: StorageEvent) => {
      if (e.key === null || e.key === MISSION_KEY || e.key === LEGACY_KEY) load();
    };
    load();
    window.addEventListener('pageshow', load);
    window.addEventListener('storage', changed);
    return () => {
      window.removeEventListener('pageshow', load);
      window.removeEventListener('storage', changed);
    };
  }, [items]);
  const next = items.find(item => !checked?.has(item.id));
  const percent = checked ? Math.round(100 * checked.size / items.length) : 0;
  return { checked, next, percent };
}
