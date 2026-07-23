// MessageBubble.tsx — GSAP-animated chat message bubble with char-by-char typing for AI responses
import React, { useRef, useEffect, useState } from 'react';
import { gsap, EASE } from '../../animations/gsapConfig';

interface MessageBubbleProps {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isNew?: boolean;
}

export default function MessageBubble({ id, role, text, isNew = false }: MessageBubbleProps) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [displayed, setDisplayed] = useState(role === 'user' ? text : '');

  // Slide-in entry animation on mount
  useEffect(() => {
    if (!bubbleRef.current || !isNew) return;
    const isUser = role === 'user';
    gsap.fromTo(
      bubbleRef.current,
      { x: isUser ? 40 : -40, opacity: 0, scale: 0.95 },
      { x: 0, opacity: 1, scale: 1, duration: 0.45, ease: EASE.smooth }
    );
  }, []);

  // Char-by-char reveal for assistant messages
  useEffect(() => {
    if (role !== 'assistant' || !isNew) {
      setDisplayed(text);
      return;
    }
    let i = 0;
    setDisplayed('');
    const interval = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, 12); // ~83 chars/sec — fast terminal feel
    return () => clearInterval(interval);
  }, [text, role, isNew]);

  const isUser = role === 'user';

  return (
    <div
      ref={bubbleRef}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        gap: '4px',
      }}
    >
      <div
        style={{
          padding: '11px 15px',
          borderRadius: isUser ? '14px 14px 3px 14px' : '14px 14px 14px 3px',
          background: isUser ? 'rgba(52, 211, 153, 0.14)' : '#18181b',
          border: isUser ? '1px solid rgba(52, 211, 153, 0.35)' : '1px solid #27272a',
          color: '#f4f4f5',
          fontSize: '13px',
          lineHeight: 1.65,
          maxWidth: '92%',
          whiteSpace: 'pre-line',
          fontFamily: isUser ? 'inherit' : 'Geist Mono, monospace',
          wordBreak: 'break-word',
        }}
      >
        {displayed}
        {role === 'assistant' && displayed.length < text.length && (
          <span style={{ display: 'inline-block', width: 2, height: '1em', background: '#34d399', marginLeft: 2, animation: 'blink 0.8s step-end infinite', verticalAlign: 'text-bottom' }} />
        )}
      </div>
    </div>
  );
}
