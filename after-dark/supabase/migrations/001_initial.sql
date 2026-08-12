-- =============================================================================
-- After Dark — Initial Schema
-- Run this in your Supabase project SQL editor (or via CLI migrations).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- Profiles (mirrors auth.users, created automatically via trigger)
-- ---------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email        TEXT NOT NULL,
  display_name TEXT,
  couple_id    UUID, -- FK to couples added after that table exists
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Couples
-- ---------------------------------------------------------------------------
CREATE TABLE public.couples (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_a_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_b_id UUID         REFERENCES public.profiles(id) ON DELETE SET NULL,
  invite_code  TEXT NOT NULL UNIQUE,
  is_active    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT couples_different_partners CHECK (partner_a_id IS DISTINCT FROM partner_b_id)
);

-- Back-reference from profiles to couples
ALTER TABLE public.profiles
  ADD CONSTRAINT fk_profile_couple
  FOREIGN KEY (couple_id) REFERENCES public.couples(id) ON DELETE SET NULL;

-- ---------------------------------------------------------------------------
-- Cards
-- ---------------------------------------------------------------------------
CREATE TABLE public.cards (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id    UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  issued_by    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title        TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 80),
  description  TEXT         CHECK (char_length(description) <= 400),
  category     TEXT NOT NULL CHECK (category IN ('service', 'intimacy')),
  status       TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'redeemed', 'archived')),
  redeemed_by  UUID         REFERENCES public.profiles(id) ON DELETE SET NULL,
  redeemed_at  TIMESTAMPTZ,
  archived_at  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
  -- NOTE: issuer-in-couple membership is enforced by the verify_card_issuer trigger
  -- below, NOT by a CHECK constraint. PostgreSQL silently ignores CHECK expressions
  -- that contain subqueries referencing other tables, so they provide no protection.
);

-- Indexes for common query patterns
CREATE INDEX cards_couple_status_idx ON public.cards (couple_id, status);
CREATE INDEX cards_issued_by_idx     ON public.cards (issued_by);

-- =============================================================================
-- FUNCTIONS
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Invite code generator — collision-safe
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.generate_invite_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  code       TEXT;
  is_taken   BOOLEAN;
  chars      TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- no I, O, 0, 1
  i          INT;
BEGIN
  LOOP
    code := '';
    FOR i IN 1..6 LOOP
      code := code || SUBSTR(chars, FLOOR(RANDOM() * LENGTH(chars) + 1)::INT, 1);
    END LOOP;

    SELECT EXISTS (
      SELECT 1 FROM public.couples WHERE invite_code = code
    ) INTO is_taken;

    EXIT WHEN NOT is_taken;
  END LOOP;

  RETURN code;
END;
$$;

-- Set default for invite_code using the function
ALTER TABLE public.couples
  ALTER COLUMN invite_code SET DEFAULT public.generate_invite_code();

-- ---------------------------------------------------------------------------
-- Auto-create profile on new auth user
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 70/30 Service/Intimacy ratio enforcement
--
-- Rule: At any point in the ACTIVE deck, intimacy cards must not exceed 30%.
-- Applied BEFORE INSERT so the violating insert is rejected at the DB level,
-- regardless of which client or service is writing.
--
-- Formula:
--   After inserting a new intimacy card the deck will have total+1 cards,
--   of which intimacy_count+1 are intimacy.
--   Allowed iff:  (intimacy_count + 1) / (total + 1) <= 0.30
--   Equivalently: (intimacy_count + 1) <= floor((total + 1) * 0.30)
--
-- Edge case: decks with < 4 cards cannot achieve a clean 70/30 split, so we
-- allow up to 1 intimacy card per 3 service cards (same formula, just small).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_card_ratio()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  total_active    INT;
  intimacy_active INT;
  max_intimacy    INT;
BEGIN
  -- Only gate new ACTIVE INTIMACY cards
  IF NEW.status <> 'active' OR NEW.category <> 'intimacy' THEN
    RETURN NEW;
  END IF;

  SELECT
    COUNT(*),
    COUNT(*) FILTER (WHERE category = 'intimacy')
  INTO total_active, intimacy_active
  FROM public.cards
  WHERE couple_id = NEW.couple_id
    AND status    = 'active';

  -- After this insert the deck has total_active+1 cards
  max_intimacy := FLOOR((total_active + 1) * 0.30);

  IF intimacy_active >= max_intimacy THEN
    RAISE EXCEPTION 'RATIO_VIOLATION: The deck must stay at 70%% service / 30%% intimacy. '
      'Current active cards: % (% intimacy). '
      'Add at least % more service card(s) before issuing another intimacy card.',
      total_active, intimacy_active,
      -- N = ceil((intimacy+1)/0.30) - total - 1
      -- Proof: need (intimacy+1)/(total+N+1) ≤ 0.30 → N ≥ (intimacy+1)/0.30 - total - 1
      CEIL(CAST(intimacy_active + 1 AS FLOAT) / 0.30) - total_active - 1;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER check_card_ratio
  BEFORE INSERT ON public.cards
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_card_ratio();

-- ---------------------------------------------------------------------------
-- Verify the card issuer is a member of the target couple.
-- This MUST be a trigger — PostgreSQL silently ignores CHECK constraints that
-- contain subqueries referencing other tables (they are accepted syntactically
-- but never enforced), so a CHECK alone provides zero protection here.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.verify_card_issuer()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.couples
    WHERE id = NEW.couple_id
      AND (partner_a_id = NEW.issued_by OR partner_b_id = NEW.issued_by)
  ) THEN
    RAISE EXCEPTION 'ISSUER_NOT_IN_COUPLE: You are not a member of couple %.',
      NEW.couple_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER verify_card_issuer
  BEFORE INSERT ON public.cards
  FOR EACH ROW
  EXECUTE FUNCTION public.verify_card_issuer();

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couples  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cards    ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Profiles policies
-- ---------------------------------------------------------------------------

-- Own profile — full access
CREATE POLICY "profiles: own row"
  ON public.profiles
  FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Partner profile — read only
CREATE POLICY "profiles: partner read"
  ON public.profiles
  FOR SELECT
  USING (
    id IN (
      SELECT
        CASE WHEN partner_a_id = auth.uid() THEN partner_b_id
             ELSE partner_a_id
        END
      FROM public.couples
      WHERE partner_a_id = auth.uid()
         OR partner_b_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Couples policies
-- ---------------------------------------------------------------------------

-- Both partners can read their couple row
CREATE POLICY "couples: partners can read"
  ON public.couples
  FOR SELECT
  USING (partner_a_id = auth.uid() OR partner_b_id = auth.uid());

-- Only partner A (creator) can insert
CREATE POLICY "couples: creator can insert"
  ON public.couples
  FOR INSERT
  WITH CHECK (partner_a_id = auth.uid());

-- Allow partner B to claim the slot (update partner_b_id / is_active)
-- AND allow partner A to update their own couple row
CREATE POLICY "couples: partners can update"
  ON public.couples
  FOR UPDATE
  USING (partner_a_id = auth.uid() OR partner_b_id = auth.uid() OR partner_b_id IS NULL)
  WITH CHECK (
    -- partner A updates: must still be in the row
    (partner_a_id = auth.uid())
    OR
    -- partner B claiming: they set themselves as partner_b
    (partner_b_id = auth.uid())
  );

-- ---------------------------------------------------------------------------
-- Cards policies
-- ---------------------------------------------------------------------------

-- Both partners can read all cards for their couple
CREATE POLICY "cards: partners can read"
  ON public.cards
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.couples c
      WHERE c.id = cards.couple_id
        AND (c.partner_a_id = auth.uid() OR c.partner_b_id = auth.uid())
    )
  );

-- Both partners can issue cards (DB trigger enforces ratio + couple membership)
CREATE POLICY "cards: partners can insert"
  ON public.cards
  FOR INSERT
  WITH CHECK (
    issued_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.couples c
      WHERE c.id = couple_id
        AND c.is_active = TRUE
        AND (c.partner_a_id = auth.uid() OR c.partner_b_id = auth.uid())
    )
  );

-- Both partners can update cards (redeem / archive)
CREATE POLICY "cards: partners can update"
  ON public.cards
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.couples c
      WHERE c.id = cards.couple_id
        AND (c.partner_a_id = auth.uid() OR c.partner_b_id = auth.uid())
    )
  );

-- =============================================================================
-- REALTIME
-- Enable Supabase Realtime for live sync between partners.
-- =============================================================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.couples;
ALTER PUBLICATION supabase_realtime ADD TABLE public.cards;
