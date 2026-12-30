-- VELTOR Project Onboarding Schema & Private Upload Bucket (Supabase Postgres + Storage)
-- Run this SQL once in the Supabase SQL Editor for the VeltorWebsite project (idempotent).

create table if not exists public.veltor_onboarding_submissions (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique check (reference_id ~ '^ONB-[A-Z0-9-]{6,40}$'),
  idempotency_key text not null unique check (idempotency_key ~ '^[A-Za-z0-9_-]{16,100}$'),
  fingerprint text not null check (fingerprint ~ '^[a-f0-9]{64}$'),

  -- 01 Kontakt
  full_name text not null check (char_length(full_name) between 2 and 120),
  role text not null default '' check (char_length(role) <= 100),
  company text not null check (char_length(company) between 2 and 140),
  legal_form text not null default '' check (char_length(legal_form) <= 100),
  email text not null check (char_length(email) between 5 and 160),
  phone text not null default '' check (char_length(phone) <= 40),

  -- 02 Adresse & UID
  country text not null check (country in ('AT', 'DE', 'CH', 'IE', 'US')),
  street text not null check (char_length(street) between 1 and 160),
  postal_code text not null check (char_length(postal_code) between 2 and 16),
  city text not null check (char_length(city) between 1 and 100),
  tax_id text not null default '' check (char_length(tax_id) <= 40),
  tax_id_none boolean not null default false,
  billing_email text not null default '' check (char_length(billing_email) <= 160),

  -- 03 Projekt & Domain
  existing_website text not null default '' check (char_length(existing_website) <= 250),
  desired_domain text not null default '' check (char_length(desired_domain) <= 120),
  domain_status text not null default '' check (domain_status in ('', 'owned', 'provider', 'none', 'unsure')),
  launch_window text not null default '' check (launch_window in ('', 'asap', '2_4_weeks', 'flexible', 'unsure')),

  -- 04 Inhalte
  services text not null default '' check (char_length(services) <= 2500),
  about text not null default '' check (char_length(about) <= 2500),
  opening_hours text not null default '' check (char_length(opening_hours) <= 1000),
  style_notes text not null default '' check (char_length(style_notes) <= 1500),

  -- 05 Kontaktwege
  channels text[] not null default '{}',
  website_phone text not null default '' check (char_length(website_phone) <= 40),
  whatsapp text not null default '' check (char_length(whatsapp) <= 40),
  inquiry_email text not null default '' check (char_length(inquiry_email) <= 160),
  social_links text not null default '' check (char_length(social_links) <= 800),

  -- 06 Logo & Fotos (objects live in private bucket `onboarding-uploads`)
  uploads jsonb not null default '[]'::jsonb,
  no_photos boolean not null default false,

  -- 07 Abschluss
  rights_confirmed boolean not null default false check (rights_confirmed),
  privacy_accepted boolean not null default false check (privacy_accepted),

  -- Full normalized payload snapshot (for downstream tooling / audits)
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists veltor_onboarding_submissions_created_at_idx
  on public.veltor_onboarding_submissions (created_at desc);

alter table public.veltor_onboarding_submissions enable row level security;

revoke all on public.veltor_onboarding_submissions from anon, authenticated;

drop policy if exists "veltor_onboarding_service_role_insert" on public.veltor_onboarding_submissions;
create policy "veltor_onboarding_service_role_insert"
  on public.veltor_onboarding_submissions
  for insert
  to service_role
  with check (true);

drop policy if exists "veltor_onboarding_service_role_select" on public.veltor_onboarding_submissions;
create policy "veltor_onboarding_service_role_select"
  on public.veltor_onboarding_submissions
  for select
  to service_role
  using (true);

drop policy if exists "veltor_onboarding_service_role_update" on public.veltor_onboarding_submissions;
create policy "veltor_onboarding_service_role_update"
  on public.veltor_onboarding_submissions
  for update
  to service_role
  using (true)
  with check (true);

-- Private Storage bucket for logos & photos (max 4 MB/file; SVG logos max 1 MB enforced by the API).
-- Never public: objects are written/read exclusively via server-side service-role requests,
-- and viewed via the Supabase Dashboard or short-lived signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'onboarding-uploads',
  'onboarding-uploads',
  false,
  4194304,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'image/heic',
    'image/heif'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
