// HeroKenBurns.tsx — Full-bleed destination hero image with GSAP Ken Burns slow zoom
import React, { useRef, useEffect } from 'react';
import { gsap, EASE, DUR } from '../../animations/gsapConfig';

interface HeroKenBurnsProps {
  imageUrl: string;
  visible: boolean;
}

export default function HeroKenBurns({ imageUrl, visible }: HeroKenBurnsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !imgRef.current) return;

    if (visible) {
      // Fade in the overlay
      gsap.to(containerRef.current, { opacity: 1, duration: DUR.slow, ease: EASE.smooth });
      // Ken Burns: slow scale drift from 1.15 → 1.0
      gsap.fromTo(imgRef.current,
        { scale: 1.15 },
        { scale: 1.0, duration: DUR.kenBurns, ease: 'none', repeat: -1, yoyo: true }
      );
    } else {
      gsap.to(containerRef.current, { opacity: 0, duration: DUR.normal, ease: EASE.smooth });
    }
  }, [visible, imageUrl]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        opacity: 0,
        zIndex: 2,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* The actual image — separate from container so scale doesn't affect container */}
      <div
        ref={imgRef}
        style={{
          position: 'absolute',
          inset: '-8%',
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transformOrigin: 'center center',
        }}
      />
      {/* Dark gradient vignette so UI stays readable */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to right, rgba(9,9,11,0.92) 0%, rgba(9,9,11,0.55) 40%, rgba(9,9,11,0.35) 100%)',
        }}
      />
      {/* Bottom fade */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '40%',
          background: 'linear-gradient(to top, #09090b, transparent)',
        }}
      />
    </div>
  );
}
