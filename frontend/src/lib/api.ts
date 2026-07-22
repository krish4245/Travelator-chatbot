const API_BASE = 'http://localhost:8000/api';

export const fetchDestinations = async () => {
  try {
    const res = await fetch(`${API_BASE}/destinations`);
    if (!res.ok) throw new Error('Failed to fetch destinations');
    return await res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const extractDestination = (query: string): string => {
  let clean = query
    .replace(/plan\s*(a)?\s*(\d+\s*day)?\s*trip\s*to/gi, '')
    .replace(/under\s*\$?\d+k?/gi, '')
    .replace(/budget\s*is\s*.*$/gi, '')
    .replace(/\d+\s*days?/gi, '')
    .replace(/[,\.\?]/g, '')
    .trim();
  return clean.length > 0 ? clean : query.trim();
};

export const geocode = async (query: string) => {
  const dest = extractDestination(query);
  try {
    const res = await fetch(`${API_BASE}/geocode`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: dest }),
    });
    if (!res.ok) throw new Error('Failed to geocode');
    return await res.json();
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const planTrip = async (query: string) => {
  const dest = extractDestination(query);
  try {
    const res = await fetch(`${API_BASE}/plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        query, 
        destination: dest,
        days: 5,
        budget_level: 'mid',
        travelers: 1,
        interests: ['culture']
      }),
    });
    if (!res.ok) throw new Error('Failed to plan trip');
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const planTripStream = async (query: string, onEvent: (event: any) => void) => {
  const dest = extractDestination(query);
  try {
    const res = await fetch(`${API_BASE}/plan-stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        query,
        destination: dest,
        days: 5,
        budget_level: 'mid',
        travelers: 1,
        interests: ['culture']
      }),
    });
    
    if (!res.ok) throw new Error('Stream failed');
    if (!res.body) throw new Error('No body in response');
    
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.substring(6));
            onEvent(data);
          } catch (e) {
            console.error('Failed to parse SSE data', e);
          }
        }
      }
    }
  } catch (error) {
    console.error(error);
    throw error;
  }
};
