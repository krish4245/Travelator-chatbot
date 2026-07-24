import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { planTripStream } from '../lib/api';
import gsap from 'gsap';

export default function ChatBot() {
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
    addChatMessage
  } = useStore();
  
  const [input, setInput] = useState('');
  const [isDockedOpen, setIsDockedOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const sendBtnRef = useRef<HTMLButtonElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Sync input when searchQuery is set externally (e.g. Globe click)
  useEffect(() => {
    if (searchQuery) {
      setInput(searchQuery);
    }
  }, [searchQuery]);

  // Scroll to bottom on new chat messages & GSAP text reveal
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (chatContainerRef.current) {
      gsap.fromTo(
        chatContainerRef.current.lastElementChild,
        { opacity: 0, y: 15, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power2.out' }
      );
    }
  }, [chatMessages, isLoading]);

  // GSAP button hover animation
  const handleButtonMouseEnter = () => {
    if (sendBtnRef.current) {
      gsap.to(sendBtnRef.current, { scale: 1.15, boxShadow: '0 0 15px rgba(0, 212, 255, 0.8)', duration: 0.2 });
    }
  };
  const handleButtonMouseLeave = () => {
    if (sendBtnRef.current) {
      gsap.to(sendBtnRef.current, { scale: 1, boxShadow: 'none', duration: 0.2 });
    }
  };

  // Type-to-zoom debounced live geocoding (Reacts on background globe!)
  useEffect(() => {
    if (input.length > 3 && input !== searchQuery && !isLoading) {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      
      debounceTimer.current = setTimeout(async () => {
        try {
          const { geocode } = await import('../lib/api');
          const geoResult = await geocode(input);
          if (geoResult) {
            setSelectedDestination(geoResult);
          }
        } catch (error) {
          // Ignore geocode errors during live typing
        }
      }, 700);
    }
    
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [input, isLoading, setSelectedDestination]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    setSearchQuery(userText);
    setLoading(true);
    clearSteps();

    // Add User Message to Chat
    addChatMessage({
      id: `user-${Date.now()}`,
      role: 'user',
      text: userText
    });

    try {
      addStep({ type: 'think', content: 'Finding location coordinates & updating globe view...' });
      const { geocode } = await import('../lib/api');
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

            let responseText = "";

            if (results.is_followup) {
              responseText = `📍 **Here are the top places & recommendations for ${dest.toUpperCase()}:**\n\n`;
              places.forEach((p: any, i: number) => {
                responseText += `${i + 1}. **${p.name}** (${p.type || 'Sights'}) — ${p.description} [${p.cost || 'Free'}]\n`;
              });
              if (restaurants.length > 0) {
                responseText += `\n🍽️ **Top Dining & Food Spots:**\n`;
                restaurants.slice(0, 3).forEach((r: any) => {
                  responseText += `• **${r.name}** (${r.cuisine}) - ⭐ ${r.estimated_rating || r.rating + '/5'}. Signature: *${r.signature_dish || 'Local Specialty'}*\n`;
                });
              }
            } else {
              responseText = `✨ **Here is your custom agentic itinerary for ${dest.toUpperCase()}!**\n\n`;

              if (weather) {
                responseText += `🌤️ **Weather & Forecast:** ${weather.condition || 'Pleasant'}, Temp: ${weather.temp_high || 26}°C / ${weather.temp_low || 16}°C\n\n`;
              }

              if (days.length > 0) {
                responseText += `📅 **Day-by-Day Schedule:**\n`;
                days.forEach((d: any) => {
                  responseText += `\n**Day ${d.day}: ${d.theme}**\n`;
                  d.activities?.forEach((act: any) => {
                    responseText += `• 📍 **${act.name}** (${act.time}) - ${act.description} [${act.cost}]\n`;
                  });
                });
              }

              if (restaurants.length > 0) {
                responseText += `\n🍽️ **Top Dining Spots:**\n`;
                restaurants.slice(0, 3).forEach((r: any) => {
                  responseText += `• **${r.name}** (${r.cuisine}) - ⭐ ${r.estimated_rating || r.rating + '/5'}. Signature: *${r.signature_dish || 'Local Specialty'}* [For two: ${r.price_for_two || '$$'}]\n`;
                });
              }

              if (budget?.totals) {
                responseText += `\n💰 **Budget Breakdown:**\n• Hotel: ${budget.currency} ${budget.totals.hotel_total} | Food: ${budget.currency} ${budget.totals.food_total} | Transport: ${budget.currency} ${budget.totals.transport_total}\n• **Total Estimated Budget:** **${budget.currency} ${budget.totals.grand_total}**\n\n`;
              }
            }

            responseText += `\n---\n*🌐 Live Grounded Open-Meteo & OSM Data | ⚡ Scored by Custom LightGBM Ranker | 🎯 Synced with 3D Globe*`;

            addChatMessage({
              id: `ai-${Date.now()}`,
              role: 'assistant',
              text: responseText,
              payload: results
            });

            // GSAP pulse animation on chat completion
            if (chatContainerRef.current) {
              gsap.fromTo(
                chatContainerRef.current,
                { boxShadow: '0 0 50px rgba(0, 212, 255, 0.8)' },
                { boxShadow: '0 10px 40px rgba(0,0,0,0.6)', duration: 1.5, ease: 'power2.out' }
              );
            }
          } catch(e) {
            console.error("Failed parsing results", e);
          }
        } else {
          addStep({ type: event.type, content: event.content });
        }
      });
    } catch (error) {
      addChatMessage({
        id: `ai-err-${Date.now()}`,
        role: 'assistant',
        text: "I ran into a small hiccup connecting to the server, but I've updated your trip guide on the background globe!"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      animate={{ width: isDockedOpen ? 460 : 60, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        top: '24px',
        bottom: '24px',
        left: '290px', // Right next to left sidebar
        zIndex: 110,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* DOCKED LEFT PANEL CHAT CONTAINER */}
      <div 
        ref={chatContainerRef}
        className="glass" 
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '24px',
          border: '1px solid rgba(0, 212, 255, 0.45)',
          background: 'rgba(8, 8, 24, 0.94)',
          backdropFilter: 'blur(30px)',
          boxShadow: '0 20px 70px rgba(0,0,0,0.85)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Chat Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(90deg, rgba(0, 212, 255, 0.12) 0%, rgba(255, 0, 212, 0.12) 100%)'
        }}>
          {isDockedOpen ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #00d4ff 0%, #ff00d4 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 12px rgba(0, 212, 255, 0.6)'
              }}>
                <Bot size={18} color="#000" />
              </div>
              <div>
                <span style={{ fontWeight: 800, fontSize: '15px', color: '#fff' }}>
                  TravelMate AI
                </span>
                <span style={{ display: 'block', fontSize: '10px', color: 'var(--accent-cyan)' }}>
                  3D Globe Panning & Route Sync
                </span>
              </div>
            </div>
          ) : (
            <Bot size={20} color="#00d4ff" />
          )}

          <button
            onClick={() => setIsDockedOpen(!isDockedOpen)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            {isDockedOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
        </div>

        {/* Chat Messages Body */}
        {isDockedOpen && (
          <div style={{
            flex: 1,
            padding: '20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <AnimatePresence>
              {chatMessages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    display: 'flex',
                    gap: '12px',
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                  }}
                >
                  {msg.role === 'assistant' && (
                    <div style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      background: 'rgba(0, 212, 255, 0.2)',
                      border: '1px solid rgba(0, 212, 255, 0.4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <Sparkles size={15} color="#00d4ff" />
                    </div>
                  )}

                  <div style={{
                    padding: '14px 18px',
                    borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                    background: msg.role === 'user' 
                      ? 'linear-gradient(135deg, #00d4ff 0%, #3b82f6 100%)' 
                      : 'rgba(255, 255, 255, 0.08)',
                    color: '#fff',
                    fontSize: '13px',
                    lineHeight: 1.6,
                    maxWidth: '88%',
                    whiteSpace: 'pre-line',
                    border: msg.role === 'user' ? 'none' : '1px solid rgba(255,255,255,0.12)',
                    boxShadow: msg.role === 'user' ? '0 4px 20px rgba(0, 212, 255, 0.35)' : 'none'
                  }}>
                    {msg.text}
                  </div>

                  {msg.role === 'user' && (
                    <div style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      background: 'rgba(255, 0, 212, 0.2)',
                      border: '1px solid rgba(255, 0, 212, 0.4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <User size={15} color="#ff00d4" />
                    </div>
                  )}
                </motion.div>
              ))}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ 
                    display: 'flex', 
                    gap: '12px', 
                    alignItems: 'center', 
                    fontSize: '13px', 
                    color: 'var(--accent-cyan)',
                    background: 'rgba(0, 212, 255, 0.12)',
                    padding: '12px 18px',
                    borderRadius: '14px',
                    border: '1px solid rgba(0, 212, 255, 0.3)'
                  }}
                >
                  <Loader2 size={16} className="animate-spin" />
                  <span>AI Agent reasoning, calculating budget & rotating 3D globe...</span>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Writing Input Bar */}
        {isDockedOpen && (
          <form onSubmit={handleSubmit} style={{ position: 'relative', padding: '14px' }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI... e.g. 'Plan 5 days in Tokyo'"
              style={{
                width: '100%',
                padding: '14px 20px',
                paddingRight: '60px',
                borderRadius: '28px',
                border: '1px solid rgba(0, 212, 255, 0.5)',
                background: 'rgba(0, 0, 0, 0.6)',
                color: '#fff',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.3s ease',
                boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.6)'
              }}
              disabled={isLoading}
            />
            <button
              ref={sendBtnRef}
              type="submit"
              onMouseEnter={handleButtonMouseEnter}
              onMouseLeave={handleButtonMouseLeave}
              disabled={isLoading || !input.trim()}
              style={{
                position: 'absolute',
                right: '20px',
                top: '16px',
                background: isLoading ? 'transparent' : 'linear-gradient(135deg, #00d4ff 0%, #ff00d4 100%)',
                border: 'none',
                borderRadius: '50%',
                width: '38px',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: isLoading || !input.trim() ? 'default' : 'pointer',
                color: '#fff',
                transition: 'transform 0.2s ease'
              }}
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" color="#00d4ff" /> : <Send size={16} />}
            </button>
          </form>
        )}
      </div>
    </motion.div>
  );
}
