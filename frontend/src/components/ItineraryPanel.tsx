import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { MapPin, Clock, DollarSign } from 'lucide-react';

export default function ItineraryPanel() {
  const { itinerary } = useStore();

  if (!itinerary) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: '600', color: 'var(--accent-cyan)' }}>
        Your Itinerary
      </h2>
      
      {itinerary.days?.map((day: any, idx: number) => (
        <motion.div
          key={idx}
          className="glass"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: idx * 0.1 }}
          style={{
            padding: '20px',
            borderRadius: '16px',
            borderLeft: '4px solid var(--accent-magenta)'
          }}
        >
          <h3 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Day {day.day}:</span> {day.theme || 'Exploration'}
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {day.activities?.map((activity: any, actIdx: number) => (
              <div key={actIdx} style={{ display: 'flex', gap: '12px' }}>
                <div style={{ width: '2px', background: 'rgba(255,255,255,0.1)', margin: '0 10px' }} />
                <div style={{ flex: 1, background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <h4 style={{ margin: 0, fontSize: '16px', color: '#fff' }}>{activity.name}</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--accent-blue)' }}>
                      <Clock size={12} /> {activity.time}
                    </div>
                  </div>
                  <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: 'var(--text-muted)' }}>
                    {activity.description}
                  </p>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#a1a1aa' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={12} /> {activity.location}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-cyan)' }}>
                      <DollarSign size={12} /> {activity.cost || 'Free'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
