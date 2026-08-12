import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';
import { CreateCardInput, DeckStats } from '../lib/types';

const CARD_SELECT = `
  *,
  issuer:profiles!cards_issued_by_fkey(*),
  redeemer:profiles!cards_redeemed_by_fkey(*)
`;

export function useCards() {
  const { profile, couple, activeCards, archivedCards, setActiveCards, setArchivedCards, upsertCard } =
    useStore();

  // IMPORTANT: reads couple from the store via getState() at call-time, NOT from
  // the React closure. This prevents a stale-closure bug when fetchCards is called
  // immediately after fetchCouple (before the component re-renders with the new couple).
  async function fetchCards() {
    const coupleId = useStore.getState().couple?.id;
    if (!coupleId) return;

    const [activeRes, archiveRes] = await Promise.all([
      supabase
        .from('cards')
        .select(CARD_SELECT)
        .eq('couple_id', coupleId)
        .eq('status', 'active')
        .order('created_at', { ascending: false }),
      supabase
        .from('cards')
        .select(CARD_SELECT)
        .eq('couple_id', coupleId)
        .neq('status', 'active')
        .order('created_at', { ascending: false }),
    ]);

    if (activeRes.error) throw activeRes.error;
    if (archiveRes.error) throw archiveRes.error;

    setActiveCards(activeRes.data ?? []);
    setArchivedCards(archiveRes.data ?? []);
  }

  async function createCard(input: CreateCardInput) {
    if (!couple || !profile) throw new Error('Not in a couple');

    const { data, error } = await supabase
      .from('cards')
      .insert({
        couple_id: couple.id,
        issued_by: profile.id,
        title: input.title.trim(),
        description: input.description?.trim() || null,
        category: input.category,
      })
      .select(CARD_SELECT)
      .single();

    if (error) {
      // Surface the friendly ratio error from the DB trigger
      if (error.message.includes('RATIO_VIOLATION')) {
        throw new Error(
          'Deck ratio: add more service cards first to maintain the 70 / 30 balance.'
        );
      }
      throw error;
    }

    upsertCard(data);
    return data;
  }

  async function redeemCard(cardId: string) {
    if (!profile) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('cards')
      .update({
        status: 'redeemed',
        redeemed_by: profile.id,
        redeemed_at: new Date().toISOString(),
      })
      .eq('id', cardId)
      .select(CARD_SELECT)
      .single();

    if (error) throw error;
    upsertCard(data);
    return data;
  }

  async function archiveCard(cardId: string) {
    const { data, error } = await supabase
      .from('cards')
      .update({
        status: 'archived',
        archived_at: new Date().toISOString(),
      })
      .eq('id', cardId)
      .select(CARD_SELECT)
      .single();

    if (error) throw error;
    upsertCard(data);
    return data;
  }

  // ---------------------------------------------------------------------------
  // Deck stats — must mirror the DB trigger exactly so the UI gates correctly.
  // ---------------------------------------------------------------------------
  const total = activeCards.length;
  const serviceCount = activeCards.filter((c) => c.category === 'service').length;
  const intimacyCount = activeCards.filter((c) => c.category === 'intimacy').length;
  const serviceRatio = total === 0 ? 1 : serviceCount / total;

  // DB trigger fires when: intimacy_active >= floor((total_active+1) * 0.30)
  // So canAddIntimacy = intimacyCount < floor((total+1)*0.30)
  // No || total < 2 bypass — the DB has no such exemption.
  const canAddIntimacy = intimacyCount < Math.floor((total + 1) * 0.3);

  // How many more intimacy cards fit given current service count?
  // Derived: intimacy ≤ serviceCount × (3/7)
  const intimacySlotsRemaining = Math.max(0, Math.floor(serviceCount * 3 / 7) - intimacyCount);

  const stats: DeckStats = {
    total,
    serviceCount,
    intimacyCount,
    serviceRatio,
    canAddIntimacy,
    intimacySlotsRemaining,
  };

  return {
    activeCards,
    archivedCards,
    fetchCards,
    createCard,
    redeemCard,
    archiveCard,
    stats,
  };
}
