// Telemetry.tsx — HUD readout with GSAP number tween animations
import React, { useRef, useEffect, useState } from 'react';
import { gsap } from '../../animations/gsapConfig';
import { useStore } from '../../store/useStore';

export default function Telemetry() {
  const { selectedDestination, tripData } = useStore();

  const latObj = useRef({ val: 35.6762 });
  const lngObj = useRef({ val: 139.6503 });
  const [dispLat, setDispLat] = useState('35.6762');
  const [dispLng, setDispLng] = useState('139.6503');
  const [target, setTarget] = useState('TOKYO');

  useEffect(() => {
    if (!selectedDestination) return;

    setTarget(selectedDestination.name?.toUpperCase() || 'UNKNOWN');

    // Tween lat
    gsap.to(latObj.current, {
      val: selectedDestination.lat,
      duration: 1.4,
      ease: 'power2.out',
      onUpdate: () => setDispLat(latObj.current.val.toFixed(4)),
    });

    // Tween lng
    gsap.to(lngObj.current, {
      val: selectedDestination.lng,
      duration: 1.4,
      ease: 'power2.out',
      onUpdate: () => setDispLng(lngObj.current.val.toFixed(4)),
    });
  }, [selectedDestination]);

  const conditionIcon = tripData?.itinerary?.[0]?.weather?.icon || '';
  const tempC = tripData?.itinerary?.[0]?.weather?.temp_c;

  return (
    <div
      className="font-mono"
      style={{
        position: 'absolute',
        top: 20,
        right: 24,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '5px',
        fontSize: '11px',
        color: '#71717a',
        pointerEvents: 'none',
        textShadow: '0 1px 8px rgba(0,0,0,0.8)',
      }}
    >
      <div style={{ color: '#34d399', fontWeight: 700, fontSize: '12px' }}>
        TARGET: {target}
      </div>
      <div>LAT: {dispLat}° N</div>
      <div>LNG: {dispLng}° E</div>
      <div>ALT: 420.5 KM</div>
      <div>BEARING: 042° SE</div>
      {tempC !== undefined && (
        <div style={{ color: '#a1a1aa' }}>{conditionIcon} {tempC}°C</div>
      )}
      <div style={{ color: '#34d399', fontSize: '10px', marginTop: '2px' }}>
        SAT-LOCK: ACTIVE
      </div>
    </div>
  );
}
