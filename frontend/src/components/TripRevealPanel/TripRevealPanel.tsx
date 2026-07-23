// TripRevealPanel — full rich trip detail revealed after generation
import React, { useRef, useEffect, useState } from 'react';
import { gsap, EASE } from '../../animations/gsapConfig';
import type { TripData } from '../../services/tripService';
import BoardingPassFlip from '../FlightTimeline/BoardingPassFlip';
import BudgetDonut from '../BudgetChart/BudgetDonut';
import GalleryGrid from '../PhotoCanvas/GalleryGrid';
import { MapPin, Sun, Star, ChevronDown, ChevronUp } from 'lucide-react';

interface TripRevealPanelProps {
  trip: TripData;
}

export default function TripRevealPanel({ trip }: TripRevealPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [showBudget, setShowBudget] = useState(false);

  useEffect(() => {
    if (!panelRef.current) return;
    gsap.fromTo(panelRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: EASE.smooth }
    );
    // Delay budget chart reveal
    setTimeout(() => setShowBudget(true), 900);
  }, [trip]);

  return (
    <div
      ref={panelRef}
      style={{
        borderTop: '1px solid #27272a',
        background: '#0d0d0f',
        overflow: 'hidden',
        opacity: 0,
      }}
    >
      {/* Collapsed header */}
      <button
        onClick={() => setExpanded(v => !v)}
        style={{
          width: '100%', padding: '10px 14px', background: 'none', border: 'none',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '10px', color: '#34d399', fontFamily: 'Geist Mono, monospace', fontWeight: 700 }}>
            {trip.destination.toUpperCase()}
          </span>
          <span style={{ fontSize: '10px', color: '#71717a', fontFamily: 'Geist Mono, monospace' }}>
            {trip.duration_days}D · ${trip.budget_usd.toLocaleString()} · {trip.hotel?.area}
          </span>
        </div>
        {expanded ? <ChevronUp size={14} color="#71717a" /> : <ChevronDown size={14} color="#71717a" />}
      </button>

      {/* Expanded content */}
      {expanded && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0, maxHeight: '50vh', overflowY: 'auto', padding: '0 14px 14px' }}>

          {/* Gallery */}
          {trip.gallery.length > 0 && (
            <GalleryGrid images={trip.gallery} visible={true} />
          )}

          {/* Hotel */}
          <div style={{ background: '#18181b', borderRadius: '8px', padding: '10px 12px', border: '1px solid #27272a', marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#f4f4f5' }}>{trip.hotel.name}</div>
                <div style={{ fontSize: '11px', color: '#71717a', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  <MapPin size={10} color="#34d399" />
                  {trip.hotel.area} · ${trip.hotel.price_per_night}/night
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Star size={11} color="#f59e0b" fill="#f59e0b" />
                <span style={{ fontSize: '12px', color: '#f4f4f5', fontWeight: 600 }}>{trip.hotel.rating}</span>
              </div>
            </div>
          </div>

          {/* Flights */}
          {trip.flights?.outbound?.airline && (
            <div style={{ marginBottom: '8px' }}>
              <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#71717a', marginBottom: '6px', fontWeight: 600 }}>FLIGHTS</div>
              <BoardingPassFlip leg={trip.flights.outbound} label="Outbound" />
              <div style={{ marginTop: '8px' }}>
                <BoardingPassFlip leg={trip.flights.return} label="Return" />
              </div>
            </div>
          )}

          {/* Itinerary Days */}
          <div style={{ marginBottom: '8px' }}>
            <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#71717a', marginBottom: '8px', fontWeight: 600 }}>ITINERARY</div>
            {trip.itinerary.map(day => (
              <div key={day.day} className="itinerary-day" style={{
                background: '#18181b', borderRadius: '8px', padding: '10px 12px',
                border: '1px solid #27272a', marginBottom: '6px', opacity: 0,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#34d399', fontWeight: 700 }}>DAY {day.day}</span>
                    <span style={{ fontSize: '12px', color: '#f4f4f5', fontWeight: 600 }}>{day.title}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '13px' }}>{day.weather.icon}</span>
                    <span style={{ fontSize: '11px', color: '#71717a' }}>{day.weather.temp_c}°C</span>
                  </div>
                </div>
                {day.activities.map((act, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: '8px',
                    padding: '5px 0', borderTop: i > 0 ? '1px solid #1f1f22' : 'none',
                  }}>
                    <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#71717a', flexShrink: 0, paddingTop: '1px' }}>{act.time}</span>
                    <span style={{ fontSize: '13px', flexShrink: 0 }}>{act.icon}</span>
                    <div>
                      <div style={{ fontSize: '12px', color: '#f4f4f5', fontWeight: 500 }}>{act.name}</div>
                      <div style={{ fontSize: '11px', color: '#71717a', marginTop: '1px' }}>{act.description}</div>
                    </div>
                    <span style={{ marginLeft: 'auto', fontSize: '11px', color: act.cost > 0 ? '#a1a1aa' : '#34d399', flexShrink: 0, fontFamily: 'Geist Mono, monospace' }}>
                      {act.cost > 0 ? `$${act.cost}` : 'FREE'}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Budget Donut */}
          <div style={{ background: '#18181b', borderRadius: '8px', padding: '12px', border: '1px solid #27272a', marginBottom: '8px' }}>
            <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#71717a', marginBottom: '8px', fontWeight: 600 }}>BUDGET BREAKDOWN</div>
            <BudgetDonut breakdown={trip.budget_breakdown} visible={showBudget} />
          </div>

          {/* Tips */}
          {trip.tips?.length > 0 && (
            <div style={{ background: 'rgba(52,211,153,0.04)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: '8px', padding: '10px 12px' }}>
              <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#34d399', marginBottom: '6px', fontWeight: 600 }}>LOCAL INTEL</div>
              {trip.tips.map((tip, i) => (
                <div key={i} style={{ fontSize: '12px', color: '#a1a1aa', display: 'flex', gap: '6px', marginBottom: '4px', lineHeight: 1.5 }}>
                  <span style={{ color: '#34d399', flexShrink: 0 }}>›</span>
                  {tip}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
