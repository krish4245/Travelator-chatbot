// tripService.ts — single data access point for trip data
// Switches between mock mode and live backend transparently

import { tokyo5d2k } from '../data/mockTrips/tokyo5d2k';
import { manaliWeekend } from '../data/mockTrips/manaliWeekend';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'; // default true

export interface Activity {
  time: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  lat?: number;
  lng?: number;
}

export interface ItineraryDay {
  day: number;
  title: string;
  theme: string;
  weather: { temp_c: number; condition: string; icon: string };
  activities: Activity[];
}

export interface FlightLeg {
  airline: string;
  flight_no: string;
  from: { code: string; city: string; time: string; terminal?: string; gate?: string };
  to: { code: string; city: string; time: string; terminal?: string; gate?: string };
  duration: string;
  layovers: any[];
  cabin: string;
  seat: string;
  status: string;
}

export interface TripData {
  destination: string;
  coords: { lat: number; lng: number };
  duration_days: number;
  budget_usd: number;
  country_code: string;
  hero_image: string;
  gallery: string[];
  flights: { outbound: FlightLeg; return: FlightLeg };
  hotel: { name: string; area: string; rating: number; price_per_night: number; image?: string };
  itinerary: ItineraryDay[];
  budget_breakdown: { flights: number; hotel: number; food: number; activities: number; misc: number };
  tips: string[];
}

const MOCK_TRIPS: Record<string, TripData> = {
  tokyo: tokyo5d2k as TripData,
  japan: tokyo5d2k as TripData,
  manali: manaliWeekend as TripData,
  himachal: manaliWeekend as TripData,
};

function matchMockTrip(query: string): TripData | null {
  const q = query.toLowerCase();
  for (const [key, trip] of Object.entries(MOCK_TRIPS)) {
    if (q.includes(key)) return trip;
  }
  // Default to Tokyo for any unmatched query in mock mode
  return tokyo5d2k as TripData;
}

export async function getTripData(query: string): Promise<TripData> {
  if (USE_MOCK) {
    // Simulate a brief "thinking" delay for realism
    await new Promise(res => setTimeout(res, 800));
    const trip = matchMockTrip(query);
    if (trip) return trip;
  }

  // Live mode — call backend (same shape expected)
  const { planTripStream } = await import('../lib/api');
  return new Promise((resolve, reject) => {
    let resolved = false;
    planTripStream(query, (event) => {
      if (event.type === 'done' && !resolved) {
        resolved = true;
        try {
          const raw = JSON.parse(event.content);
          // Transform legacy API shape to TripData
          const transformed: TripData = {
            destination: raw.knowledge?.destination || query,
            coords: { lat: 35.6762, lng: 139.6503 },
            duration_days: raw.itinerary?.days?.length || 5,
            budget_usd: raw.budget?.totals?.grand_total || 2000,
            country_code: query.toLowerCase().split(' ').pop() || 'japan',
            hero_image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1920&q=80',
            gallery: [],
            flights: { outbound: {} as FlightLeg, return: {} as FlightLeg },
            hotel: { name: 'Local Hotel', area: '', rating: 4.0, price_per_night: 80 },
            itinerary: (raw.itinerary?.days || []).map((d: any) => ({
              day: d.day,
              title: d.theme || `Day ${d.day}`,
              theme: d.theme || `Day ${d.day}`,
              weather: { temp_c: raw.weather?.temp_high || 24, condition: raw.weather?.condition || 'Clear', icon: '☀️' },
              activities: (d.activities || []).map((a: any) => ({
                time: a.time || '10:00',
                name: a.name,
                description: a.description || '',
                cost: parseFloat((a.cost || '0').toString().replace('$', '')),
                icon: '📍',
              })),
            })),
            budget_breakdown: {
              flights: raw.budget?.totals?.transport_total || 700,
              hotel: raw.budget?.totals?.hotel_total || 500,
              food: raw.budget?.totals?.food_total || 300,
              activities: raw.budget?.totals?.activities_estimate || 200,
              misc: 100,
            },
            tips: raw.knowledge?.tips || [],
          };
          resolve(transformed);
        } catch (e) {
          reject(e);
        }
      }
    }).catch(reject);
  });
}

export { USE_MOCK };
