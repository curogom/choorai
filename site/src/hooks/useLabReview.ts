import { useEffect, useState } from 'react';
import { changeReview, isProblem, readReview, reviewKey, type ReviewSlot } from '../lib/learning/labReview';
import type { Incident } from '../lib/learning/networkLab';
import { withMissionLock as withStorageLock } from '../lib/learning/missionProgress';

export function useReviewSlot() {
  const [slot, setSlot] = useState<ReviewSlot>(null);

  useEffect(() => {
    const load = () => setSlot(readReview());
    const sync = (event: StorageEvent) => {
      if (event.key === null || event.key === reviewKey) load();
    };
    load();
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', load);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', load);
    };
  }, []);

  return { slot, setSlot };
}

export function useLabReview() {
  const { slot, setSlot } = useReviewSlot();
  const [temporary, setTemporary] = useState<Incident | null>(null);
  const [notice, setNotice] = useState<'stale' | 'removeFailed' | 'unsaved' | null>(null);
  const [busy, setBusy] = useState(false);
  const saved = isProblem(slot) ? slot : null;

  function change(next: Incident | null) {
    setBusy(true);
    const finish = (status: ReturnType<typeof changeReview>) => {
      setBusy(false);
      setSlot(readReview());
      if (status === 'stale') {
        setNotice('stale');
      } else if (status === 'ok') {
        setTemporary(null);
        setNotice(null);
      } else if (next) {
        setTemporary(next);
        setNotice('unsaved');
      } else {
        setNotice('removeFailed');
      }
    };
    withStorageLock(reviewKey, () => finish(changeReview(slot, next)), () => finish('unavailable'));
  }

  function practiceNow(problem: Incident | null) {
    setNotice(null);
    setTemporary(problem);
  }

  return { saved, temporary, busy, notice, change, practiceNow, blocked: slot === 'invalid' || slot === 'unavailable' };
}

export type LabReview = ReturnType<typeof useLabReview>;
