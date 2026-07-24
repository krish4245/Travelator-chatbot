import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Navigation, Compass, UserCheck, Trash2, AlertTriangle } from 'lucide-react';
import { gsap } from 'gsap';
import { useStore } from '../../store/useStore';

export default function SidebarRail() {
  const [threadToDelete, setThreadToDelete] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const { chatThreads, deleteThread, loadThread, startNewChat } = useStore();

  // GSAP animation for modal popup
  useEffect(() => {
    if (threadToDelete && modalRef.current && overlayRef.current) {
      // Enter animation
      gsap.fromTo(overlayRef.current, 
        { opacity: 0 }, 
        { opacity: 1, duration: 0.3, ease: 'power2.out' }
      );
      gsap.fromTo(modalRef.current,
        { scale: 0.8, opacity: 0, y: 20 },
        { scale: 1, opacity: 1, y: 0, duration: 0.4, ease: 'back.out(1.7)' }
      );
    }
  }, [threadToDelete]);

  const handleConfirmDelete = () => {
    if (threadToDelete) {
      // Exit animation before deleting
      gsap.to(modalRef.current, { scale: 0.8, opacity: 0, y: 20, duration: 0.2, ease: 'power2.in' });
      gsap.to(overlayRef.current, { opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: () => {
        deleteThread(threadToDelete);
        setThreadToDelete(null);
      }});
    }
  };

  const handleCancelDelete = () => {
    // Exit animation
    gsap.to(modalRef.current, { scale: 0.8, opacity: 0, y: 20, duration: 0.2, ease: 'power2.in' });
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: () => {
      setThreadToDelete(null);
    }});
  };

  return (
    <div style={{
      width: '260px',
      height: '100vh',
      background: '#09090b',
      borderRight: '1px solid #27272a',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100,
      flexShrink: 0
    }}>
      {/* Brand Header */}
      <div style={{ padding: '20px 18px', borderBottom: '1px solid #27272a' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div className="emerald-status-dot" />
          <span style={{ fontWeight: 700, fontSize: '16px', letterSpacing: '-0.02em', color: '#f4f4f5' }}>
            TravelMate
          </span>
          <span className="font-mono" style={{ fontSize: '10px', color: '#34d399', background: 'rgba(52, 211, 153, 0.12)', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(52, 211, 153, 0.3)' }}>
            v2.5
          </span>
        </div>

        {/* New Expedition Button */}
        <button
          onClick={startNewChat}
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: '8px',
            border: '1px solid rgba(52, 211, 153, 0.4)',
            background: 'rgba(52, 211, 153, 0.08)',
            color: '#34d399',
            fontSize: '13px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          className="cockpit-surface-hover"
        >
          <Plus size={15} /> New Expedition
        </button>
      </div>

      {/* Recent Flights / Expeditions */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div className="font-mono" style={{ fontSize: '10px', fontWeight: 600, color: '#71717a', letterSpacing: '0.05em', marginBottom: '8px', paddingLeft: '6px' }}>
          RECENT EXPEDITIONS
        </div>

        {(!chatThreads || chatThreads.length === 0) ? (
          <div style={{ fontSize: '12px', color: '#71717a', textAlign: 'center', padding: '20px 10px' }}>
            No saved telemetry log yet.
          </div>
        ) : (
          <AnimatePresence>
            {chatThreads.map((thread) => (
              <motion.div
                key={thread.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0, padding: 0, overflow: 'hidden' }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                onClick={() => loadThread && loadThread(thread.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  background: '#18181b',
                  border: '1px solid #27272a',
                  fontSize: '12px',
                  color: '#e4e4e7',
                  cursor: 'pointer',
                  marginBottom: '4px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                  <Navigation size={13} color="#34d399" style={{ flexShrink: 0 }} />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {thread.title}
                  </span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setThreadToDelete(thread.id);
                  }}
                  style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer' }}
                >
                  <Trash2 size={12} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* User Footer */}
      <div style={{ padding: '14px 18px', borderTop: '1px solid #27272a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <UserCheck size={14} color="#71717a" />
          <span style={{ fontSize: '12px', color: '#a1a1aa' }}>Commander</span>
        </div>
        <span className="font-mono" style={{ fontSize: '10px', color: '#34d399' }}>● NAV-ONLINE</span>
      </div>

      {/* GSAP Confirmation Modal for Deletion */}
      {threadToDelete && createPortal(
        <div
          ref={overlayRef}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(5px)',
            zIndex: 9999, // Super high z-index
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0,
          }}
          onClick={handleCancelDelete}
        >
          <div
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#111113',
              border: '1px solid #27272a',
              borderRadius: '12px',
              padding: '24px',
              width: '320px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8), 0 0 20px rgba(52, 211, 153, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
              opacity: 0,
            }}
          >
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <AlertTriangle size={24} color="#ef4444" />
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ color: '#f4f4f5', fontSize: '16px', fontWeight: 600, margin: '0 0 8px 0', fontFamily: 'Geist Mono, monospace' }}>DELETE RECORD?</h3>
              <p style={{ color: '#a1a1aa', fontSize: '13px', margin: 0, lineHeight: 1.5 }}>
                Purging this telemetry log is permanent. Continue?
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '12px' }}>
              <button
                onClick={handleCancelDelete}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  background: '#18181b',
                  border: '1px solid #27272a',
                  color: '#e4e4e7',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = '#27272a'}
                onMouseOut={(e) => e.currentTarget.style.background = '#18181b'}
              >
                CANCEL
              </button>
              <button
                onClick={handleConfirmDelete}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  background: '#ef4444',
                  border: 'none',
                  color: '#fff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)',
                  transition: 'opacity 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.opacity = '0.9'}
                onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
              >
                CONFIRM
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
