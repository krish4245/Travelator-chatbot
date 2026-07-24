import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal, Loader2, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { planTripStream } from '../../lib/api';
import { playKeyClickSound } from '../../lib/sound';
import ItineraryCard from './ItineraryCard';

export default function ChatHUD() {
  const { 
    searchQuery, 
    setSearchQuery, 
    setLoading, 
    addStep, 
    clearSteps, 
    setResults,
    isLoading,
    setSelectedDestination,
    chatMessages,
    addChatMessage,
    agentSteps
  } = useStore();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchQuery) {
      setInput(searchQuery);
    }
  }, [searchQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isLoading, agentSteps]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    playKeyClickSound(); // Play satisfying mechanical key switch sound on every letter!
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    setSearchQuery(userText);
    setLoading(true);
    clearSteps();

    addChatMessage({
      id: `user-${Date.now()}`,
      role: 'user',
      text: userText
    });

    try {
      addStep({ type: 'think', content: 'Telemetry lock initiated...' });
      const { geocode } = await import('../../lib/api');
      const geoResult = await geocode(userText);
      if (geoResult) {
        setSelectedDestination(geoResult);
      }

      await planTripStream(userText, (event) => {
        if (event.type === 'done') {
          try {
            const results = JSON.parse(event.content);
            setResults(results);

            const dest = results.knowledge?.destination || userText;
            const days = results.itinerary?.days || [];
            const weather = results.weather;
            const budget = results.budget;
            const places = results.places?.attractions || [];
            const restaurants = results.restaurants?.restaurants || [];

            let detailMsg = `✨ **EXPEDITION CONFIRMED FOR ${dest.toUpperCase()}**\n\n`;

            if (weather) {
              detailMsg += `🌤️ **Climate Feed:** ${weather.condition || 'Pleasant'}, ${weather.temp_high || 24}°C / ${weather.temp_low || 15}°C\n`;
            }

            if (days.length > 0) {
              detailMsg += `\n📅 **Tactical Schedule (${days.length} Days):**\n`;
              days.forEach((d: any) => {
                detailMsg += `• **Day ${d.day}: ${d.theme}**\n`;
                d.activities?.forEach((act: any) => {
                  detailMsg += `  - 📍 ${act.name} (${act.time}) [${act.cost}]\n`;
                });
              });
            }

            if (places.length > 0) {
              detailMsg += `\n📍 **ML-Ranked Landmarks:**\n`;
              places.slice(0, 3).forEach((p: any) => {
                detailMsg += `• **${p.name}** (${p.type}) — ${p.description}\n`;
              });
            }

            if (restaurants.length > 0) {
              detailMsg += `\n🍽️ **Dining Spots:**\n`;
              restaurants.slice(0, 2).forEach((r: any) => {
                detailMsg += `• **${r.name}** (${r.cuisine}) - ⭐ ${r.estimated_rating || r.rating + '/5'}\n`;
              });
            }

            if (budget?.totals) {
              detailMsg += `\n💰 **Budget Matrix:** Est. Total ${budget.currency} ${budget.totals.grand_total.toLocaleString()}`;
            }

            addChatMessage({
              id: `ai-${Date.now()}`,
              role: 'assistant',
              text: detailMsg,
              payload: results
            });
          } catch (err) {
            console.error(err);
          }
        } else {
          addStep({ type: event.type, content: event.content });
        }
      });
    } catch (err) {
      addChatMessage({
        id: `ai-err-${Date.now()}`,
        role: 'assistant',
        text: 'Waypoint calculation offline. Retrying vector connection...'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChipClick = (prompt: string) => {
    setInput(prompt);
    playKeyClickSound();
  };

  return (
    <div style={{
      position: 'absolute',
      bottom: '24px',
      left: '280px', // Aligned next to SidebarRail
      zIndex: 90,
      width: '460px',
      maxWidth: 'calc(100vw - 320px)',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px'
    }}>
      {/* Flight Computer Chat Shell */}
      <div 
        className="cockpit-surface"
        style={{
          borderRadius: '14px',
          border: '1px solid #27272a',
          boxShadow: '0 20px 50px rgba(0,0,0,0.85)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Eyebrow Header */}
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid #27272a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#18181b'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Terminal size={14} color="#34d399" />
            <span className="font-mono" style={{ fontSize: '11px', fontWeight: 600, color: '#f4f4f5', letterSpacing: '0.05em' }}>
              COMMAND UNIT
            </span>
          </div>
          <span className="font-mono" style={{ fontSize: '10px', color: '#71717a' }}>
            STATUS: READY
          </span>
        </div>

        {/* Messages Body */}
        <div style={{
          padding: '16px',
          maxHeight: '340px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {/* Welcome Eyebrow Block & Example Chips */}
          {chatMessages.length <= 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '13px', color: '#a1a1aa', lineHeight: 1.5 }}>
                Enter destination waypoints or budget constraints to generate tactical flight itineraries.
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                <button
                  onClick={() => handleChipClick('Plan a 5-day trip to Tokyo under $2k')}
                  style={{
                    background: '#18181b',
                    border: '1px solid #27272a',
                    borderRadius: '6px',
                    padding: '6px 10px',
                    color: '#f4f4f5',
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer'
                  }}
                  className="cockpit-surface-hover"
                >
                  5 days Tokyo ($2k) <ArrowUpRight size={12} color="#34d399" />
                </button>

                <button
                  onClick={() => handleChipClick('Weekend getaway in Manali')}
                  style={{
                    background: '#18181b',
                    border: '1px solid #27272a',
                    borderRadius: '6px',
                    padding: '6px 10px',
                    color: '#f4f4f5',
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer'
                  }}
                  className="cockpit-surface-hover"
                >
                  Weekend Manali <ArrowUpRight size={12} color="#34d399" />
                </button>
              </div>
            </div>
          )}

          {/* Chat Messages */}
          {chatMessages.map((msg) => (
            <div key={msg.id} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                padding: '12px 16px',
                borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                background: msg.role === 'user' ? 'rgba(52, 211, 153, 0.15)' : '#18181b',
                border: msg.role === 'user' ? '1px solid rgba(52, 211, 153, 0.4)' : '1px solid #27272a',
                color: '#f4f4f5',
                fontSize: '13px',
                lineHeight: 1.6,
                maxWidth: '94%',
                whiteSpace: 'pre-line'
              }}>
                {msg.text}
              </div>

              {/* Render Itinerary Summary Card */}
              {msg.payload && <ItineraryCard plan={msg.payload} />}
            </div>
          ))}

          {isLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: '#34d399', padding: '10px 14px', background: 'rgba(52, 211, 153, 0.1)', borderRadius: '8px', border: '1px solid rgba(52, 211, 153, 0.3)' }}>
              <Loader2 size={16} className="animate-spin" style={{ flexShrink: 0 }} />
              <span>
                {agentSteps.length > 0 
                  ? agentSteps[agentSteps.length - 1].content 
                  : 'Calculating vector trajectory & Open-Meteo feeds...'}
              </span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Terminal Input Composer with Keyboard Sound */}
        <form onSubmit={handleSubmit} style={{ padding: '12px', borderTop: '1px solid #27272a', background: '#18181b', display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span className="font-mono" style={{ color: '#34d399', fontSize: '13px', fontWeight: 700, paddingLeft: '4px' }}>
            &gt;_
          </span>
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder="Set next waypoint…"
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '6px',
              border: '1px solid #27272a',
              background: '#09090b',
              color: '#f4f4f5',
              fontSize: '13px',
              fontFamily: 'Geist Mono, monospace',
              outline: 'none'
            }}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            style={{
              background: isLoading ? '#27272a' : '#34d399',
              border: 'none',
              borderRadius: '6px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: isLoading || !input.trim() ? 'default' : 'pointer',
              color: '#09090b',
              boxShadow: '0 0 12px rgba(52, 211, 153, 0.4)'
            }}
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" color="#34d399" /> : <Send size={15} />}
          </button>
        </form>
      </div>
    </div>
  );
}
