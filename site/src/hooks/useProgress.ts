import { useState, useEffect } from 'react';
import { TRACK_STORAGE_KEY } from '../data/challengePath';
import { calculateOverallProgress, calculateCurrentStep } from '../lib/progressStore';

export function useChallengeProgress() {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    const handleChange = () => {
      setProgress(calculateOverallProgress());
      setCurrentStep(calculateCurrentStep());
    };
    handleChange();
    window.addEventListener('60min-progress-change', handleChange);

    const handleStorage = (event: StorageEvent) => {
      const key = event.key;
      if (key === null || key === TRACK_STORAGE_KEY || key?.startsWith('checklist-60min')) handleChange();
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('60min-progress-change', handleChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return { progress, currentStep };
}
