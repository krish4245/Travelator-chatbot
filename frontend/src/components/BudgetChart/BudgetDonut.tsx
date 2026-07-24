// BudgetDonut.tsx — Animated SVG donut chart for budget breakdown
import React, { useRef, useEffect } from 'react';
import { gsap, EASE } from '../../animations/gsapConfig';

interface BudgetDonutProps {
  breakdown: {
    flights: number;
    hotel: number;
    food: number;
    activities: number;
    misc: number;
  };
  visible: boolean;
}

const SEGMENTS = [
  { key: 'flights', label: 'Flights', color: '#34d399' },
  { key: 'hotel', label: 'Hotel', color: '#6ee7b7' },
  { key: 'food', label: 'Food', color: '#059669' },
  { key: 'activities', label: 'Activities', color: '#a7f3d0' },
  { key: 'misc', label: 'Misc', color: '#27272a' },
] as const;

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function polarToCartesian(cx: number, cy: number, r: number, angle: number) {
  const a = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

export default function BudgetDonut({ breakdown, visible }: BudgetDonutProps) {
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);

  const total = Object.values(breakdown).reduce((s, v) => s + v, 0);
  let cumulative = 0;

  const segments = SEGMENTS.map(seg => {
    const pct = breakdown[seg.key] / total;
    const startAngle = cumulative * 360;
    const endAngle = (cumulative + pct) * 360;
    cumulative += pct;
    return { ...seg, pct, startAngle, endAngle, value: breakdown[seg.key] };
  });

  useEffect(() => {
    if (!visible) return;
    pathRefs.current.forEach((path, i) => {
      if (!path) return;
      const length = path.getTotalLength?.() || 200;
      gsap.fromTo(
        path,
        { strokeDasharray: length, strokeDashoffset: length, opacity: 0 },
        { strokeDashoffset: 0, opacity: 1, duration: 0.7, ease: EASE.smooth, delay: i * 0.12 }
      );
    });
  }, [visible]);

  const cx = 64, cy = 64, r = 48, inner = 28;

  return (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center', padding: '12px 0' }}>
      <svg width="128" height="128" viewBox="0 0 128 128" style={{ flexShrink: 0 }}>
        {/* Background ring */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#27272a" strokeWidth={inner - 6} />
        {/* Segments */}
        {segments.map((seg, i) => (
          seg.pct > 0.01 && (
            <path
              key={seg.key}
              ref={el => { pathRefs.current[i] = el; }}
              d={describeArc(cx, cy, r, seg.startAngle, seg.endAngle)}
              fill="none"
              stroke={seg.color}
              strokeWidth={inner - 6}
              strokeLinecap="round"
              opacity={0}
            />
          )
        ))}
        {/* Center label */}
        <text x={cx} y={cy - 8} textAnchor="middle" fill="#f4f4f5" fontSize="12" fontWeight="700" fontFamily="Geist Mono, monospace">
          ${total.toLocaleString()}
        </text>
        <text x={cx} y={cy + 6} textAnchor="middle" fill="#34d399" fontSize="9" fontWeight="600" fontFamily="Geist Mono, monospace">
          ₹{(total * 83).toLocaleString()}
        </text>
        <text x={cx} y={cy + 18} textAnchor="middle" fill="#71717a" fontSize="7" fontFamily="Geist Mono, monospace">
          TOTAL
        </text>
      </svg>

      {/* Legend */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
        {segments.map(seg => (
          <div key={seg.key} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: seg.color, flexShrink: 0 }} />
            <span style={{ fontSize: '11px', color: '#a1a1aa', flex: 1 }}>{seg.label}</span>
            <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#f4f4f5', fontWeight: 600 }}>
              ${seg.value.toLocaleString()} (₹{(seg.value * 83).toLocaleString()})
            </span>
            <span style={{ fontFamily: 'Geist Mono, monospace', fontSize: '10px', color: '#71717a' }}>
              {Math.round(seg.pct * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
