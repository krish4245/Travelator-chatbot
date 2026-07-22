import React from 'react';
import { useStore } from '../store/useStore';
import { Plane, MapPin, Sun, DollarSign, Calendar } from 'lucide-react';

export default function MapToolbar() {
  const { activeOverlays, toggleOverlay, currentPlan, selectedDay, setSelectedDay, setSelectedDestination } = useStore();

  const days = currentPlan?.itinerary?.days || [];

  const handleDayClick = (dayNum: number) => {
    setSelectedDay(dayNum);
    const dayData = days.find((d: any) => d.day === dayNum);
    if (dayData && dayData.activities?.[0]) {
      const firstAct = dayData.activities[0];
      // Rotate globe if lat/lng available or keep destination context
      if (currentPlan?.weather) {
        setSelectedDestination({
          lat: currentPlan.weather.lat || 0,
          lng: currentPlan.weather.lng || 0,
          name: firstAct.name || `Day ${dayNum}`,
          country: currentPlan.knowledge?.destination || 'Destination'
        });
      }
    }
  };

  return (
    <div style={{
      position: 'absolute',
      top: '24px',
      left: '380px',
      zIndex: 50,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      pointerEvents: 'auto'
    }}>
      {/* FILTER CHIPS TOOLBAR */}
      <div className="glass" style={{
        padding: '6px 12px',
        borderRadius: '24px',
        border: '1px solid rgba(0, 212, 255, 0.3)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        background: 'rgba(10, 10, 26, 0.8)',
        backdropFilter: 'blur(12px)'
      }}>
        <button
          onClick={() => toggleOverlay('routes')}
          style={{
            background: activeOverlays.routes ? 'rgba(0, 212, 255, 0.25)' : 'transparent',
            border: activeOverlays.routes ? '1px solid #00d4ff' : '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px',
            padding: '5px 10px',
            color: activeOverlays.routes ? '#00d4ff' : '#94a3b8',
            fontSize: '11px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            cursor: 'pointer'
          }}
        >
          <Plane size={12} /> Routes
        </button>

        <button
          onClick={() => toggleOverlay('spots')}
          style={{
            background: activeOverlays.spots ? 'rgba(255, 0, 212, 0.25)' : 'transparent',
            border: activeOverlays.spots ? '1px solid #ff00d4' : '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px',
            padding: '5px 10px',
            color: activeOverlays.spots ? '#ff00d4' : '#94a3b8',
            fontSize: '11px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            cursor: 'pointer'
          }}
        >
          <MapPin size={12} /> Top Spots
        </button>

        <button
          onClick={() => toggleOverlay('weather')}
          style={{
            background: activeOverlays.weather ? 'rgba(251, 191, 36, 0.25)' : 'transparent',
            border: activeOverlays.weather ? '1px solid #fbbf24' : '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px',
            padding: '5px 10px',
            color: activeOverlays.weather ? '#fbbf24' : '#94a3b8',
            fontSize: '11px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            cursor: 'pointer'
          }}
        >
          <Sun size={12} /> Weather
        </button>

        <button
          onClick={() => toggleOverlay('budget')}
          style={{
            background: activeOverlays.budget ? 'rgba(16, 185, 129, 0.25)' : 'transparent',
            border: activeOverlays.budget ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px',
            padding: '5px 10px',
            color: activeOverlays.budget ? '#10b981' : '#94a3b8',
            fontSize: '11px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            cursor: 'pointer'
          }}
        >
          <DollarSign size={12} /> Budget
        </button>
      </div>

      {/* DAY TIMELINE SCRUBBER */}
      {days.length > 0 && (
        <div className="glass" style={{
          padding: '8px 14px',
          borderRadius: '24px',
          border: '1px solid rgba(255, 0, 212, 0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(10, 10, 26, 0.85)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 4px 20px rgba(255, 0, 212, 0.25)'
        }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={12} color="#ff00d4" /> TIMELINE:
          </span>

          {days.map((d: any) => (
            <button
              key={d.day}
              onClick={() => handleDayClick(d.day)}
              style={{
                background: selectedDay === d.day ? 'linear-gradient(135deg, #ff00d4 0%, #00d4ff 100%)' : 'rgba(255,255,255,0.06)',
                border: selectedDay === d.day ? 'none' : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                padding: '4px 10px',
                color: '#fff',
                fontSize: '11px',
                fontWeight: selectedDay === d.day ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Day {d.day}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
