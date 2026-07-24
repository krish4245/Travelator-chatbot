// CommandConsole.tsx — GSAP-draggable floating chat console
import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal, Minus, Maximize2 } from 'lucide-react';
import { gsap, EASE } from '../../animations/gsapConfig';
import { useGSAP } from '@gsap/react';
import { useDraggableConsole } from '../../animations/useDraggableConsole';
import { useStore } from '../../store/useStore';
import { getTripData } from '../../services/tripService';
import { playKeyClickSound } from '../../lib/sound';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import TripRevealPanel from '../TripRevealPanel/TripRevealPanel';
import { findDestinationKey, buildDynamicTrip } from '../../data/destinationsDB';

const CHIPS = [
  { label: '5 days Tokyo ($2k)', query: 'Plan a 5-day trip to Tokyo for $2000' },
  { label: 'Weekend Manali', query: 'Weekend getaway in Manali' },
  { label: 'Goa 3 days', query: 'Plan a 3-day trip to Goa' },
];

export default function CommandConsole() {
  const { panelRef, handleRef } = useDraggableConsole();
  const sendBtnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    chatMessages,
    addChatMessage,
    isLoading,
    setLoading,
    setTripData,
    tripData,
    setSelectedDestination,
    consoleCollapsed,
    toggleConsole,
  } = useStore();

  const [input, setInput] = useState('');
  const [messageIds, setMessageIds] = useState<Set<string>>(new Set(['welcome']));

  // Idle glow pulse on send button
  useGSAP(() => {
    if (!sendBtnRef.current) return;
    gsap.to(sendBtnRef.current, {
      boxShadow: '0 0 18px rgba(52,211,153,0.7)',
      repeat: -1,
      yoyo: true,
      duration: 1.8,
      ease: 'sine.inOut',
    });
  }, { scope: sendBtnRef });

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isLoading]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    playKeyClickSound();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    const userId = `user-${Date.now()}`;
    setInput('');
    setLoading(true);

    addChatMessage({ id: userId, role: 'user', text: userText });
    setMessageIds(s => new Set(s).add(userId));

    // Scale-down pulse on input (sent feedback)
    if (inputRef.current) {
      gsap.fromTo(inputRef.current, { scale: 0.98 }, { scale: 1, duration: 0.3, ease: EASE.bounce });
    }

    // Instantly try to guess the destination and move the globe BEFORE the API returns
    const earlyKey = findDestinationKey(userText);
    if (earlyKey) {
      const earlyTrip = buildDynamicTrip(earlyKey, 5);
      if (earlyTrip) {
        setSelectedDestination({
          lat: earlyTrip.coords.lat,
          lng: earlyTrip.coords.lng,
          name: earlyKey.charAt(0).toUpperCase() + earlyKey.slice(1),
          country: earlyTrip.country_code
        });
      }
    }

    try {
      const trip = await getTripData(userText);
      setTripData(trip);
      // Update destination accurately once backend returns
      setSelectedDestination({ lat: trip.coords.lat, lng: trip.coords.lng, name: trip.destination.split(',')[0], country: trip.destination });

      const summary = buildTripSummary(trip);
      const aiId = `ai-${Date.now()}`;
      addChatMessage({ id: aiId, role: 'assistant', text: summary });
      setMessageIds(s => new Set(s).add(aiId));
    } catch (err) {
      const errId = `ai-err-${Date.now()}`;
      addChatMessage({ id: errId, role: 'assistant', text: '⚠️ Vector connection offline. Please retry your coordinates.' });
      setMessageIds(s => new Set(s).add(errId));
    } finally {
      setLoading(false);
    }
  };

  const handleChip = (query: string) => {
    setInput(query);
    playKeyClickSound();
    inputRef.current?.focus();
  };

  // Collapse animation
  const handleCollapse = () => {
    if (!panelRef.current) return;
    gsap.to(panelRef.current, { scale: 0.05, opacity: 0, duration: 0.3, ease: EASE.smooth, onComplete: toggleConsole });
  };

  if (consoleCollapsed) return (
    <button
      onClick={toggleConsole}
      style={{
        position: 'fixed', bottom: 24, right: 24, zIndex: 200,
        width: 52, height: 52, borderRadius: '50%',
        background: '#18181b', border: '1px solid rgba(52,211,153,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', boxShadow: '0 0 20px rgba(52,211,153,0.3)',
      }}
    >
      <Terminal size={20} color="#34d399" />
    </button>
  );

  return (
    <div
      ref={panelRef}
      style={{
        position: 'fixed',
        bottom: 24,
        left: 280,
        zIndex: 100,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: '20px',
        userSelect: 'none',
      }}
    >
      {/* Main Console Shell */}
      <div
        className="cockpit-surface"
        style={{
          borderRadius: 14,
          border: '1px solid #27272a',
          boxShadow: '0 24px 60px rgba(0,0,0,0.9)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          width: 460,
          height: 480,
          minWidth: 320,
          minHeight: 300,
          maxWidth: '80vw',
          maxHeight: '85vh',
          resize: 'both',
        }}
      >
        {/* Drag Handle Header */}
        <div
          ref={handleRef}
          style={{
            padding: '11px 14px',
            borderBottom: '1px solid #27272a',
            background: '#111113',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'grab',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="emerald-status-dot" />
            <Terminal size={13} color="#34d399" />
            <span className="font-mono" style={{ fontSize: '11px', fontWeight: 700, color: '#f4f4f5', letterSpacing: '0.06em' }}>
              COMMAND UNIT
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="font-mono" style={{ fontSize: '10px', color: '#71717a' }}>
              {isLoading ? 'SCANNING…' : 'READY'}
            </span>
            <button
              onClick={handleCollapse}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#71717a', display: 'flex' }}
            >
              <Minus size={13} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div
          style={{
            padding: '14px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            flex: 1,
            maxHeight: '100%',
          }}
        >
          {/* Welcome chips */}
          {chatMessages.length <= 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '12px', color: '#71717a', lineHeight: 1.6 }}>
                Enter a destination or budget to generate a tactical travel itinerary.
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {CHIPS.map(({ label, query }) => (
                  <button
                    key={label}
                    onClick={() => handleChip(query)}
                    className="cockpit-surface-hover"
                    style={{
                      background: '#111113', border: '1px solid #27272a', borderRadius: '6px',
                      padding: '5px 10px', color: '#e4e4e7', fontSize: '11px',
                      cursor: 'pointer', fontFamily: 'Geist Mono, monospace',
                      display: 'flex', alignItems: 'center', gap: '4px',
                    }}
                  >
                    {label}
                    <span style={{ color: '#34d399', fontSize: '10px' }}>↗</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat messages */}
          {chatMessages.map(msg => (
            <MessageBubble
              key={msg.id}
              id={msg.id}
              role={msg.role}
              text={msg.text}
              isNew={messageIds.has(msg.id)}
            />
          ))}

          {/* Loading indicator */}
          {isLoading && <TypingIndicator />}

          <div ref={messagesEndRef} />
        </div>

        {/* Input form */}
        <form
          onSubmit={handleSubmit}
          style={{
            padding: '10px 12px',
            borderTop: '1px solid #27272a',
            background: '#111113',
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
          }}
        >
          <span className="font-mono" style={{ color: '#34d399', fontSize: '14px', fontWeight: 700, flexShrink: 0 }}>
            &gt;_
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder="Set waypoint or ask anything…"
            disabled={isLoading}
            style={{
              flex: 1,
              padding: '9px 12px',
              borderRadius: '6px',
              border: '1px solid #27272a',
              background: '#09090b',
              color: '#f4f4f5',
              fontSize: '13px',
              fontFamily: 'Geist Mono, monospace',
              outline: 'none',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = 'rgba(52,211,153,0.5)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = '#27272a'; }}
          />
          <button
            ref={sendBtnRef}
            type="submit"
            disabled={isLoading || !input.trim()}
            style={{
              background: isLoading || !input.trim() ? '#27272a' : '#34d399',
              border: 'none',
              borderRadius: '6px',
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: isLoading || !input.trim() ? 'default' : 'pointer',
              color: '#09090b',
              flexShrink: 0,
              transition: 'background 0.2s',
            }}
          >
            <Send size={14} />
          </button>
        </form>
      </div>
      
      {/* Trip Reveal Panel — shown when tripData is available, rendered outside the console so it sits next to it */}
      {tripData && <TripRevealPanel trip={tripData} />}
    </div>
  );
}

function buildTripSummary(trip: any): string {
  const days = trip.itinerary?.length || 0;
  const total = trip.budget_usd || 0;
  const dest = trip.destination;
  const hotel = trip.hotel?.name || '';
  const area = trip.hotel?.area || '';

  let msg = `✅ **Expedition locked: ${dest}**\n\n`;
  msg += `🏨 Staying at **${hotel}**, ${area} · ⭐ ${trip.hotel?.rating || 4.5}/5\n`;
  msg += `✈️ **${trip.flights?.outbound?.airline || 'ANA'} ${trip.flights?.outbound?.flight_no || ''}** · ${trip.flights?.outbound?.duration || ''}\n`;
  msg += `💰 Total budget: **$${total.toLocaleString()}** over ${days} days\n\n`;
  msg += `📅 **Your ${days}-Day Itinerary:**\n`;
  trip.itinerary?.slice(0, 3).forEach((d: any) => {
    msg += `\nDay ${d.day} — ${d.title} ${d.weather?.icon || ''}\n`;
    d.activities?.slice(0, 2).forEach((a: any) => {
      msg += `  ${a.time}  ${a.icon || '📍'} ${a.name} ${a.cost > 0 ? `($${a.cost})` : '(free)'}\n`;
    });
  });
  if (days > 3) msg += `  …and ${days - 3} more days in the full plan below ↓\n`;

  if (trip.restaurants?.restaurants?.length > 0) {
    msg += `\n🍽️ **Top Dining Spots:**\n`;
    trip.restaurants.restaurants.slice(0, 3).forEach((r: any) => {
      msg += `  • **${r.name}** (${r.cuisine}) - ⭐ ${r.estimated_rating || r.rating + '/5'} [For two: ${r.price_for_two || '$$'}]\n`;
    });
  }

  msg += `\n💡 Tip: ${trip.tips?.[0] || 'Check the itinerary panel for detailed day-by-day activities.'}`;
  return msg;
}
