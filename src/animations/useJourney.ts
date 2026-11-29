import { useEffect } from 'react';
import { gsap } from 'gsap';
import { useExperience, viewMotion, type SceneName } from '../core/experienceStore';

export function useJourney(destination: SceneName | null, solarReady: boolean) {
  const reduced = useExperience((state) => state.reduced);

  useEffect(() => {
    if (!destination) return;
    const state = useExperience.getState();
    if (reduced) {
      state.arrive(destination);
      state.finish();
      return;
    }
    if (destination === 'solar' && !solarReady) return;

    const timeline = gsap.timeline({ onComplete: state.finish });
    timeline
      .to(viewMotion, { flight: 1, duration: .83, ease: 'power2.in' })
      .to(viewMotion, { streaks: 1, duration: .72, ease: 'power2.inOut' }, .13)
      .call(() => state.arrive(destination))
      .to(viewMotion, { flight: 0, duration: .95, ease: 'power3.out' })
      .to(viewMotion, { streaks: 0, duration: .72, ease: 'power2.out' }, '-=.95');

    return () => {
      timeline.kill();
      viewMotion.flight = 0;
      viewMotion.streaks = 0;
    };
  }, [destination, solarReady, reduced]);
}
