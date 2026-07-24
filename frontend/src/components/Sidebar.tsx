import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MessageSquare, Trash2, ChevronLeft, ChevronRight, Sparkles, AlertTriangle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { gsap } from 'gsap';

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [threadToDelete, setThreadToDelete] = useState<string | null>(null);
  const { chatThreads, deleteThread, loadThread, startNewChat, activeThreadId, fetchChats } = useStore();
  const modalRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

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
    <div style={{ position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 120, display: 'flex' }}>
      {/* SIDEBAR PANEL */}
      <motion.div
        animate={{ width: isOpen ? 280 : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="glass"
        style={{
          height: '100%',
          background: 'rgba(6, 6, 18, 0.94)',
          backdropFilter: 'blur(25px)',
          borderRight: '1px solid rgba(0, 212, 255, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '10px 0 40px rgba(0,0,0,0.6)'
        }}
      >
        {/* Sidebar Header */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <Sparkles color="#00d4ff" size={20} />
            <span style={{ fontWeight: 800, fontSize: '18px', background: 'linear-gradient(to right, #00d4ff, #ff00d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              TravelMate AI
            </span>
          </div>

          {/* New Chat Button */}
          <button
            onClick={startNewChat}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '12px',
              border: '1px solid rgba(0, 212, 255, 0.4)',
              background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.15) 0%, rgba(255, 0, 212, 0.15) 100%)',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 15px rgba(0, 212, 255, 0.2)'
            }}
          >
            <Plus size={16} color="#00d4ff" /> New Chat
          </button>
        </div>

        {/* Saved Chat History (ChatGPT / Gemini Style) */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '1px', marginBottom: '6px', paddingLeft: '8px' }}>
            RECENT CHATS ({(chatThreads || []).length})
          </div>

          {(!chatThreads || chatThreads.length === 0) ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 10px' }}>
              Start asking questions to create your trip history!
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
                  onClick={() => loadThread(thread.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: activeThreadId === thread.id ? 'rgba(0, 212, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                    border: `1px solid ${activeThreadId === thread.id ? 'rgba(0, 212, 255, 0.3)' : 'rgba(255, 255, 255, 0.08)'}`,
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                    marginBottom: '4px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, overflow: 'hidden' }}>
                    <MessageSquare size={16} color={activeThreadId === thread.id ? "#00d4ff" : "#a1a1aa"} style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '13px', color: activeThreadId === thread.id ? '#fff' : '#e4e4e7', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {thread.title}
                    </span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setThreadToDelete(thread.id);
                    }}
                    style={{
                      background: 'rgba(239, 68, 68, 0.15)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: '6px',
                      padding: '5px',
                      color: '#ef4444',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginLeft: '8px'
                    }}
                    title="Delete chat"
                  >
                    <Trash2 size={13} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Sidebar Footer */}
        <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
          Agentic AI Assistant v2.5
        </div>
      </motion.div>

      {/* Collapse Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          alignSelf: 'center',
          background: 'rgba(10, 10, 26, 0.85)',
          border: '1px solid rgba(0, 212, 255, 0.4)',
          borderRadius: '0 12px 12px 0',
          padding: '10px 6px',
          color: '#00d4ff',
          cursor: 'pointer',
          backdropFilter: 'blur(10px)',
          boxShadow: '4px 0 15px rgba(0, 212, 255, 0.2)'
        }}
      >
        {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </button>

      {/* GSAP Confirmation Modal for Deletion */}
      {threadToDelete && (
        <div
          ref={overlayRef}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(5px)',
            zIndex: 1000,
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
              background: 'linear-gradient(145deg, rgba(20, 20, 35, 0.95) 0%, rgba(10, 10, 20, 0.95) 100%)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: '16px',
              padding: '24px',
              width: '320px',
              boxShadow: '0 15px 50px rgba(0,0,0,0.5), 0 0 20px rgba(239, 68, 68, 0.2)',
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
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <AlertTriangle size={24} color="#ef4444" />
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 600, margin: '0 0 8px 0' }}>Delete Expedition?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0, lineHeight: 1.5 }}>
                Are you sure you want to delete this trip history? This action cannot be undone.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '8px' }}>
              <button
                onClick={handleCancelDelete}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  border: 'none',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)',
                  transition: 'opacity 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.opacity = '0.9'}
                onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
