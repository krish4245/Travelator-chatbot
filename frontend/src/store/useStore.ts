import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { TripData } from '../services/tripService';
import { supabase } from '../lib/supabase';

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
  deleteThread: (id: string) => Promise<void>;
  loadThread: (id: string) => void;
  startNewChat: () => Promise<void>;
  fetchChats: () => Promise<void>;
  setResults: (results: any) => void;
  clearResults: () => void;
  setSearchQuery: (query: string) => void;
  setTripData: (data: TripData | null) => void;
  toggleConsole: () => void;
}

export const useStore = create<TravelState>()(
  persist(
    (set, get) => ({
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
      
      fetchChats: async () => {
        const { data, error } = await supabase
          .from('chats')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10);
        if (!error && data) {
          set({ chatThreads: data });
        }
      },

      deleteThread: async (id) => {
        set((state) => {
          const newThreads = state.chatThreads.filter(t => t.id !== id);
          if (state.activeThreadId === id) {
            return {
              chatThreads: newThreads,
              chatMessages: [{ id: `welcome-${Date.now()}`, role: 'assistant', text: "Ready for your next expedition! Where to, Commander?" }],
              currentPlan: null, tripData: null, flightArcs: [], activeThreadId: null
            };
          }
          return { chatThreads: newThreads };
        });
        await supabase.from('chats').delete().eq('id', id);
      },

      loadThread: (id: string) => {
        // Just load locally for now, since we sync at startNewChat
        set((state) => {
          const thread = state.chatThreads.find(t => t.id === id);
          if (!thread) return {};
          return {
            activeThreadId: id,
            chatMessages: thread.messages,
            tripData: null,
            currentPlan: null,
            flightArcs: [],
          };
        });
      },

      startNewChat: async () => {
        const state = get();
        const hasUserMessages = state.chatMessages.some(m => m.role === 'user');
        
        if (hasUserMessages) {
          const currentId = state.activeThreadId || crypto.randomUUID();
          const title = state.tripData?.destination || state.chatMessages.find(m => m.role === 'user')?.text || 'New Expedition';
          
          const newThread = {
            id: currentId,
            title,
            messages: state.chatMessages
          };

          // Update local state first for immediate UI feedback
          set((s) => {
            const newThreads = s.chatThreads.filter(t => t.id !== currentId);
            newThreads.unshift(newThread);
            // Cap local UI at 10 to match DB
            if (newThreads.length > 10) newThreads.pop();
            return {
              chatThreads: newThreads,
              activeThreadId: null,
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
            };
          });

          // Upsert to Supabase
          await supabase.from('chats').upsert(newThread);

          // Delete oldest if we exceed 10
          const { data: countData } = await supabase.from('chats').select('id', { count: 'exact' });
          if (countData && countData.length > 10) {
            const { data: oldest } = await supabase
              .from('chats')
              .select('id')
              .order('created_at', { ascending: true })
              .limit(countData.length - 10);
            
            if (oldest && oldest.length > 0) {
              const idsToDelete = oldest.map(o => o.id);
              await supabase.from('chats').delete().in('id', idsToDelete);
            }
          }
        } else {
          // Just reset if no user messages
          set({
            activeThreadId: null,
            chatMessages: [{
              id: `welcome-${Date.now()}`,
              role: 'assistant',
              text: "Ready for your next expedition! Where to, Commander?"
            }],
            currentPlan: null, tripData: null, searchQuery: '', flightArcs: [], selectedDay: 1,
          });
        }
      },
      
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
        // Only persist these keys (removed chatThreads & activeThreadId)
        chatMessages: state.chatMessages,
        tripData: state.tripData,
        consoleCollapsed: state.consoleCollapsed,
        selectedDestination: state.selectedDestination,
      }),
    }
  )
);

