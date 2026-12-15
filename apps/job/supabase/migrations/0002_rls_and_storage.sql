-- Row Level Security (RLS) policies, grants, and private Storage bucket for resumes

grant usage on schema public to authenticated;

alter table public.candidate_profiles enable row level security;
alter table public.master_resumes enable row level security;
alter table public.jobs enable row level security;
alter table public.tailored_resumes enable row level security;
alter table public.applications enable row level security;
alter table public.application_events enable row level security;
alter table public.oauth_connections enable row level security;
alter table public.email_messages enable row level security;
alter table public.networking_contacts enable row level security;
alter table public.networking_posts enable row level security;

-- Candidate profile grants & policies (primary key id = auth.uid())
grant select, insert, update on public.candidate_profiles to authenticated;

drop policy if exists "Users can select own profile" on public.candidate_profiles;
create policy "Users can select own profile"
  on public.candidate_profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.candidate_profiles;
create policy "Users can insert own profile"
  on public.candidate_profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.candidate_profiles;
create policy "Users can update own profile"
  on public.candidate_profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Apply uniform grants and owner-only RLS policies across user_id tables
do $$
declare
  tbl text;
  user_tables text[] := array[
    'master_resumes',
    'jobs',
    'tailored_resumes',
    'applications',
    'application_events',
    'oauth_connections',
    'email_messages',
    'networking_contacts',
    'networking_posts'
  ];
begin
  foreach tbl in array user_tables loop
    execute format(
      'grant select, insert, update, delete on public.%1$s to authenticated;',
      tbl
    );
    execute format(
      'drop policy if exists "Users can select own %1$s" on public.%1$s;',
      tbl
    );
    execute format(
      'create policy "Users can select own %1$s" on public.%1$s for select to authenticated using ((select auth.uid()) = user_id);',
      tbl
    );
    execute format(
      'drop policy if exists "Users can insert own %1$s" on public.%1$s;',
      tbl
    );
    execute format(
      'create policy "Users can insert own %1$s" on public.%1$s for insert to authenticated with check ((select auth.uid()) = user_id);',
      tbl
    );
    execute format(
      'drop policy if exists "Users can update own %1$s" on public.%1$s;',
      tbl
    );
    execute format(
      'create policy "Users can update own %1$s" on public.%1$s for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);',
      tbl
    );
    execute format(
      'drop policy if exists "Users can delete own %1$s" on public.%1$s;',
      tbl
    );
    execute format(
      'create policy "Users can delete own %1$s" on public.%1$s for delete to authenticated using ((select auth.uid()) = user_id);',
      tbl
    );
  end loop;
end $$;

-- Private Storage bucket for master and tailored PDF resumes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resumes',
  'resumes',
  false,
  10485760,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ]
)
on conflict (id) do nothing;

drop policy if exists "Users can read own resume files" on storage.objects;
create policy "Users can read own resume files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can upload own resume files" on storage.objects;
create policy "Users can upload own resume files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can update own resume files" on storage.objects;
create policy "Users can update own resume files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete own resume files" on storage.objects;
create policy "Users can delete own resume files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
