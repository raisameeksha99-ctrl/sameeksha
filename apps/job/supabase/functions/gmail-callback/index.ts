import { createClient } from '@supabase/supabase-js'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

async function encryptTokenIfConfigured(rawToken: string): Promise<string> {
  const secret = Deno.env.get('TOKEN_ENCRYPTION_KEY')?.trim()
  if (!secret) {
    return rawToken
  }

  const keyBytes = new TextEncoder().encode(secret.padEnd(32, '0').slice(0, 32))
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'AES-GCM' },
    false,
    ['encrypt']
  )
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    cryptoKey,
    new TextEncoder().encode(rawToken)
  )

  const encodeB64 = (buf: Uint8Array) =>
    btoa(String.fromCharCode(...buf))
  return `v1:${encodeB64(iv)}:${encodeB64(new Uint8Array(encrypted))}`
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  // Handle browser redirect from Google OAuth by forwarding code/error back to the web app
  if (req.method === 'GET') {
    const reqUrl = new URL(req.url)
    const appRedirect =
      Deno.env.get('APP_REDIRECT_URL')?.trim() || 'http://localhost:5176/'
    const target = new URL(appRedirect)

    const code = reqUrl.searchParams.get('code')
    const error = reqUrl.searchParams.get('error')
    const state = reqUrl.searchParams.get('state')

    if (code) target.searchParams.set('gmail_code', code)
    if (error) target.searchParams.set('gmail_error', error)
    if (state) target.searchParams.set('gmail_state', state)

    return Response.redirect(target.toString(), 302)
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const googleClientId = Deno.env.get('GOOGLE_CLIENT_ID')
    const googleClientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET')

    if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
      return jsonResponse({ error: 'Supabase server environment is incomplete.' }, 500)
    }
    if (!googleClientId || !googleClientSecret) {
      return jsonResponse(
        { error: 'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET secrets must be set.' },
        500
      )
    }

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return jsonResponse({ error: 'Missing Authorization header' }, 401)
    }

    // Verify caller identity using the incoming Supabase JWT
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser()

    if (userError || !user) {
      return jsonResponse({ error: 'Unauthorized' }, 401)
    }

    const body = (await req.json()) as {
      code?: string
      redirectUri?: string
    }
    const code = body.code?.trim()
    const redirectUri =
      body.redirectUri?.trim() || Deno.env.get('GOOGLE_REDIRECT_URI')?.trim()

    if (!code) {
      return jsonResponse({ error: 'Missing OAuth authorization code' }, 400)
    }
    if (!redirectUri) {
      return jsonResponse({ error: 'Missing redirectUri' }, 400)
    }

    // Exchange authorization code for Google OAuth tokens
    const tokenParams = new URLSearchParams({
      code,
      client_id: googleClientId,
      client_secret: googleClientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    })

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: tokenParams.toString(),
    })

    const tokenPayload = (await tokenRes.json()) as {
      access_token?: string
      refresh_token?: string
      expires_in?: number
      scope?: string
      error?: string
      error_description?: string
    }

    if (!tokenRes.ok || !tokenPayload.access_token) {
      return jsonResponse(
        {
          error:
            tokenPayload.error_description ||
            tokenPayload.error ||
            'Failed to exchange Google OAuth code',
        },
        400
      )
    }

    // Look up connected Gmail account email
    let accountEmail: string | null = null
    const profileRes = await fetch(
      'https://gmail.googleapis.com/gmail/v1/users/me/profile',
      {
        headers: { Authorization: `Bearer ${tokenPayload.access_token}` },
      }
    )
    if (profileRes.ok) {
      const profileJson = (await profileRes.json()) as { emailAddress?: string }
      accountEmail = profileJson.emailAddress ?? null
    }

    const expiresAt = new Date(
      Date.now() + (tokenPayload.expires_in ?? 3600) * 1000
    ).toISOString()
    const scopes = tokenPayload.scope
      ? tokenPayload.scope.split(/\s+/).filter(Boolean)
      : [
          'https://www.googleapis.com/auth/gmail.readonly',
          'https://www.googleapis.com/auth/gmail.send',
        ]

    const encryptedAccess = await encryptTokenIfConfigured(tokenPayload.access_token)
    const encryptedRefresh = tokenPayload.refresh_token
      ? await encryptTokenIfConfigured(tokenPayload.refresh_token)
      : null

    const adminClient = createClient(supabaseUrl, serviceRoleKey)
    const { data: connectionId, error: rpcError } = await adminClient.rpc(
      'upsert_gmail_oauth_tokens',
      {
        p_user_id: user.id,
        p_account_email: accountEmail,
        p_scopes: scopes,
        p_expires_at: expiresAt,
        p_encrypted_access_token: encryptedAccess,
        p_encrypted_refresh_token: encryptedRefresh,
      }
    )

    if (rpcError) {
      return jsonResponse({ error: rpcError.message }, 500)
    }

    return jsonResponse({
      connected: true,
      connectionId,
      accountEmail,
      scopes,
      expiresAt,
    })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Unexpected server error' },
      500
    )
  }
})
