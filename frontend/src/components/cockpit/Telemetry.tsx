import React from 'react';
import { useStore } from '../../store/useStore';

export default function Telemetry() {
  const { selectedDestination } = useStore();

  const lat = selectedDestination?.lat ? selectedDestination.lat.toFixed(4) : '35.6762';
  const lng = selectedDestination?.lng ? selectedDestination.lng.toFixed(4) : '139.6503';
  const target = selectedDestination?.name ? selectedDestination.name.toUpperCase() : 'TOKYO';

  return (
    <div 
      className="font-mono"
      style={{
        position: 'absolute',
        top: '20px',
        right: '24px',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '6px',
        fontSize: '11px',
        color: '#71717a',
        pointerEvents: 'none'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34d399', fontWeight: 600 }}>
        <span>TARGET: {target}</span>
      </div>
      <div>LAT: {lat}° N</div>
      <div>LNG: {lng}° E</div>
      <div>ALT: 420.5 KM</div>
      <div>BEARING: 042° SE</div>
      <div style={{ color: '#34d399', fontSize: '10px', marginTop: '4px' }}>SAT-LOCK: ACTIVE</div>
    </div>
  );
}
