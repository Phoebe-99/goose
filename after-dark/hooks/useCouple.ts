import { supabase } from '../lib/supabase';
import { useStore } from '../store/useStore';

export function useCouple() {
  const { profile, couple, partner, setCouple, setPartner, setProfile } = useStore();

  async function fetchCouple(coupleId: string) {
    const { data, error } = await supabase
      .from('couples')
      .select(
        `
        *,
        partner_a:profiles!couples_partner_a_id_fkey(*),
        partner_b:profiles!couples_partner_b_id_fkey(*)
      `
      )
      .eq('id', coupleId)
      .single();

    if (error) throw error;
    setCouple(data);

    const partnerProfile =
      data.partner_a_id === profile?.id ? data.partner_b : data.partner_a;
    setPartner(partnerProfile ?? null);
  }

  async function createCouple() {
    if (!profile) throw new Error('Not authenticated');

    const { data: coupleData, error: coupleError } = await supabase
      .from('couples')
      .insert({ partner_a_id: profile.id })
      .select()
      .single();

    if (coupleError) throw coupleError;

    const { data: updatedProfile, error: profileError } = await supabase
      .from('profiles')
      .update({ couple_id: coupleData.id })
      .eq('id', profile.id)
      .select()
      .single();

    if (profileError) throw profileError;
    setProfile(updatedProfile);
    setCouple(coupleData);
    return coupleData;
  }

  async function joinCouple(rawCode: string) {
    if (!profile) throw new Error('Not authenticated');
    const inviteCode = rawCode.trim().toUpperCase();

    const { data: coupleData, error: findError } = await supabase
      .from('couples')
      .select('*')
      .eq('invite_code', inviteCode)
      .maybeSingle();

    if (findError) throw findError;
    if (!coupleData) throw new Error('Invalid invite code — double-check and try again.');
    if (coupleData.partner_b_id) throw new Error('This couple is already paired.');
    if (coupleData.partner_a_id === profile.id) throw new Error('You cannot join your own invite.');

    const { data: updated, error: updateError } = await supabase
      .from('couples')
      .update({ partner_b_id: profile.id, is_active: true })
      .eq('id', coupleData.id)
      .select()
      .single();

    if (updateError) throw updateError;

    const { data: updatedProfile, error: profileError } = await supabase
      .from('profiles')
      .update({ couple_id: coupleData.id })
      .eq('id', profile.id)
      .select()
      .single();

    if (profileError) throw profileError;
    setProfile(updatedProfile);
    setCouple(updated);
    return updated;
  }

  return { couple, partner, fetchCouple, createCouple, joinCouple };
}
