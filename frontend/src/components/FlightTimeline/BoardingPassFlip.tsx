// BoardingPassFlip.tsx — 3D flip between timeline and boarding pass view
import React, { useRef, useState } from 'react';
import { gsap, EASE } from '../../animations/gsapConfig';
import type { FlightLeg } from '../../services/tripService';
import PlaneMotionPath from './PlaneMotionPath';

interface BoardingPassFlipProps {
  leg: FlightLeg;
  label: string;
}

export default function BoardingPassFlip({ leg, label }: BoardingPassFlipProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [showBP, setShowBP] = useState(false);
  const [flipping, setFlipping] = useState(false);

  const flip = () => {
    if (flipping || !cardRef.current) return;
    setFlipping(true);
    gsap.to(cardRef.current, {
      rotateY: 90, duration: 0.25, ease: 'power2.in',
      onComplete: () => {
        setShowBP(v => !v);
        gsap.fromTo(cardRef.current!, { rotateY: -90 }, {
          rotateY: 0, duration: 0.3, ease: EASE.smooth,
          onComplete: () => setFlipping(false),
        });
      },
    });
  };

  return (
    <div style={{ perspective: '900px' }}>
      <div
        ref={cardRef}
        style={{
          background: '#18181b',
          border: '1px solid #27272a',
          borderRadius: '12px',
          overflow: 'hidden',
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
        }}
      >
        {!showBP ? (
          /* Timeline View */
          <div style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#34d399', fontWeight: 600 }}>
                {label.toUpperCase()}
              </span>
              <button
                onClick={flip}
                style={{
                  background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.25)',
                  borderRadius: '4px', padding: '3px 8px', color: '#34d399', fontSize: '10px',
                  fontFamily: 'Geist Mono, monospace', cursor: 'pointer',
                }}
              >
                BOARDING PASS ↻
              </button>
            </div>

            <PlaneMotionPath
              fromCode={leg.from.code}
              toCode={leg.to.code}
              duration={leg.duration}
              airline={leg.airline}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
              {[
                { label: 'DEPARTS', value: `${leg.from.city} ${leg.from.time}` },
                { label: 'ARRIVES', value: `${leg.to.city} ${leg.to.time}` },
                { label: 'FLIGHT', value: `${leg.airline} ${leg.flight_no}` },
                { label: 'CABIN', value: leg.cabin },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '9px', color: '#71717a', marginBottom: '2px' }}>{label}</div>
                  <div style={{ fontSize: '12px', color: '#f4f4f5', fontWeight: 500 }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Status badge */}
            <div style={{
              marginTop: '10px', display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '4px 10px', borderRadius: '20px',
              background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.3)',
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', animation: 'pulseEmerald 2s infinite' }} />
              <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#34d399' }}>{leg.status}</span>
            </div>
          </div>
        ) : (
          /* Boarding Pass View */
          <div style={{ padding: '16px', background: 'linear-gradient(135deg, #18181b 0%, #1a2420 100%)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: '16px', fontWeight: 700, color: '#f4f4f5', letterSpacing: '0.1em' }}>
                BOARDING PASS
              </span>
              <button onClick={flip} style={{ background: 'none', border: 'none', color: '#34d399', cursor: 'pointer', fontSize: '12px', fontFamily: 'Geist Mono, monospace' }}>
                ← BACK
              </button>
            </div>

            {/* Big airport codes */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#34d399', fontFamily: 'Geist Mono, monospace', letterSpacing: '-0.02em' }}>{leg.from.code}</div>
                <div style={{ fontSize: '10px', color: '#71717a', marginTop: '2px' }}>{leg.from.city}</div>
              </div>
              <div style={{ flex: 1, borderTop: '1px dashed #27272a' }} />
              <span style={{ fontSize: '20px' }}>✈</span>
              <div style={{ flex: 1, borderTop: '1px dashed #27272a' }} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#34d399', fontFamily: 'Geist Mono, monospace', letterSpacing: '-0.02em' }}>{leg.to.code}</div>
                <div style={{ fontSize: '10px', color: '#71717a', marginTop: '2px' }}>{leg.to.city}</div>
              </div>
            </div>

            <div style={{ borderTop: '1px dashed #27272a', paddingTop: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
              {[
                { label: 'FLIGHT', value: `${leg.airline} ${leg.flight_no}` },
                { label: 'SEAT', value: leg.seat },
                { label: 'TERMINAL', value: leg.from.terminal || 'T1' },
                { label: 'GATE', value: leg.from.gate || 'G1' },
                { label: 'DEP', value: leg.from.time },
                { label: 'CLASS', value: leg.cabin },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '9px', color: '#71717a' }}>{label}</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#f4f4f5', marginTop: '2px' }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Barcode lines */}
            <div style={{ marginTop: '14px', display: 'flex', gap: '2px', height: '28px', alignItems: 'flex-end' }}>
              {Array.from({ length: 36 }, (_, i) => (
                <div key={i} style={{ width: '2px', background: '#34d399', opacity: 0.4 + Math.random() * 0.6, height: `${40 + Math.random() * 60}%` }} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
