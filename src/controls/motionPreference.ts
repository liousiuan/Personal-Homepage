import { useEffect } from 'react';
import { useExperience } from '../core/experienceStore';

const setting = 'cosmic-reduced-motion';

export function useMotionPreference() {
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    function update() {
      let saved = null;
      try { saved = localStorage.getItem(setting); } catch { /* Storage may be disabled. */ }
      useExperience.getState().setReduced(saved === null ? media.matches : saved === 'true');
    }
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
}

export function toggleMotionPreference() {
  const state = useExperience.getState();
  const reduced = !state.reduced;
  state.setReduced(reduced);
  try { localStorage.setItem(setting, String(reduced)); } catch { /* Keep the preference for this visit. */ }
}
