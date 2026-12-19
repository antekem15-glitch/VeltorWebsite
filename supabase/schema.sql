-- VELTOR Fail-Safe Lead Storage Schema (Supabase Postgres + RLS)
CREATE TABLE IF NOT EXISTS public.veltor_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id TEXT NOT NULL UNIQUE CHECK (char_length(reference_id) <= 40),
  idempotency_key TEXT UNIQUE CHECK (idempotency_key IS NULL OR idempotency_key ~ '^[A-Za-z0-9_-]{16,100}$'),
  jurisdiction TEXT NOT NULL CHECK (jurisdiction IN ('dach', 'uk', 'ie', 'us')),
  offer_id TEXT NOT NULL CHECK (char_length(offer_id) <= 80),
  variant_id TEXT NOT NULL DEFAULT 'A' CHECK (variant_id IN ('A', 'B')),
  routing_queue TEXT NOT NULL CHECK (char_length(routing_queue) <= 60),
  lead_score INTEGER NOT NULL DEFAULT 65 CHECK (lead_score BETWEEN 0 AND 100),
  preferred_tier TEXT CHECK (preferred_tier IS NULL OR char_length(preferred_tier) <= 120),
  industry TEXT CHECK (industry IS NULL OR char_length(industry) <= 120),
  ticket_size TEXT CHECK (ticket_size IS NULL OR char_length(ticket_size) <= 80),
  timeline TEXT CHECK (timeline IS NULL OR char_length(timeline) <= 80),
  full_name TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  company TEXT NOT NULL CHECK (char_length(company) BETWEEN 2 AND 140),
  phone TEXT NOT NULL DEFAULT '' CHECK (char_length(phone) <= 40),
  work_email TEXT NOT NULL CHECK (char_length(work_email) <= 160),
  privacy_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  attribution JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.veltor_leads ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.veltor_leads FROM anon, authenticated;

CREATE POLICY "veltor_service_role_insert"
  ON public.veltor_leads
  FOR INSERT
  TO service_role
  WITH CHECK (TRUE);

CREATE POLICY "veltor_service_role_select"
  ON public.veltor_leads
  FOR SELECT
  TO service_role
  USING (TRUE);

CREATE POLICY "veltor_service_role_update"
  ON public.veltor_leads
  FOR UPDATE
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);

-- Speed-to-Lead tracking: booking state + rule-based reminder bookkeeping.
ALTER TABLE public.veltor_leads
  ADD COLUMN IF NOT EXISTS booked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS reminder_count INTEGER NOT NULL DEFAULT 0 CHECK (reminder_count BETWEEN 0 AND 5),
  ADD COLUMN IF NOT EXISTS last_reminder_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS veltor_leads_reminder_idx
  ON public.veltor_leads (created_at)
  WHERE booked_at IS NULL AND reminder_count < 2;
