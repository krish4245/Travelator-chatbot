import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';

const stepColors = {
  think: '#3b82f6', // blue
  act: '#22c55e',   // green
  observe: '#eab308', // yellow
  result: '#00d4ff', // cyan
  error: '#ef4444',  // red
};

export default function AgentThinkingFeed() {
  const { agentSteps } = useStore();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agentSteps]);

  if (agentSteps.length === 0) return null;

  return (
    <div className="glass" style={{
      padding: '20px',
      borderRadius: '16px',
      maxHeight: '300px',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    }}>
      <h3 style={{ margin: 0, fontSize: '14px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
        Agent Reasoning
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <AnimatePresence>
          {agentSteps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                fontSize: '14px',
              }}
            >
              <span style={{
                background: `${stepColors[step.type]}20`,
                color: stepColors[step.type],
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '10px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                border: `1px solid ${stepColors[step.type]}40`,
                minWidth: '65px',
                textAlign: 'center'
              }}>
                {step.type}
              </span>
              <span style={{
                color: 'var(--text-main)',
                lineHeight: '1.5',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                animation: 'typewriter 1s steps(40, end)',
              }}>
                {step.content}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={endRef} />
      </div>
    </div>
  );
}
