-- Server-only RPC for gmail-callback Edge Function to store OAuth connection & tokens
-- Access is strictly revoked from public/anon/authenticated and granted only to service_role.

create or replace function public.upsert_gmail_oauth_tokens(
  p_user_id uuid,
  p_account_email text,
  p_scopes text[],
  p_expires_at timestamptz,
  p_encrypted_access_token text,
  p_encrypted_refresh_token text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_connection_id uuid;
begin
  insert into public.oauth_connections (
    user_id,
    provider,
    account_email,
    scopes,
    status,
    expires_at
  )
  values (
    p_user_id,
    'gmail',
    p_account_email,
    coalesce(p_scopes, '{}'),
    'connected',
    p_expires_at
  )
  on conflict (user_id, provider) do update
    set account_email = coalesce(excluded.account_email, public.oauth_connections.account_email),
        scopes = excluded.scopes,
        status = 'connected',
        expires_at = excluded.expires_at,
        updated_at = now()
  returning id into v_connection_id;

  insert into private.oauth_tokens (
    connection_id,
    user_id,
    encrypted_access_token,
    encrypted_refresh_token,
    updated_at
  )
  values (
    v_connection_id,
    p_user_id,
    p_encrypted_access_token,
    p_encrypted_refresh_token,
    now()
  )
  on conflict (connection_id) do update
    set encrypted_access_token = excluded.encrypted_access_token,
        encrypted_refresh_token = coalesce(
          excluded.encrypted_refresh_token,
          private.oauth_tokens.encrypted_refresh_token
        ),
        updated_at = now();

  return v_connection_id;
end;
$$;

revoke all on function public.upsert_gmail_oauth_tokens(uuid, text, text[], timestamptz, text, text)
  from public, anon, authenticated;
grant execute on function public.upsert_gmail_oauth_tokens(uuid, text, text[], timestamptz, text, text)
  to service_role;
