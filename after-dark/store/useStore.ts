import { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';
import { Profile, Couple, Card } from '../lib/types';

interface AppState {
  session: Session | null;
  profile: Profile | null;
  couple: Couple | null;
  partner: Profile | null;
  activeCards: Card[];
  archivedCards: Card[];
  isBootstrapping: boolean;

  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  setCouple: (couple: Couple | null) => void;
  setPartner: (partner: Profile | null) => void;
  setActiveCards: (cards: Card[]) => void;
  setArchivedCards: (cards: Card[]) => void;
  setIsBootstrapping: (v: boolean) => void;
  upsertCard: (card: Card) => void;
  removeCard: (cardId: string) => void;
  reset: () => void;
}

const initial = {
  session: null,
  profile: null,
  couple: null,
  partner: null,
  activeCards: [],
  archivedCards: [],
  isBootstrapping: true,
};

export const useStore = create<AppState>((set) => ({
  ...initial,

  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  setCouple: (couple) => set({ couple }),
  setPartner: (partner) => set({ partner }),
  setActiveCards: (activeCards) => set({ activeCards }),
  setArchivedCards: (archivedCards) => set({ archivedCards }),
  setIsBootstrapping: (isBootstrapping) => set({ isBootstrapping }),

  upsertCard: (card) =>
    set((state) => {
      if (card.status === 'active') {
        const idx = state.activeCards.findIndex((c) => c.id === card.id);
        if (idx >= 0) {
          const next = [...state.activeCards];
          next[idx] = card;
          return { activeCards: next };
        }
        return { activeCards: [card, ...state.activeCards] };
      }
      // Card left the active deck — move to archive
      const activeCards = state.activeCards.filter((c) => c.id !== card.id);
      const idx = state.archivedCards.findIndex((c) => c.id === card.id);
      if (idx >= 0) {
        const next = [...state.archivedCards];
        next[idx] = card;
        return { activeCards, archivedCards: next };
      }
      return { activeCards, archivedCards: [card, ...state.archivedCards] };
    }),

  removeCard: (cardId) =>
    set((state) => ({
      activeCards: state.activeCards.filter((c) => c.id !== cardId),
      archivedCards: state.archivedCards.filter((c) => c.id !== cardId),
    })),

  reset: () => set({ ...initial, isBootstrapping: false }),
}));
