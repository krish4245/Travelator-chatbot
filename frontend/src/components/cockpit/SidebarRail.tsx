import React from 'react';
import { Plus, Navigation, Compass, UserCheck, Trash2 } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function SidebarRail() {
  const { chatThreads, deleteThread, startNewChat } = useStore();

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
          chatThreads.map((thread) => (
            <div
              key={thread.id}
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
                cursor: 'pointer'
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
                  deleteThread(thread.id);
                }}
                style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer' }}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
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
    </div>
  );
}
