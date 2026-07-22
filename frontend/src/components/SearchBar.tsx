import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';
import { useStore } from '../store/useStore';
import { planTripStream } from '../lib/api';

export default function SearchBar() {
  const { 
    searchQuery,
    setSearchQuery, 
    setLoading, 
    addStep, 
    clearSteps, 
    clearResults, 
    setResults,
    isLoading,
    setSelectedDestination
  } = useStore();
  
  const [input, setInput] = useState(searchQuery);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Sync local input with global search query (useful if updated via Globe click)
  useEffect(() => {
    setInput(searchQuery);
  }, [searchQuery]);

  // Debounced live geocoding (Type-to-zoom)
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
      }, 800); // 800ms debounce
    }
    
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [input, isLoading, setSelectedDestination]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    setSearchQuery(input);
    setLoading(true);
    clearSteps();
    clearResults();

    try {
      addStep({ type: 'think', content: 'Finding location coordinates...' });
      const { geocode } = await import('../lib/api');
      const geoResult = await geocode(input);
      if (geoResult) {
         setSelectedDestination(geoResult);
         addStep({ type: 'observe', content: `Locked on to ${geoResult.display_name}. Zooming in.` });
      }
      
      await planTripStream(input, (event) => {
        if (event.type === 'done') {
          try {
            const results = JSON.parse(event.content);
            setResults(results);
          } catch(e) {
             console.error("Failed parsing results", e);
          }
        } else {
          addStep({ type: event.type, content: event.content });
        }
      });
    } catch (error) {
      addStep({ type: 'error', content: 'Failed to plan trip. Backend might be unreachable.' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      style={{
        position: 'fixed',
        bottom: '30px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '90%',
        maxWidth: '600px',
        zIndex: 100
      }}
    >
      <form onSubmit={handleSubmit} style={{ position: 'relative' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Where do you want to go? Try 'Plan a 5-day trip to Mysore'"
          className="glass"
          style={{
            width: '100%',
            padding: '16px 24px',
            paddingRight: '60px',
            borderRadius: '30px',
            border: '1px solid rgba(0, 212, 255, 0.3)',
            color: '#fff',
            fontSize: '16px',
            outline: 'none',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease',
          }}
          onFocus={(e) => e.target.style.boxShadow = '0 0 20px rgba(0, 212, 255, 0.6)'}
          onBlur={(e) => e.target.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.1)'}
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading}
          style={{
            position: 'absolute',
            right: '8px',
            top: '8px',
            background: isLoading ? 'transparent' : 'var(--accent-blue)',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: isLoading ? 'default' : 'pointer',
            color: '#fff',
          }}
        >
          {isLoading ? (
            <div className="animate-pulse">...</div>
          ) : (
            <Plane size={20} />
          )}
        </button>
      </form>
    </motion.div>
  );
}
