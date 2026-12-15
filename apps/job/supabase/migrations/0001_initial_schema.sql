-- Initial schema for AI Career Assistant (apps/job)
-- Covers Modules A through G and OAuth token isolation.

create extension if not exists pgcrypto;

-- Private schema not exposed via Data API (PostgREST)
create schema if not exists private;

-- Shared updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Module A: Candidate Profile
create table public.candidate_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text,
  location text,
  headline text,
  summary text,
  current_salary numeric(12, 2),
  expected_salary numeric(12, 2),
  salary_currency text not null default 'INR',
  notice_period_days integer,
  available_from date,
  work_authorization text,
  employment_preferences jsonb not null default '{}'::jsonb,
  education jsonb not null default '[]'::jsonb,
  experience jsonb not null default '[]'::jsonb,
  skills text[] not null default '{}',
  certifications jsonb not null default '[]'::jsonb,
  achievements jsonb not null default '[]'::jsonb,
  projects jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_candidate_profiles_updated_at
before update on public.candidate_profiles
for each row execute function public.set_updated_at();

-- Auto-create candidate profile row on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.candidate_profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Module A: Master Resume versions
create table public.master_resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  version integer not null default 1,
  is_default boolean not null default false,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  file_size_bytes bigint,
  parsed_content jsonb not null default '{}'::jsonb,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_master_resumes_user_id on public.master_resumes (user_id);

create trigger trg_master_resumes_updated_at
before update on public.master_resumes
for each row execute function public.set_updated_at();

-- Module B: Job Discovery
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source_portal text not null,
  external_id text,
  source_url text not null,
  title text not null,
  company text not null,
  location text,
  work_mode text check (work_mode in ('remote', 'hybrid', 'onsite')),
  experience_range text,
  salary_range text,
  skills text[] not null default '{}',
  description text not null default '',
  posted_at timestamptz,
  is_saved boolean not null default false,
  is_expired boolean not null default false,
  duplicate_of uuid references public.jobs (id) on delete set null,
  relevance_score smallint check (relevance_score between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, source_portal, source_url)
);

create index idx_jobs_user_posted on public.jobs (user_id, posted_at desc);

create trigger trg_jobs_updated_at
before update on public.jobs
for each row execute function public.set_updated_at();

-- Module C: AI Resume Studio (JD-specific tailored resumes)
create table public.tailored_resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  master_resume_id uuid not null references public.master_resumes (id) on delete restrict,
  job_id uuid not null references public.jobs (id) on delete cascade,
  version integer not null default 1,
  tailored_summary text,
  tailored_content jsonb not null default '{}'::jsonb,
  cover_letter text,
  keyword_matches text[] not null default '{}',
  is_approved boolean not null default false,
  approved_at timestamptz,
  pdf_storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_tailored_resumes_user_job on public.tailored_resumes (user_id, job_id);

create trigger trg_tailored_resumes_updated_at
before update on public.tailored_resumes
for each row execute function public.set_updated_at();

-- Module D: Application Copilot (Human-in-the-loop submissions & duplicate guard)
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  job_id uuid not null references public.jobs (id) on delete cascade,
  tailored_resume_id uuid references public.tailored_resumes (id) on delete set null,
  status text not null default 'draft' check (
    status in (
      'draft',
      'ready_for_review',
      'submitted',
      'assessment',
      'interviewing',
      'offer',
      'rejected',
      'withdrawn'
    )
  ),
  portal_url text,
  screening_answers jsonb not null default '[]'::jsonb,
  autofill_metadata jsonb not null default '{}'::jsonb,
  user_confirmed_at timestamptz,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, job_id)
);

create index idx_applications_user_status on public.applications (user_id, status);

create trigger trg_applications_updated_at
before update on public.applications
for each row execute function public.set_updated_at();

-- Auditable application status timeline
create table public.application_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  application_id uuid not null references public.applications (id) on delete cascade,
  event_type text not null,
  source text not null default 'system',
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index idx_application_events_app on public.application_events (application_id, occurred_at desc);

-- Module E: Centralized Application Inbox & OAuth connection status
create table public.oauth_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider in ('gmail', 'linkedin')),
  account_email text,
  scopes text[] not null default '{}',
  status text not null default 'connected' check (status in ('connected', 'expired', 'revoked')),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider)
);

create trigger trg_oauth_connections_updated_at
before update on public.oauth_connections
for each row execute function public.set_updated_at();

-- Encrypted OAuth tokens kept in private schema (never directly exposed to browser)
create table private.oauth_tokens (
  connection_id uuid primary key references public.oauth_connections (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  encrypted_access_token text not null,
  encrypted_refresh_token text,
  updated_at timestamptz not null default now()
);

create table public.email_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  application_id uuid references public.applications (id) on delete set null,
  provider_message_id text not null,
  sender text not null,
  subject text not null,
  snippet text,
  classification text check (
    classification in (
      'confirmation',
      'interview',
      'assessment',
      'rejection',
      'recruiter_reply',
      'other'
    )
  ),
  received_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (user_id, provider_message_id)
);

create index idx_email_messages_user_received on public.email_messages (user_id, received_at desc);

-- Module F: Career Networking
create table public.networking_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null,
  role_title text,
  company text,
  email text,
  profile_url text,
  relationship_stage text not null default 'prospect',
  notes text,
  last_contacted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_networking_contacts_user on public.networking_contacts (user_id);

create trigger trg_networking_contacts_updated_at
before update on public.networking_contacts
for each row execute function public.set_updated_at();

create table public.networking_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  platform text not null default 'linkedin',
  title text,
  content text not null,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  scheduled_for timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_networking_posts_user_status on public.networking_posts (user_id, status);

create trigger trg_networking_posts_updated_at
before update on public.networking_posts
for each row execute function public.set_updated_at();
