import { create } from 'zustand';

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
  payload?: any; // Rich plan payload (itinerary, places, weather, budget)
}

interface TravelState {
  // Globe & Map Layering
  selectedDestination: Destination | null;
  destinations: Destination[];
  flightArcs: Array<{ startLat: number; startLng: number; endLat: number; endLng: number; color?: string }>;
  
  // Timeline Scrubber & Filters
  selectedDay: number;
  activeOverlays: { routes: boolean; spots: boolean; weather: boolean; budget: boolean };
  
  // Agent & Chat
  isLoading: boolean;
  agentSteps: AgentStep[];
  chatMessages: ChatMessage[];
  chatThreads: Array<{ id: string; title: string; messages: ChatMessage[] }>;
  activeThreadId: string | null;
  
  // Current Active Plan
  currentPlan: any | null;
  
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
}

export const useStore = create<TravelState>((set) => ({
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
      text: "👋 Hello! I'm **TravelMate AI**, your intelligent travel planning agent.\n\nAsk me anything! For example:\n- *'Plan a 5-day trip to Tokyo for $2000'*\n- *'What are the best places for food in Mysore?'*\n- *'Plan a 3-day weekend in Goa'*",
    }
  ],
  chatThreads: [],
  activeThreadId: null,
  currentPlan: null,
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
    chatMessages: [
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: "Ready for your next adventure! Where would you like to travel? Ask me to plan a trip or tweak an existing itinerary!"
      }
    ],
    currentPlan: null,
    searchQuery: '',
    flightArcs: [],
    selectedDay: 1
  }),
  setResults: (results) => set((state) => {
    // Generate flight arc from origin (New Delhi: 28.6139, 77.2090) to destination
    const lat = results.weather?.lat || (results.places?.attractions?.[0]?.lat) || 0;
    const lng = results.weather?.lng || (results.places?.attractions?.[0]?.lng) || 0;
    const newArcs = (lat && lng) ? [
      { startLat: 28.6139, startLng: 77.2090, endLat: lat, endLng: lng, color: ['#00d4ff', '#ff00d4'] }
    ] : state.flightArcs;

    return {
      currentPlan: results,
      flightArcs: newArcs
    };
  }),
  clearResults: () => set({
    currentPlan: null,
    flightArcs: [],
    selectedDay: 1
  }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
