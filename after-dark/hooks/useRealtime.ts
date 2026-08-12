import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';
import { Card, Profile } from '../lib/types';

const CARD_SELECT = `
  *,
  issuer:profiles!cards_issued_by_fkey(*),
  redeemer:profiles!cards_redeemed_by_fkey(*)
`;

export function useRealtime() {
  const { couple, profile, upsertCard, setPartner, setCouple } = useStore();

  useEffect(() => {
    if (!couple?.id || !profile?.id) return;

    const partnerId =
      couple.partner_a_id === profile.id ? couple.partner_b_id : couple.partner_a_id;

    // Build the channel incrementally so we can conditionally add the partner
    // profile listener only when partnerId is known. Passing filter:undefined
    // to Supabase Realtime subscribes to the entire table — a security risk.
    let ch = supabase
      .channel(`couple_room:${couple.id}`)
      // Cards — any insert/update in our couple's deck
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'cards',
          filter: `couple_id=eq.${couple.id}`,
        },
        async (payload) => {
          if (payload.eventType === 'DELETE') return;
          // Re-fetch with full relations so issuer/redeemer are populated
          const { data } = await supabase
            .from('cards')
            .select(CARD_SELECT)
            .eq('id', (payload.new as Card).id)
            .single();
          if (data) upsertCard(data);
        }
      );

    // Only subscribe to partner profile changes when we know who the partner is
    if (partnerId) {
      ch = ch.on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${partnerId}`,
        },
        (payload) => {
          setPartner(payload.new as Profile);
        }
      );
    }

    const channel = ch
      // Couple row — detect when partner B joins (is_active flips to true)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'couples',
          filter: `id=eq.${couple.id}`,
        },
        (payload) => {
          setCouple({ ...couple, ...(payload.new as typeof couple) });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [couple?.id, profile?.id]);
}
