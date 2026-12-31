-- VELTOR Client Onboarding Portal Schema & Private Storage Bucket (Supabase Postgres + RLS)
-- Run this SQL once in the Supabase SQL Editor for your VeltorWebsite project.

CREATE TABLE IF NOT EXISTS public.veltor_client_onboarding (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id TEXT NOT NULL UNIQUE CHECK (char_length(reference_id) <= 40),
  idempotency_key TEXT UNIQUE CHECK (idempotency_key IS NULL OR idempotency_key ~ '^[A-Za-z0-9_-]{16,100}$'),
  client_slug TEXT NOT NULL CHECK (client_slug ~ '^[a-z0-9-]{2,64}$'),
  lang TEXT NOT NULL DEFAULT 'de' CHECK (lang IN ('de', 'en')),
  primary_market TEXT NOT NULL CHECK (primary_market IN ('at', 'de', 'ch', 'uk', 'ie', 'us')),
  company_name TEXT NOT NULL CHECK (char_length(company_name) BETWEEN 2 AND 160),
  contact_email TEXT NOT NULL CHECK (char_length(contact_email) <= 160),
  uid_or_vat TEXT NOT NULL DEFAULT '' CHECK (char_length(uid_or_vat) <= 80),
  -- 1:1 compatible with legal-precheck/company-facts.json (schema v1.3.0)
  company_facts JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- All website conversion, offer, services, team, case study, and brand facts
  website_brief JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Verified storage object metadata uploaded via signed URLs
  uploaded_assets JSONB NOT NULL DEFAULT '[]'::jsonb,
  external_media_url TEXT NOT NULL DEFAULT '' CHECK (char_length(external_media_url) <= 500),
  media_rights_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS veltor_client_onboarding_slug_idx
  ON public.veltor_client_onboarding (client_slug, created_at DESC);

ALTER TABLE public.veltor_client_onboarding ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.veltor_client_onboarding FROM anon, authenticated;

DROP POLICY IF EXISTS "veltor_onboarding_service_role_insert" ON public.veltor_client_onboarding;
CREATE POLICY "veltor_onboarding_service_role_insert"
  ON public.veltor_client_onboarding
  FOR INSERT
  TO service_role
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "veltor_onboarding_service_role_select" ON public.veltor_client_onboarding;
CREATE POLICY "veltor_onboarding_service_role_select"
  ON public.veltor_client_onboarding
  FOR SELECT
  TO service_role
  USING (TRUE);

DROP POLICY IF EXISTS "veltor_onboarding_service_role_update" ON public.veltor_client_onboarding;
CREATE POLICY "veltor_onboarding_service_role_update"
  ON public.veltor_client_onboarding
  FOR UPDATE
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);

-- Private Storage Bucket for client logos, team/reference/location photos, PDFs, and videos.
-- file_size_limit is NULL so it inherits the Supabase project's global limit (50 MB Free / up to 5 GB Pro).
-- Never public: uploads happen exclusively through short-lived server-signed upload URLs,
-- and downloads happen exclusively via Supabase Dashboard or server-signed download URLs.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'veltor-onboarding-assets',
  'veltor-onboarding-assets',
  FALSE,
  NULL,
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/heic',
    'image/heif',
    'application/pdf',
    'video/mp4',
    'video/quicktime',
    'video/webm'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = FALSE,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;
