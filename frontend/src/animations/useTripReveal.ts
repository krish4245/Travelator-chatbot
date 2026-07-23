// useTripReveal.ts — Master GSAP timeline orchestrating the full trip reveal sequence
import { useRef, useCallback } from 'react';
import { gsap, EASE, DUR } from './gsapConfig';

export function useTripReveal() {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const runReveal = useCallback((selectors: {
    hero?: string;
    telemetry?: string;
    gallery?: string;
    flight?: string;
    itinerary?: string;
    budget?: string;
  }) => {
    // Kill any existing reveal
    timelineRef.current?.kill();

    const tl = gsap.timeline();
    timelineRef.current = tl;

    // 1. Hero image fades in
    if (selectors.hero) {
      tl.to(selectors.hero, { opacity: 1, duration: DUR.slow, ease: EASE.smooth }, 0);
    }

    // 2. HUD telemetry numbers count up (handled in Telemetry component itself)

    // 3. Gallery cards stagger in (handled inside GalleryGrid)

    // 4. Flight card slides up
    if (selectors.flight) {
      tl.fromTo(selectors.flight,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: DUR.normal, ease: EASE.smooth },
        0.3
      );
    }

    // 5. Itinerary days cascade in
    if (selectors.itinerary) {
      tl.fromTo(`${selectors.itinerary} .itinerary-day`,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.09, duration: DUR.normal, ease: EASE.smooth },
        0.5
      );
    }

    // 6. Budget chart
    if (selectors.budget) {
      tl.fromTo(selectors.budget,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: DUR.normal, ease: EASE.smooth },
        0.8
      );
    }

    return tl;
  }, []);

  const killReveal = useCallback(() => {
    timelineRef.current?.kill();
  }, []);

  return { runReveal, killReveal };
}
