import React from 'react';
import { useStore } from '../../store/useStore';
import { RotateCcw } from 'lucide-react';

export default function TopToolbar() {
  const { activeOverlays, toggleOverlay, setSelectedDestination } = useStore();

  const resetView = () => {
    setSelectedDestination(null);
  };

  return (
    <div style={{
      position: 'absolute',
      top: '16px',
      left: '280px',
      zIndex: 50,
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    }}>
      {/* Segmented Chip Group */}
      <div className="cockpit-surface" style={{
        padding: '4px 6px',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px'
      }}>
        <button
          onClick={() => toggleOverlay('routes')}
          style={{
            background: activeOverlays.routes ? '#27272a' : 'transparent',
            border: activeOverlays.routes ? '1px solid #34d399' : '1px solid transparent',
            borderRadius: '6px',
            padding: '6px 12px',
            color: activeOverlays.routes ? '#34d399' : '#a1a1aa',
            fontSize: '12px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          Routes
        </button>

        <button
          onClick={() => toggleOverlay('spots')}
          style={{
            background: activeOverlays.spots ? '#27272a' : 'transparent',
            border: activeOverlays.spots ? '1px solid #34d399' : '1px solid transparent',
            borderRadius: '6px',
            padding: '6px 12px',
            color: activeOverlays.spots ? '#34d399' : '#a1a1aa',
            fontSize: '12px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          Top Spots
        </button>

        <button
          onClick={() => toggleOverlay('weather')}
          style={{
            background: activeOverlays.weather ? '#27272a' : 'transparent',
            border: activeOverlays.weather ? '1px solid #34d399' : '1px solid transparent',
            borderRadius: '6px',
            padding: '6px 12px',
            color: activeOverlays.weather ? '#34d399' : '#a1a1aa',
            fontSize: '12px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          Weather
        </button>

        <button
          onClick={() => toggleOverlay('budget')}
          style={{
            background: activeOverlays.budget ? '#27272a' : 'transparent',
            border: activeOverlays.budget ? '1px solid #34d399' : '1px solid transparent',
            borderRadius: '6px',
            padding: '6px 12px',
            color: activeOverlays.budget ? '#34d399' : '#a1a1aa',
            fontSize: '12px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          Budget
        </button>
      </div>

      {/* Reset View Pill */}
      <button
        onClick={resetView}
        className="cockpit-surface"
        style={{
          padding: '6px 14px',
          borderRadius: '8px',
          color: '#f4f4f5',
          fontSize: '12px',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          cursor: 'pointer',
          border: '1px solid #27272a'
        }}
      >
        <RotateCcw size={13} color="#34d399" /> Reset View
      </button>
    </div>
  );
}
