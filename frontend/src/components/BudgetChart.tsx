import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';

export default function BudgetChart() {
  const { budget } = useStore();

  if (!budget || !budget.breakdown) return null;

  const total = budget.total || 0;
  
  const colors: Record<string, string> = {
    Flights: '#3b82f6',
    Hotel: '#ff00d4',
    Food: '#eab308',
    Activities: '#22c55e',
    Transport: '#00d4ff'
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass"
      style={{
        padding: '20px',
        borderRadius: '16px',
      }}
    >
      <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#fff' }}>Estimated Budget</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {Object.entries(budget.breakdown).map(([category, amount]: [string, any], idx) => {
          const percentage = total > 0 ? (amount / total) * 100 : 0;
          const color = colors[category] || '#fff';
          
          return (
            <div key={idx}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                <span style={{ color: 'var(--text-muted)' }}>{category}</span>
                <span style={{ fontWeight: 'bold' }}>${amount}</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, delay: 0.5 + (idx * 0.1) }}
                  style={{ height: '100%', background: color, borderRadius: '4px' }}
                />
              </div>
            </div>
          );
        })}
      </div>
      
      <div style={{ 
        marginTop: '20px', 
        paddingTop: '20px', 
        borderTop: '1px solid rgba(255,255,255,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span style={{ color: 'var(--text-muted)' }}>Total Estimated</span>
        <span style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--accent-cyan)' }}>
          ${total}
        </span>
      </div>
    </motion.div>
  );
}
