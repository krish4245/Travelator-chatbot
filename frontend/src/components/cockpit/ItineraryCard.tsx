import React from 'react';
import { Download, Sun, MapPin, DollarSign } from 'lucide-react';

interface ItineraryCardProps {
  plan: any;
}

export default function ItineraryCard({ plan }: ItineraryCardProps) {
  if (!plan) return null;

  const dest = plan.knowledge?.destination || 'Tokyo';
  const days = plan.itinerary?.days || [];
  const weather = plan.weather;
  const budget = plan.budget;

  const totalBudget = budget?.totals?.grand_total || 2000;
  const spent = budget?.totals?.hotel_total ? (budget.totals.hotel_total + budget.totals.food_total) : 840;
  const pct = Math.min(100, Math.round((spent / totalBudget) * 100));

  const handleExport = () => {
    const text = `TravelMate Expedition Log: ${dest.toUpperCase()}\nSpent: $${spent} / $${totalBudget} (${pct}%)\nDays: ${days.length}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dest.toLowerCase()}_expedition.txt`;
    a.click();
  };

  return (
    <div 
      className="cockpit-surface animate-fade-in"
      style={{
        borderRadius: '12px',
        padding: '16px',
        border: '1px solid #27272a',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        marginTop: '10px'
      }}
    >
      {/* Title & Telemetry Metadata */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#f4f4f5', letterSpacing: '-0.01em' }}>
            {dest.toUpperCase()} EXPEDITION
          </h4>
          <span className="font-mono" style={{ fontSize: '11px', color: '#34d399' }}>
            4.5K KM • {days.length > 0 ? days.length : 5} DAYS
          </span>
        </div>

        <button
          onClick={handleExport}
          style={{
            background: 'rgba(52, 211, 153, 0.1)',
            border: '1px solid rgba(52, 211, 153, 0.3)',
            borderRadius: '6px',
            padding: '5px 10px',
            color: '#34d399',
            fontSize: '11px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            cursor: 'pointer'
          }}
        >
          <Download size={12} /> Export
        </button>
      </div>

      {/* Weather Telemetry Pill */}
      {weather && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#a1a1aa', background: '#18181b', padding: '8px 12px', borderRadius: '6px', border: '1px solid #27272a' }}>
          <Sun size={14} color="#34d399" />
          <span>{weather.condition || 'Pleasant'} · Temp: {weather.temp_high || 24}°C / {weather.temp_low || 15}°C</span>
        </div>
      )}

      {/* Day Rows (D1 / D2) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {days.slice(0, 3).map((d: any) => (
          <div key={d.day} style={{ background: '#18181b', padding: '10px 12px', borderRadius: '6px', border: '1px solid #27272a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span className="font-mono" style={{ fontSize: '11px', color: '#34d399', fontWeight: 600 }}>
                DAY {d.day}
              </span>
              <span style={{ fontSize: '11px', color: '#71717a' }}>{d.theme}</span>
            </div>
            {d.activities?.slice(0, 2).map((act: any, i: number) => (
              <div key={i} style={{ fontSize: '12px', color: '#f4f4f5', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                <MapPin size={11} color="#34d399" />
                <span>{act.name} ({act.time})</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Budget Bar ($840 / $2,000, 42%) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
          <span style={{ color: '#71717a' }}>BUDGET ALLOCATION</span>
          <span className="font-mono" style={{ color: '#34d399', fontWeight: 600 }}>
            ${spent.toLocaleString()} / ${totalBudget.toLocaleString()} ({pct}%)
          </span>
        </div>
        <div style={{ height: '6px', width: '100%', background: '#27272a', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, background: '#34d399', borderRadius: '3px', transition: 'width 0.6s ease' }} />
        </div>
      </div>
    </div>
  );
}
