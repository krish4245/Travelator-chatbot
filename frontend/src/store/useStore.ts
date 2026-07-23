import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { TripData } from '../services/tripService';

export interface Destination {
  lat: number;
  lng: number;
  name: string;
  country: string;
}

export interface AgentStep {
  type: 'think' | 'act' | 'observe' | 'result' | 'error';
  content: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  payload?: any;
}

interface TravelState {
  // Globe & Map
  selectedDestination: Destination | null;
  destinations: Destination[];
  flightArcs: Array<{ startLat: number; startLng: number; endLat: number; endLng: number; color?: string }>;

  // Timeline
  selectedDay: number;
  activeOverlays: { routes: boolean; spots: boolean; weather: boolean; budget: boolean };

  // Agent & Chat
  isLoading: boolean;
  agentSteps: AgentStep[];
  chatMessages: ChatMessage[];
  chatThreads: Array<{ id: string; title: string; messages: ChatMessage[] }>;
  activeThreadId: string | null;

  // Trip data (v3)
  tripData: TripData | null;
  currentPlan: any | null;

  // UI State
  consoleCollapsed: boolean;

  // Search
  searchQuery: string;

  // Actions
  setSelectedDestination: (dest: Destination | null) => void;
  setDestinations: (dests: Destination[]) => void;
  setFlightArcs: (arcs: any[]) => void;
  setSelectedDay: (day: number) => void;
  toggleOverlay: (key: 'routes' | 'spots' | 'weather' | 'budget') => void;
  setLoading: (loading: boolean) => void;
  addStep: (step: AgentStep) => void;
  clearSteps: () => void;
  addChatMessage: (msg: ChatMessage) => void;
  deleteThread: (id: string) => void;
  startNewChat: () => void;
  setResults: (results: any) => void;
  clearResults: () => void;
  setSearchQuery: (query: string) => void;
  setTripData: (data: TripData | null) => void;
  toggleConsole: () => void;
}

export const useStore = create<TravelState>()(
  persist(
    (set) => ({
      selectedDestination: null,
      destinations: [],
      flightArcs: [],
      selectedDay: 1,
      activeOverlays: { routes: true, spots: true, weather: true, budget: true },
      isLoading: false,
      agentSteps: [],
      chatMessages: [
        {
          id: 'welcome',
          role: 'assistant',
          text: "👋 I'm **TravelMate AI** — your agentic travel planning cockpit.\n\nTry:\n• *'Plan a 5-day trip to Tokyo for $2000'*\n• *'Weekend getaway in Manali'*\n• *'Goa 3 days'*\n\nOr click a country on the globe to get started.",
        }
      ],
      chatThreads: [],
      activeThreadId: null,
      currentPlan: null,
      tripData: null,
      consoleCollapsed: false,
      searchQuery: '',

      setSelectedDestination: (dest) => set({ selectedDestination: dest }),
      setDestinations: (dests) => set({ destinations: dests }),
      setFlightArcs: (arcs) => set({ flightArcs: arcs }),
      setSelectedDay: (day) => set({ selectedDay: day }),
      toggleOverlay: (key) => set((state) => ({
        activeOverlays: { ...state.activeOverlays, [key]: !state.activeOverlays[key] }
      })),
      setLoading: (loading) => set({ isLoading: loading }),
      addStep: (step) => set((state) => ({ agentSteps: [...state.agentSteps, step] })),
      clearSteps: () => set({ agentSteps: [] }),
      addChatMessage: (msg) => set((state) => ({ chatMessages: [...state.chatMessages, msg] })),
      deleteThread: (id) => set((state) => ({ chatThreads: state.chatThreads.filter(t => t.id !== id) })),
      startNewChat: () => set({
        chatMessages: [{
          id: `welcome-${Date.now()}`,
          role: 'assistant',
          text: "Ready for your next expedition! Where to, Commander?"
        }],
        currentPlan: null,
        tripData: null,
        searchQuery: '',
        flightArcs: [],
        selectedDay: 1,
      }),
      setResults: (results) => set((state) => {
        const lat = results.weather?.lat || 0;
        const lng = results.weather?.lng || 0;
        const newArcs = (lat && lng) ? [
          { startLat: 28.6139, startLng: 77.2090, endLat: lat, endLng: lng }
        ] : state.flightArcs;
        return { currentPlan: results, flightArcs: newArcs };
      }),
      clearResults: () => set({ currentPlan: null, tripData: null, flightArcs: [], selectedDay: 1 }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setTripData: (data) => set((state) => {
        const newArcs = data ? [{
          startLat: 28.6139, startLng: 77.2090,
          endLat: data.coords.lat, endLng: data.coords.lng,
        }] : state.flightArcs;
        return { tripData: data, flightArcs: newArcs };
      }),
      toggleConsole: () => set((state) => ({ consoleCollapsed: !state.consoleCollapsed })),
    }),
    {
      name: 'travelmate-storage', // key in localStorage
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist these keys
        chatMessages: state.chatMessages,
        tripData: state.tripData,
        consoleCollapsed: state.consoleCollapsed,
        selectedDestination: state.selectedDestination,
      }),
    }
  )
);

