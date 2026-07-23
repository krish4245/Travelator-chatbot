// TypingIndicator.tsx — Radar-sweep loading indicator (sat-ops themed)
import React, { useRef, useEffect, useState } from 'react';
import { gsap } from '../../animations/gsapConfig';

const STATUS_MESSAGES = [
  'Querying flight networks…',
  'Cross-referencing budget data…',
  'Scanning ML landmark index…',
  'Compiling tactical itinerary…',
  'Calibrating weather feeds…',
  'Locking satellite coordinates…',
];

export default function TypingIndicator() {
  const sweepRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [statusIdx, setStatusIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Rotate the radar sweep
    if (sweepRef.current) {
      gsap.to(sweepRef.current, {
        rotation: 360,
        repeat: -1,
        ease: 'none',
        duration: 1.5,
      });
    }

    // Pulse the outer ring
    if (dotRef.current) {
      gsap.to(dotRef.current, {
        scale: 1.08,
        opacity: 0.7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        duration: 0.9,
      });
    }

    // Cycle status text with crossfade
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setStatusIdx(i => (i + 1) % STATUS_MESSAGES.length);
        setVisible(true);
      }, 200);
    }, 1300);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px 14px',
      background: 'rgba(52, 211, 153, 0.06)',
      border: '1px solid rgba(52, 211, 153, 0.25)',
      borderRadius: '10px',
      alignSelf: 'flex-start',
    }}>
      {/* Radar circle */}
      <div
        ref={dotRef}
        style={{
          position: 'relative',
          width: 32,
          height: 32,
          borderRadius: '50%',
          border: '1.5px solid rgba(52, 211, 153, 0.5)',
          flexShrink: 0,
          overflow: 'hidden',
          background: 'rgba(52, 211, 153, 0.05)',
        }}
      >
        {/* Sweep gradient */}
        <div
          ref={sweepRef}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'conic-gradient(rgba(52,211,153,0.6) 0deg, transparent 90deg, transparent 360deg)',
          }}
        />
        {/* Center dot */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          width: 4,
          height: 4,
          borderRadius: '50%',
          background: '#34d399',
        }} />
      </div>

      {/* Cycling status text */}
      <span
        style={{
          fontFamily: 'Geist Mono, monospace',
          fontSize: '12px',
          color: '#34d399',
          transition: 'opacity 0.2s ease',
          opacity: visible ? 1 : 0,
        }}
      >
        {STATUS_MESSAGES[statusIdx]}
      </span>
    </div>
  );
}
