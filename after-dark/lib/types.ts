export type CardCategory = 'service' | 'intimacy';
export type CardStatus = 'active' | 'redeemed' | 'archived';

export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  couple_id: string | null;
  created_at: string;
}

export interface Couple {
  id: string;
  partner_a_id: string;
  partner_b_id: string | null;
  invite_code: string;
  is_active: boolean;
  created_at: string;
  partner_a?: Profile;
  partner_b?: Profile;
}

export interface Card {
  id: string;
  couple_id: string;
  issued_by: string;
  title: string;
  description: string | null;
  category: CardCategory;
  status: CardStatus;
  redeemed_by: string | null;
  redeemed_at: string | null;
  archived_at: string | null;
  created_at: string;
  issuer?: Profile;
  redeemer?: Profile;
}

export interface CreateCardInput {
  title: string;
  description?: string;
  category: CardCategory;
}

export interface DeckStats {
  total: number;
  serviceCount: number;
  intimacyCount: number;
  serviceRatio: number;
  canAddIntimacy: boolean;
  intimacySlotsRemaining: number;
}

// Supabase realtime payload shapes
export interface RealtimeCardPayload {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  new: Partial<Card>;
  old: Partial<Card>;
}
