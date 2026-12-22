import type { ApplicationEventRow, ApplicationRow } from '@/lib/application-copilot'
import { env } from '@/lib/env'
import {
  GMAIL_SCOPES,
  encodeGmailRawMessage,
  extractEmailAddress,
} from '@/lib/gmail-mime'
import {
  classifyApplicationEmail,
  matchEmailToApplication,
  shouldAdvanceApplicationStatus,
  suggestedStatusFromClassification,
  type EmailClassification,
  type EmailMessageRow,
  type OAuthConnectionRow,
} from '@/lib/inbox-classifier'
import type { JobRow } from '@/lib/job-matching'
import { requireSupabaseClient } from '@/lib/supabase'

interface GoogleTokenClientResponse {
  access_token?: string
  expires_in?: number
  scope?: string
  error?: string
  error_description?: string
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string
            scope: string
            callback: (res: GoogleTokenClientResponse) => void
          }) => { requestAccessToken: (opts?: { prompt?: string }) => void }
        }
      }
    }
  }
}

function loadGoogleIdentityScript(): Promise<void> {
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve()
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    )
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Google OAuth script')),
        { once: true }
      )
      return
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google OAuth script'))
    document.head.appendChild(script)
  })
}

/** Requests authorized Gmail OAuth access (read + send) via Google Identity Services. */
export async function authorizeGmailAccess(): Promise<{
  accessToken: string
  expiresAt: string
  accountEmail: string | null
  scopes: string[]
}> {
  if (!env.googleClientId) {
    throw new Error(
      'Google OAuth Client ID is not configured. Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to apps/job/.env.'
    )
  }

  await loadGoogleIdentityScript()
  const oauth2 = window.google?.accounts?.oauth2
  if (!oauth2) {
    throw new Error('Google Identity Services OAuth client unavailable.')
  }

  const tokenResult = await new Promise<{
    accessToken: string
    expiresIn: number
    scopes: string[]
  }>((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: env.googleClientId,
      scope: GMAIL_SCOPES.join(' '),
      callback: (res) => {
        if (res.error || !res.access_token) {
          reject(
            new Error(res.error_description || res.error || 'Gmail authorization cancelled')
          )
          return
        }
        const grantedScopes = res.scope
          ? res.scope.split(/\s+/).filter(Boolean)
          : [...GMAIL_SCOPES]
        resolve({
          accessToken: res.access_token,
          expiresIn: res.expires_in ?? 3600,
          scopes: grantedScopes,
        })
      },
    })
    client.requestAccessToken({ prompt: 'consent' })
  })

  let accountEmail: string | null = null
  try {
    const profileRes = await fetch(
      'https://gmail.googleapis.com/gmail/v1/users/me/profile',
      {
        headers: { Authorization: `Bearer ${tokenResult.accessToken}` },
      }
    )
    if (profileRes.ok) {
      const profileJson = (await profileRes.json()) as { emailAddress?: string }
      accountEmail = profileJson.emailAddress ?? null
    }
  } catch {
    // Optional metadata lookup
  }

  const expiresAt = new Date(Date.now() + tokenResult.expiresIn * 1000).toISOString()
  return {
    accessToken: tokenResult.accessToken,
    expiresAt,
    accountEmail,
    scopes: tokenResult.scopes,
  }
}

export const authorizeGmailReadOnly = authorizeGmailAccess

/** Lists all synced/imported email communications ordered newest first. */
export async function fetchEmailMessages(userId: string): Promise<EmailMessageRow[]> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('email_messages')
    .select('*')
    .eq('user_id', userId)
    .order('received_at', { ascending: false })

  if (error) throw error
  return data
}

/** Lists recent auditable events across all applications for the unified timeline. */
export async function fetchUnifiedTimelineEvents(
  userId: string
): Promise<ApplicationEventRow[]> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('application_events')
    .select('*')
    .eq('user_id', userId)
    .order('occurred_at', { ascending: false })
    .limit(100)

  if (error) throw error
  return data
}

/** Fetches the user's Gmail OAuth connection status row (no raw tokens exposed). */
export async function fetchGmailConnection(
  userId: string
): Promise<OAuthConnectionRow | null> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('oauth_connections')
    .select('*')
    .eq('user_id', userId)
    .eq('provider', 'gmail')
    .maybeSingle()

  if (error) throw error
  return data
}

/** Saves authorized Gmail OAuth connection status metadata. */
export async function saveGmailConnectionMetadata(params: {
  userId: string
  accountEmail: string | null
  expiresAt: string
  scopes?: string[]
}): Promise<OAuthConnectionRow> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('oauth_connections')
    .upsert(
      {
        user_id: params.userId,
        provider: 'gmail',
        account_email: params.accountEmail,
        scopes: params.scopes && params.scopes.length > 0 ? params.scopes : [...GMAIL_SCOPES],
        status: 'connected',
        expires_at: params.expiresAt,
      },
      { onConflict: 'user_id,provider' }
    )
    .select('*')
    .single()

  if (error) throw error
  return data
}

/** Marks the Gmail connection as revoked. */
export async function disconnectGmailConnection(userId: string): Promise<void> {
  const supabase = requireSupabaseClient()
  const { error } = await supabase
    .from('oauth_connections')
    .update({ status: 'revoked' })
    .eq('user_id', userId)
    .eq('provider', 'gmail')

  if (error) throw error
}

/** Classifies, matches, saves an email message, and optionally advances linked application status. */
export async function ingestApplicationEmail(params: {
  userId: string
  providerMessageId: string
  sender: string
  subject: string
  snippet: string
  receivedAt: string
  applications: ApplicationRow[]
  jobsById: Map<string, JobRow>
  autoUpdateStatus: boolean
}): Promise<{
  email: EmailMessageRow
  updatedApplication: ApplicationRow | null
}> {
  const supabase = requireSupabaseClient()
  const classification = classifyApplicationEmail(
    params.sender,
    params.subject,
    params.snippet
  )
  const match = matchEmailToApplication(
    { sender: params.sender, subject: params.subject, snippet: params.snippet },
    params.applications,
    params.jobsById
  )

  const { data: emailRow, error } = await supabase
    .from('email_messages')
    .upsert(
      {
        user_id: params.userId,
        application_id: match.applicationId,
        provider_message_id: params.providerMessageId,
        sender: params.sender.trim(),
        subject: params.subject.trim(),
        snippet: params.snippet.trim() || null,
        classification,
        received_at: params.receivedAt,
      },
      { onConflict: 'user_id,provider_message_id' }
    )
    .select('*')
    .single()

  if (error) throw error

  let updatedApplication: ApplicationRow | null = null
  if (params.autoUpdateStatus && match.applicationId) {
    const linkedApp = params.applications.find((a) => a.id === match.applicationId)
    const suggested = suggestedStatusFromClassification(classification)
    if (linkedApp && shouldAdvanceApplicationStatus(linkedApp.status, suggested)) {
      const { data: updated, error: appErr } = await supabase
        .from('applications')
        .update({ status: suggested })
        .eq('id', linkedApp.id)
        .eq('user_id', params.userId)
        .select('*')
        .single()

      if (!appErr && updated) {
        updatedApplication = updated
        await supabase.from('application_events').insert({
          user_id: params.userId,
          application_id: updated.id,
          event_type: 'email_matched',
          source: 'system',
          summary: `Detected ${classification} email ("${params.subject.trim()}") and updated status to ${suggested.replace(/_/g, ' ')}.`,
          metadata: {
            emailId: emailRow.id,
            sender: params.sender.trim(),
            matchReason: match.reason,
          },
        })
      }
    }
  }

  return { email: emailRow, updatedApplication }
}

/** Fetches recent job-related messages from Gmail API using an authorized OAuth access token. */
export async function syncGmailWithAccessToken(params: {
  userId: string
  accessToken: string
  applications: ApplicationRow[]
  jobsById: Map<string, JobRow>
}): Promise<{ syncedCount: number; statusUpdatesCount: number }> {
  const query = encodeURIComponent(
    '(application OR interview OR assessment OR applied OR recruiter OR hiring) newer_than:60d -in:sent'
  )
  const listRes = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${query}&maxResults=25`,
    {
      headers: { Authorization: `Bearer ${params.accessToken}` },
    }
  )

  if (!listRes.ok) {
    throw new Error(`Gmail API returned ${listRes.status}`)
  }

  const listJson = (await listRes.json()) as {
    messages?: Array<{ id?: string }>
  }
  const messageIds = (listJson.messages ?? [])
    .map((m) => m.id)
    .filter((id): id is string => Boolean(id))

  let syncedCount = 0
  let statusUpdatesCount = 0
  let workingApps = [...params.applications]

  for (const msgId of messageIds) {
    const msgRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(msgId)}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,
      {
        headers: { Authorization: `Bearer ${params.accessToken}` },
      }
    )
    if (!msgRes.ok) continue

    const msgJson = (await msgRes.json()) as {
      id?: string
      snippet?: string
      internalDate?: string
      payload?: {
        headers?: Array<{ name?: string; value?: string }>
      }
    }
    const headers = msgJson.payload?.headers ?? []
    const getHeader = (name: string) =>
      headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value ?? ''

    const sender = getHeader('From') || 'Unknown sender'
    const subject = getHeader('Subject') || '(No subject)'
    const dateStr = getHeader('Date')
    const receivedAt = dateStr
      ? new Date(dateStr).toISOString()
      : msgJson.internalDate
        ? new Date(Number(msgJson.internalDate)).toISOString()
        : new Date().toISOString()

    const result = await ingestApplicationEmail({
      userId: params.userId,
      providerMessageId: msgId,
      sender,
      subject,
      snippet: msgJson.snippet ?? '',
      receivedAt,
      applications: workingApps,
      jobsById: params.jobsById,
      autoUpdateStatus: true,
    })

    syncedCount += 1
    if (result.updatedApplication) {
      statusUpdatesCount += 1
      workingApps = workingApps.map((a) =>
        a.id === result.updatedApplication!.id ? result.updatedApplication! : a
      )
    }
  }

  return { syncedCount, statusUpdatesCount }
}

/** Manually links or relinks an email message to an application and optionally applies its status. */
export async function linkEmailToApplication(params: {
  userId: string
  email: EmailMessageRow
  application: ApplicationRow | null
  applyStatus: boolean
}): Promise<{
  email: EmailMessageRow
  updatedApplication: ApplicationRow | null
}> {
  const supabase = requireSupabaseClient()
  const { data: updatedEmail, error } = await supabase
    .from('email_messages')
    .update({ application_id: params.application?.id ?? null })
    .eq('id', params.email.id)
    .eq('user_id', params.userId)
    .select('*')
    .single()

  if (error) throw error

  let updatedApplication: ApplicationRow | null = null
  if (params.applyStatus && params.application && params.email.classification) {
    const suggested = suggestedStatusFromClassification(
      params.email.classification as EmailClassification
    )
    if (shouldAdvanceApplicationStatus(params.application.status, suggested)) {
      const { data: updatedApp, error: appErr } = await supabase
        .from('applications')
        .update({ status: suggested })
        .eq('id', params.application.id)
        .eq('user_id', params.userId)
        .select('*')
        .single()

      if (!appErr && updatedApp) {
        updatedApplication = updatedApp
        await supabase.from('application_events').insert({
          user_id: params.userId,
          application_id: updatedApp.id,
          event_type: 'email_matched',
          source: 'candidate',
          summary: `Linked email "${params.email.subject}" and updated status to ${suggested.replace(/_/g, ' ')}.`,
        })
      }
    }
  }

  return { email: updatedEmail, updatedApplication }
}

/** Sends an email through Gmail API using an authorized OAuth token and logs it. */
export async function sendGmailMessage(params: {
  userId: string
  accessToken: string
  to: string
  subject: string
  body: string
  fromEmail?: string | null
  application?: ApplicationRow | null
}): Promise<{ messageId: string; emailRecord: EmailMessageRow }> {
  const raw = encodeGmailRawMessage({
    to: params.to,
    subject: params.subject,
    body: params.body,
    from: params.fromEmail ?? undefined,
  })

  const sendRes = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    }
  )

  const sendJson = (await sendRes.json().catch(() => ({}))) as {
    id?: string
    error?: { message?: string; code?: number }
  }

  if (!sendRes.ok) {
    if (sendRes.status === 401 || sendRes.status === 403) {
      throw new Error(
        sendJson.error?.message ||
          'Gmail send permission missing or expired. Re-authorize Gmail (Read & Send) and try again.'
      )
    }
    throw new Error(sendJson.error?.message || `Gmail send failed (${sendRes.status})`)
  }

  const recipientEmail = extractEmailAddress(params.to) || params.to.trim()
  const messageId = sendJson.id || `sent-${Date.now()}`
  const supabase = requireSupabaseClient()

  const { data: emailRecord, error } = await supabase
    .from('email_messages')
    .upsert(
      {
        user_id: params.userId,
        application_id: params.application?.id ?? null,
        provider_message_id: messageId,
        sender: `Sent to ${recipientEmail}`,
        subject: params.subject.trim(),
        snippet: params.body.trim().slice(0, 300),
        classification: 'other',
        received_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,provider_message_id' }
    )
    .select('*')
    .single()

  if (error) throw error

  if (params.application) {
    await supabase.from('application_events').insert({
      user_id: params.userId,
      application_id: params.application.id,
      event_type: 'email_sent',
      source: 'candidate',
      summary: `Sent email to ${recipientEmail} ("${params.subject.trim()}").`,
      metadata: {
        emailId: emailRecord.id,
        gmailMessageId: messageId,
        to: recipientEmail,
      },
    })
  }

  return { messageId, emailRecord }
}

/** Deletes an imported email record. */
export async function deleteEmailMessage(userId: string, emailId: string): Promise<void> {
  const supabase = requireSupabaseClient()
  const { error } = await supabase
    .from('email_messages')
    .delete()
    .eq('id', emailId)
    .eq('user_id', userId)
  if (error) throw error
}
