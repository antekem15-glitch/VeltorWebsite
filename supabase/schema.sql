-- VELTOR Fail-Safe Lead Storage Schema (Supabase Postgres + RLS)
CREATE TABLE IF NOT EXISTS public.veltor_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id TEXT NOT NULL UNIQUE,
  idempotency_key TEXT UNIQUE,
  jurisdiction TEXT NOT NULL,
  offer_id TEXT NOT NULL,
  variant_id TEXT NOT NULL DEFAULT 'A',
  routing_queue TEXT NOT NULL,
  lead_score INTEGER NOT NULL DEFAULT 65,
  preferred_tier TEXT,
  industry TEXT,
  ticket_size TEXT,
  timeline TEXT,
  full_name TEXT NOT NULL,
  company TEXT NOT NULL,
  phone TEXT NOT NULL,
  work_email TEXT NOT NULL,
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
