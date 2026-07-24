// PlaneMotionPath.tsx — SVG flight path with GSAP MotionPathPlugin plane animation
import React, { useRef, useEffect, useId } from 'react';
import { gsap, MotionPathPlugin, EASE, DUR } from '../../animations/gsapConfig';

interface PlaneMotionPathProps {
  fromCode: string;
  toCode: string;
  duration: string;
  airline: string;
  animate?: boolean;
}

export default function PlaneMotionPath({
  fromCode,
  toCode,
  duration,
  airline,
  animate = true,
}: PlaneMotionPathProps) {
  const planeRef = useRef<SVGTextElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pathId = useId().replace(/:/g, '');

  useEffect(() => {
    if (!planeRef.current || !pathRef.current || !animate) return;

    gsap.fromTo(
      planeRef.current,
      { opacity: 0 },
      {
        opacity: 1,
        motionPath: {
          path: pathRef.current,
          align: pathRef.current,
          autoRotate: true,
          alignOrigin: [0.5, 0.5],
        },
        duration: DUR.reveal * 1.8,
        ease: 'power1.inOut',
        repeat: -1,
        repeatDelay: 1.5,
      }
    );
  }, [animate]);

  return (
    <div style={{ padding: '16px 0' }}>
      <svg viewBox="0 0 300 80" width="100%" height="80" style={{ overflow: 'visible' }}>
        {/* Dotted path */}
        <path
          ref={pathRef}
          id={pathId}
          d="M 20 60 Q 150 10 280 60"
          fill="none"
          stroke="rgba(52, 211, 153, 0.35)"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        {/* Departure dot */}
        <circle cx="20" cy="60" r="5" fill="#34d399" />
        {/* Arrival dot */}
        <circle cx="280" cy="60" r="5" fill="#34d399" opacity="0.6" />
        {/* Airport labels */}
        <text x="10" y="76" fill="#a1a1aa" fontSize="9" fontFamily="Geist Mono, monospace">{fromCode}</text>
        <text x="270" y="76" fill="#a1a1aa" fontSize="9" fontFamily="Geist Mono, monospace">{toCode}</text>
        {/* Duration label */}
        <text x="135" y="38" fill="#34d399" fontSize="8" fontFamily="Geist Mono, monospace" textAnchor="middle">{duration}</text>
        <text x="135" y="26" fill="#71717a" fontSize="7" fontFamily="Geist Mono, monospace" textAnchor="middle">{airline}</text>
        {/* Animated plane emoji */}
        <text ref={planeRef} fontSize="14" textAnchor="middle" dominantBaseline="middle" opacity="0">
          ✈
        </text>
      </svg>
    </div>
  );
}
