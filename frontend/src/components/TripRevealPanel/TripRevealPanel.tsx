// TripRevealPanel — Polaroid style side card
import React, { useRef, useEffect, useState } from 'react';
import { gsap, EASE } from '../../animations/gsapConfig';
import type { TripData } from '../../services/tripService';
import BoardingPassFlip from '../FlightTimeline/BoardingPassFlip';
import BudgetDonut from '../BudgetChart/BudgetDonut';
import GalleryGrid from '../PhotoCanvas/GalleryGrid';
import { MapPin, Star, PlaneTakeoff, Info, Camera } from 'lucide-react';

interface TripRevealPanelProps {
  trip: TripData;
}

const formatCurrency = (usd: number) => {
  return `$${usd.toLocaleString()} (₹${(usd * 83).toLocaleString()})`;
};

export default function TripRevealPanel({ trip }: TripRevealPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [showBudget, setShowBudget] = useState(false);

  useEffect(() => {
    if (!panelRef.current) return;
    // Slide in from the left (from behind the command console)
    gsap.fromTo(panelRef.current,
      { opacity: 0, x: -30, rotateY: -10, transformPerspective: 1000 },
      { opacity: 1, x: 0, rotateY: 0, duration: 0.7, ease: 'power3.out' }
    );
    
    // Stagger in the itinerary items
    const items = panelRef.current.querySelectorAll('.polaroid-item');
    if (items.length) {
      gsap.fromTo(items,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out', delay: 0.3 }
      );
    }

    setTimeout(() => setShowBudget(true), 900);
  }, [trip]);

  return (
    <div
      ref={panelRef}
      className="cockpit-surface"
      style={{
        width: 400,
        height: 480, // Same initial height as the console
        maxHeight: '85vh',
        borderRadius: 14,
        border: '1px solid #27272a',
        background: '#111113',
        boxShadow: '0 24px 60px rgba(0,0,0,0.9)',
        overflowY: 'auto',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0, // Prevent shrinking in the flex row
      }}
    >
      {/* Polaroid Image Header */}
      <div style={{ position: 'relative', width: '100%', height: 220, flexShrink: 0 }}>
        <img 
          src={trip.hero_image} 
          alt={trip.destination} 
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
        />
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'linear-gradient(to top, #111113 0%, transparent 100%)',
          height: 90,
        }} />
        <div style={{
          position: 'absolute', bottom: 16, left: 16, right: 16,
        }}>
          <h2 style={{ margin: 0, fontSize: '26px', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' }}>
            {trip.destination.toUpperCase()}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
            <span style={{ fontSize: '11px', color: '#34d399', fontFamily: 'Geist Mono, monospace', fontWeight: 600 }}>
              {trip.duration_days} DAYS
            </span>
            <span style={{ fontSize: '11px', color: '#a1a1aa', fontFamily: 'Geist Mono, monospace' }}>
              {formatCurrency(trip.budget_usd)}
            </span>
          </div>
        </div>
      </div>

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Gallery */}
        {trip.gallery && trip.gallery.length > 0 && (
          <div className="polaroid-item">
             <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Camera size={14} color="#71717a" />
              <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#71717a', fontWeight: 600 }}>PHOTO RECONNAISSANCE</div>
            </div>
            <GalleryGrid images={trip.gallery.slice(0, 4)} visible={true} />
          </div>
        )}

        {/* Hotel */}
        <div className="polaroid-item" style={{ background: '#18181b', borderRadius: '8px', padding: '12px', border: '1px solid #27272a' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '10px', color: '#71717a', fontFamily: 'Geist Mono, monospace', fontWeight: 600, marginBottom: '4px' }}>BASECAMP</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#f4f4f5' }}>{trip.hotel.name}</div>
              <div style={{ fontSize: '12px', color: '#a1a1aa', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                <MapPin size={12} color="#34d399" />
                {trip.hotel.area} · {formatCurrency(trip.hotel.price_per_night)}/nt
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px', background: '#27272a', padding: '4px 6px', borderRadius: '4px' }}>
              <Star size={11} color="#f59e0b" fill="#f59e0b" />
              <span style={{ fontSize: '12px', color: '#f4f4f5', fontWeight: 600 }}>{trip.hotel.rating}</span>
            </div>
          </div>
        </div>

        {/* Flights */}
        {trip.flights?.outbound?.airline && (
          <div className="polaroid-item">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <PlaneTakeoff size={14} color="#71717a" />
              <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#71717a', fontWeight: 600 }}>FLIGHT LOG</div>
            </div>
            <BoardingPassFlip leg={trip.flights.outbound} label="Outbound" />
            <div style={{ marginTop: '8px' }}>
              <BoardingPassFlip leg={trip.flights.return} label="Return" />
            </div>
          </div>
        )}

        {/* Itinerary */}
        <div className="polaroid-item">
          <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#71717a', marginBottom: '10px', fontWeight: 600 }}>TACTICAL ITINERARY</div>
          {trip.itinerary.map((day, idx) => (
            <div key={day.day} style={{
              position: 'relative',
              paddingLeft: '16px',
              borderLeft: '1px solid #27272a',
              marginBottom: idx === trip.itinerary.length - 1 ? 0 : '16px',
            }}>
              {/* Timeline dot */}
              <div style={{
                position: 'absolute', left: -5, top: 0,
                width: 9, height: 9, borderRadius: '50%',
                background: '#09090b', border: '2px solid #34d399'
              }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', top: -3, position: 'relative', marginBottom: '8px' }}>
                <div>
                  <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#34d399', fontWeight: 700, display: 'block' }}>DAY {day.day}</span>
                  <span style={{ fontSize: '13px', color: '#f4f4f5', fontWeight: 600 }}>{day.title}</span>
                </div>
                <div style={{ fontSize: '15px' }}>{day.weather.icon}</div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {day.activities.map((act, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#71717a', width: '36px', flexShrink: 0, paddingTop: '2px' }}>{act.time}</span>
                    <span style={{ fontSize: '14px', flexShrink: 0 }}>{act.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', color: '#e4e4e7', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{act.name}</span>
                        <span style={{ fontSize: '11px', color: act.cost > 0 ? '#a1a1aa' : '#34d399', fontFamily: 'Geist Mono, monospace', marginLeft: '8px' }}>
                           {act.cost > 0 ? formatCurrency(act.cost) : 'FREE'}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#71717a', marginTop: '2px', lineHeight: 1.4 }}>{act.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Budget Donut */}
        <div className="polaroid-item" style={{ background: '#18181b', borderRadius: '8px', padding: '16px', border: '1px solid #27272a' }}>
          <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#71717a', marginBottom: '12px', fontWeight: 600 }}>BUDGET BREAKDOWN</div>
          <BudgetDonut breakdown={trip.budget_breakdown} visible={showBudget} />
        </div>

        {/* Tips */}
        {trip.tips?.length > 0 && (
          <div className="polaroid-item" style={{ background: 'rgba(52,211,153,0.05)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: '8px', padding: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Info size={14} color="#34d399" />
              <div style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#34d399', fontWeight: 700 }}>LOCAL INTEL</div>
            </div>
            <ul style={{ margin: 0, paddingLeft: '16px', color: '#a1a1aa', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {trip.tips.map((tip, i) => (
                <li key={i} style={{ lineHeight: 1.4 }}>{tip}</li>
              ))}
            </ul>
          </div>
        )}

      </div>
    </div>
  );
}
