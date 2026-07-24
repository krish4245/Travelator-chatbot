import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, MessageSquare, Trash2, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const { chatThreads, deleteThread, loadThread, startNewChat, activeThreadId, fetchChats } = useStore();

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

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
            chatThreads.map((thread) => (
              <div
                key={thread.id}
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
                  cursor: 'pointer'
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
                    deleteThread(thread.id);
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
              </div>
            ))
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
    </div>
  );
}
