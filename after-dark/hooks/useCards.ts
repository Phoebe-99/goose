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

  async function fetchCards() {
    if (!couple?.id) return;

    const [activeRes, archiveRes] = await Promise.all([
      supabase
        .from('cards')
        .select(CARD_SELECT)
        .eq('couple_id', couple.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false }),
      supabase
        .from('cards')
        .select(CARD_SELECT)
        .eq('couple_id', couple.id)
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

  // Compute live deck stats for ratio display and gate
  const total = activeCards.length;
  const serviceCount = activeCards.filter((c) => c.category === 'service').length;
  const intimacyCount = activeCards.filter((c) => c.category === 'intimacy').length;
  const serviceRatio = total === 0 ? 1 : serviceCount / total;
  // Max intimacy allowed = floor((total+1) * 0.3) after next insert
  const maxIntimacyAfterInsert = Math.floor((total + 1) * 0.3);
  const canAddIntimacy = intimacyCount < maxIntimacyAfterInsert || total < 2;
  const intimacySlotsRemaining = Math.max(0, maxIntimacyAfterInsert - intimacyCount);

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
