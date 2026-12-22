import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Clock,
  ExternalLink,
  Inbox as InboxIcon,
  Link2,
  Mail,
  Plus,
  RefreshCw,
  Reply,
  Send,
  Sparkles,
  Trash2,
  Unplug,
} from 'lucide-react'
import type { ApplicationEventRow, ApplicationRow } from '@/lib/application-copilot'
import { fetchApplications } from '@/lib/applications'
import { isGoogleOAuthConfigured } from '@/lib/env'
import {
  GMAIL_SEND_SCOPE,
  buildApplicationEmailDraft,
  buildMailtoHref,
  extractEmailAddress,
  formatReplySubject,
} from '@/lib/gmail-mime'
import { fetchCandidateProfile } from '@/lib/profile'
import type { TailoredResumeRow } from '@/lib/resume-tailor'
import { fetchTailoredResumes } from '@/lib/tailored-resumes'
import type { CandidateProfileForm } from '@/types/profile.types'
import {
  authorizeGmailAccess,
  deleteEmailMessage,
  disconnectGmailConnection,
  fetchEmailMessages,
  fetchGmailConnection,
  fetchUnifiedTimelineEvents,
  ingestApplicationEmail,
  linkEmailToApplication,
  saveGmailConnectionMetadata,
  sendGmailMessage,
  syncGmailWithAccessToken,
} from '@/lib/inbox'
import type {
  EmailClassification,
  EmailMessageRow,
  OAuthConnectionRow,
} from '@/lib/inbox-classifier'
import type { JobRow } from '@/lib/job-matching'
import { fetchUserJobs } from '@/lib/jobs'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { TabsBar } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'

type InboxTab =
  | 'all'
  | 'interviews'
  | 'confirmations'
  | 'rejections'
  | 'unmatched'
  | 'timeline'

interface InboxPageProps {
  userId: string
}

const CLASSIFICATION_STYLE: Record<EmailClassification, string> = {
  interview: 'border-success/50 text-success',
  assessment: 'border-primary/50 text-primary',
  confirmation: 'border-border text-foreground',
  rejection: 'border-destructive/50 text-destructive',
  recruiter_reply: 'border-amber-500/50 text-amber-400',
  other: 'border-border text-muted-foreground',
}

/** Module E workspace: authorized Gmail OAuth sync, email classification, status matching, and unified timeline. */
export function InboxPage({ userId }: InboxPageProps) {
  const [messages, setMessages] = useState<EmailMessageRow[]>([])
  const [applications, setApplications] = useState<ApplicationRow[]>([])
  const [jobs, setJobs] = useState<JobRow[]>([])
  const [tailoredResumes, setTailoredResumes] = useState<TailoredResumeRow[]>([])
  const [profile, setProfile] = useState<CandidateProfileForm | null>(null)
  const [events, setEvents] = useState<ApplicationEventRow[]>([])
  const [gmailConn, setGmailConn] = useState<OAuthConnectionRow | null>(null)
  const [oauthToken, setOauthToken] = useState<string | null>(null)
  const [grantedScopes, setGrantedScopes] = useState<string[]>([])

  const [activeTab, setActiveTab] = useState<InboxTab>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [showImportForm, setShowImportForm] = useState(false)
  const [showComposeForm, setShowComposeForm] = useState(false)
  const [composeTo, setComposeTo] = useState('')
  const [composeSubject, setComposeSubject] = useState('')
  const [composeBody, setComposeBody] = useState('')
  const [composeApplicationId, setComposeApplicationId] = useState('')
  const [sender, setSender] = useState('')
  const [subject, setSubject] = useState('')
  const [snippet, setSnippet] = useState('')
  const [receivedAt, setReceivedAt] = useState('')

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  const jobsById = useMemo(
    () => new Map(jobs.map((job) => [job.id, job])),
    [jobs]
  )

  const appsById = useMemo(
    () => new Map(applications.map((app) => [app.id, app])),
    [applications]
  )

  const tailoredById = useMemo(
    () => new Map(tailoredResumes.map((tr) => [tr.id, tr])),
    [tailoredResumes]
  )

  const reloadAll = useCallback(async () => {
    const [
      loadedMessages,
      loadedApps,
      loadedJobs,
      loadedResumes,
      loadedProfile,
      loadedEvents,
      loadedConn,
    ] = await Promise.all([
      fetchEmailMessages(userId),
      fetchApplications(userId),
      fetchUserJobs(userId),
      fetchTailoredResumes(userId),
      fetchCandidateProfile(userId, ''),
      fetchUnifiedTimelineEvents(userId),
      fetchGmailConnection(userId),
    ])
    setMessages(loadedMessages)
    setApplications(loadedApps)
    setJobs(loadedJobs)
    setTailoredResumes(loadedResumes)
    setProfile(loadedProfile)
    setEvents(loadedEvents)
    setGmailConn(loadedConn)
  }, [userId])

  useEffect(() => {
    let active = true
    Promise.all([
      fetchEmailMessages(userId),
      fetchApplications(userId),
      fetchUserJobs(userId),
      fetchTailoredResumes(userId),
      fetchCandidateProfile(userId, ''),
      fetchUnifiedTimelineEvents(userId),
      fetchGmailConnection(userId),
    ])
      .then(
        ([
          loadedMessages,
          loadedApps,
          loadedJobs,
          loadedResumes,
          loadedProfile,
          loadedEvents,
          loadedConn,
        ]) => {
          if (!active) return
          setMessages(loadedMessages)
          setApplications(loadedApps)
          setJobs(loadedJobs)
          setTailoredResumes(loadedResumes)
          setProfile(loadedProfile)
          setEvents(loadedEvents)
          setGmailConn(loadedConn)
        }
      )
      .catch((err) => {
        if (!active) return
        setNotice({
          kind: 'err',
          text: err instanceof Error ? err.message : 'Failed to load Application Inbox',
        })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [userId])

  async function ensureGmailSession(requireSend = false): Promise<{
    accessToken: string
    accountEmail: string | null
  }> {
    const hasSend = grantedScopes.includes(GMAIL_SEND_SCOPE)
    if (oauthToken && (!requireSend || hasSend)) {
      return { accessToken: oauthToken, accountEmail: gmailConn?.account_email ?? null }
    }
    const auth = await authorizeGmailAccess()
    setOauthToken(auth.accessToken)
    setGrantedScopes(auth.scopes)
    const conn = await saveGmailConnectionMetadata({
      userId,
      accountEmail: auth.accountEmail,
      expiresAt: auth.expiresAt,
      scopes: auth.scopes,
    })
    setGmailConn(conn)
    return { accessToken: auth.accessToken, accountEmail: auth.accountEmail }
  }

  async function handleConnectAndSyncGmail() {
    setBusy(true)
    setNotice(null)
    try {
      const session = await ensureGmailSession(false)
      const syncResult = await syncGmailWithAccessToken({
        userId,
        accessToken: session.accessToken,
        applications,
        jobsById,
      })
      await reloadAll()
      setNotice({
        kind: 'ok',
        text: `Synced ${syncResult.syncedCount} Gmail message${syncResult.syncedCount === 1 ? '' : 's'} (${syncResult.statusUpdatesCount} application status update${syncResult.statusUpdatesCount === 1 ? '' : 's'}).`,
      })
    } catch (err) {
      setOauthToken(null)
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Gmail sync failed',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleSendEmail(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setNotice(null)
    try {
      const session = await ensureGmailSession(true)
      const linkedApp = composeApplicationId
        ? appsById.get(composeApplicationId) ?? null
        : null
      await sendGmailMessage({
        userId,
        accessToken: session.accessToken,
        to: composeTo,
        subject: composeSubject,
        body: composeBody,
        fromEmail: session.accountEmail,
        application: linkedApp,
      })
      await reloadAll()
      setNotice({
        kind: 'ok',
        text: `Email sent to ${extractEmailAddress(composeTo) || composeTo.trim()} via Gmail.`,
      })
      setComposeTo('')
      setComposeSubject('')
      setComposeBody('')
      setComposeApplicationId('')
      setShowComposeForm(false)
    } catch (err) {
      if (err instanceof Error && /permission|expired/i.test(err.message)) {
        setOauthToken(null)
        setGrantedScopes([])
      }
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to send email via Gmail',
      })
    } finally {
      setBusy(false)
    }
  }

  function handlePrefillFromApplication(targetAppId: string) {
    const app = targetAppId
      ? appsById.get(targetAppId)
      : applications[0]
    if (!app) {
      setNotice({
        kind: 'err',
        text: 'No prepared or submitted applications found to draft an email from.',
      })
      return
    }
    const job = jobsById.get(app.job_id)
    const tailored = app.tailored_resume_id
      ? tailoredById.get(app.tailored_resume_id)
      : tailoredResumes.find((tr) => tr.job_id === app.job_id)

    const draft = buildApplicationEmailDraft({
      candidateName: profile?.fullName || 'Candidate',
      candidateEmail: profile?.email || '',
      candidatePhone: profile?.phone,
      candidateLocation: profile?.location,
      headline: profile?.headline,
      jobTitle: job?.title || 'Role Application',
      company: job?.company || 'Hiring Team',
      coverLetter: tailored?.cover_letter,
      topSkills: profile?.skills,
    })

    setComposeApplicationId(app.id)
    setComposeSubject(draft.subject)
    setComposeBody(draft.body)
  }

  function handleOpenReply(msg: EmailMessageRow) {
    const replyAddr = extractEmailAddress(msg.sender)
    setComposeTo(replyAddr)
    setComposeSubject(formatReplySubject(msg.subject))
    setComposeApplicationId(msg.application_id ?? '')
    setComposeBody('')
    setShowImportForm(false)
    setShowComposeForm(true)
  }

  async function handleDisconnectGmail() {
    setBusy(true)
    setNotice(null)
    try {
      await disconnectGmailConnection(userId)
      setOauthToken(null)
      setGrantedScopes([])
      setGmailConn((prev) => (prev ? { ...prev, status: 'revoked' } : prev))
      setNotice({ kind: 'ok', text: 'Gmail connection disconnected.' })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to disconnect Gmail',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleImportEmail(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setNotice(null)
    try {
      const result = await ingestApplicationEmail({
        userId,
        providerMessageId: `manual-${Date.now()}`,
        sender,
        subject,
        snippet,
        receivedAt: receivedAt ? new Date(receivedAt).toISOString() : new Date().toISOString(),
        applications,
        jobsById,
        autoUpdateStatus: true,
      })
      await reloadAll()
      setSender('')
      setSubject('')
      setSnippet('')
      setReceivedAt('')
      setShowImportForm(false)

      const appNote = result.updatedApplication
        ? ` Matched and updated application status to "${result.updatedApplication.status.replace(/_/g, ' ')}".`
        : result.email.application_id
          ? ' Matched to existing application.'
          : ' Saved as unmatched — link it manually below if needed.'
      setNotice({
        kind: 'ok',
        text: `Classified email as "${result.email.classification ?? 'other'}".${appNote}`,
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to import email',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleLinkApplication(email: EmailMessageRow, appId: string) {
    setBusy(true)
    setNotice(null)
    try {
      const targetApp = appId ? appsById.get(appId) ?? null : null
      const result = await linkEmailToApplication({
        userId,
        email,
        application: targetApp,
        applyStatus: true,
      })
      await reloadAll()
      setNotice({
        kind: 'ok',
        text: result.updatedApplication
          ? `Linked email and updated status to "${result.updatedApplication.status.replace(/_/g, ' ')}".`
          : targetApp
            ? 'Email linked to application.'
            : 'Email unlinked.',
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to link email',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteEmail(emailId: string) {
    setBusy(true)
    try {
      await deleteEmailMessage(userId, emailId)
      setMessages((prev) => prev.filter((m) => m.id !== emailId))
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete email',
      })
    } finally {
      setBusy(false)
    }
  }

  const stats = useMemo(() => {
    const confirmations = messages.filter((m) => m.classification === 'confirmation').length
    const interviews = messages.filter(
      (m) => m.classification === 'interview' || m.classification === 'assessment'
    ).length
    const rejections = messages.filter((m) => m.classification === 'rejection').length
    const unmatched = messages.filter((m) => !m.application_id).length
    return {
      total: messages.length,
      confirmations,
      interviews,
      rejections,
      unmatched,
    }
  }, [messages])

  const filteredMessages = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return messages.filter((m) => {
      if (
        activeTab === 'interviews' &&
        m.classification !== 'interview' &&
        m.classification !== 'assessment'
      ) {
        return false
      }
      if (activeTab === 'confirmations' && m.classification !== 'confirmation') {
        return false
      }
      if (activeTab === 'rejections' && m.classification !== 'rejection') return false
      if (activeTab === 'unmatched' && m.application_id) return false
      if (q) {
        const blob = `${m.sender} ${m.subject} ${m.snippet ?? ''}`.toLowerCase()
        if (!blob.includes(q)) return false
      }
      return true
    })
  }, [messages, activeTab, searchTerm])

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Loading Centralized Application Inbox...
        </CardContent>
      </Card>
    )
  }

  const gmailConnected = gmailConn?.status === 'connected'

  return (
    <div className="space-y-6">
      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Communications</p>
            <p className="mt-1 font-mono text-2xl font-semibold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Interviews &amp; Tests</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-success">
              {stats.interviews}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Confirmations</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-primary">
              {stats.confirmations}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Rejections</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-destructive">
              {stats.rejections}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gmail OAuth Connection & Manual Import */}
      <Card>
        <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              <span>Gmail OAuth &amp; Recruiter Inbox</span>
            </CardTitle>
            <CardDescription>
              Connect Gmail with OAuth (`gmail.readonly` + `gmail.send`) to sync
              confirmations, interviews, and rejections, send replies or outreach emails,
              or log recruiter emails directly.
            </CardDescription>
          </div>
          <Badge variant={gmailConnected ? 'default' : 'outline'}>
            {gmailConnected
              ? `Connected${gmailConn?.account_email ? `: ${gmailConn.account_email}` : ''}`
              : 'Gmail Not Connected'}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              disabled={busy || !isGoogleOAuthConfigured}
              onClick={() => void handleConnectAndSyncGmail()}
            >
              <RefreshCw className={cn('h-4 w-4', busy && 'animate-spin')} />
              <span>
                {oauthToken
                  ? 'Sync Gmail Now'
                  : gmailConnected
                    ? 'Authorize & Sync Gmail'
                    : 'Connect Gmail (OAuth)'}
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => {
                setShowImportForm(false)
                setShowComposeForm((prev) => !prev)
              }}
            >
              <Send className="h-3.5 w-3.5" />
              <span>Compose / Send Email</span>
            </Button>

            {gmailConnected && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => void handleDisconnectGmail()}
              >
                <Unplug className="h-3.5 w-3.5" />
                <span>Disconnect</span>
              </Button>
            )}

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setShowComposeForm(false)
                setShowImportForm((prev) => !prev)
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log / Paste Recruiter Email</span>
            </Button>
          </div>

          {!isGoogleOAuthConfigured && (
            <p className="text-xs text-muted-foreground">
              To enable live Gmail OAuth sync, set{' '}
              <code className="text-foreground">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in{' '}
              <code className="text-foreground">apps/job/.env</code> (with{' '}
              <code className="text-foreground">http://localhost:5176</code> authorized in
              Google Cloud OAuth). You can also log emails directly anytime.
            </p>
          )}
        </CardContent>
      </Card>

      {showComposeForm && (
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Send className="h-4 w-4 text-primary" />
              <span>Compose &amp; Send Email via Gmail</span>
            </CardTitle>
            <CardDescription>
              Review the recipient, subject, and message carefully before sending from your
              authorized Gmail account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSendEmail} className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="compose-to">To (recipient email)</Label>
                <Input
                  id="compose-to"
                  type="email"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  placeholder="recruiter@company.com"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="compose-app">Link to application (optional)</Label>
                  {applications.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handlePrefillFromApplication(composeApplicationId)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Fill application cover letter</span>
                    </button>
                  )}
                </div>
                <Select
                  id="compose-app"
                  value={composeApplicationId}
                  onChange={(e) => {
                    const nextId = e.target.value
                    setComposeApplicationId(nextId)
                    if (nextId && !composeSubject.trim() && !composeBody.trim()) {
                      handlePrefillFromApplication(nextId)
                    }
                  }}
                >
                  <option value="">None (general outreach)</option>
                  {applications.map((app) => {
                    const job = jobsById.get(app.job_id)
                    return (
                      <option key={app.id} value={app.id}>
                        {job ? `${job.title} — ${job.company}` : app.id}
                      </option>
                    )
                  })}
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="compose-subject">Subject</Label>
                <Input
                  id="compose-subject"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  placeholder="Follow-up on Product Designer application"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="compose-body">Message</Label>
                <Textarea
                  id="compose-body"
                  rows={5}
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  placeholder="Hi team, sharing a quick follow-up regarding my application..."
                  required
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowComposeForm(false)}
                >
                  Cancel
                </Button>
                {composeTo.trim() && (
                  <a
                    href={buildMailtoHref({
                      to: composeTo,
                      subject: composeSubject,
                      body: composeBody,
                    })}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open in Mail App</span>
                  </a>
                )}
                <Button type="submit" disabled={busy || !isGoogleOAuthConfigured}>
                  <Send className="h-4 w-4" />
                  <span>{busy ? 'Sending...' : 'Send via Gmail'}</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showImportForm && (
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="text-base">Log Recruiter or Portal Email</CardTitle>
            <CardDescription>
              Automatically classifies the email, matches it to an existing application,
              and updates your timeline.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleImportEmail} className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="email-sender">From (sender)</Label>
                <Input
                  id="email-sender"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="talent@company.com"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email-date">Received date (optional)</Label>
                <Input
                  id="email-date"
                  type="date"
                  value={receivedAt}
                  onChange={(e) => setReceivedAt(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="email-subject">Subject</Label>
                <Input
                  id="email-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Interview invitation — Product Designer at Acme"
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="email-snippet">Email excerpt / body</Label>
                <Textarea
                  id="email-snippet"
                  rows={3}
                  value={snippet}
                  onChange={(e) => setSnippet(e.target.value)}
                  placeholder="Paste confirmation, HackerRank invite, Calendly link, or update..."
                />
              </div>
              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowImportForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={busy}>
                  <InboxIcon className="h-4 w-4" />
                  <span>Classify &amp; Match Email</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {notice && (
        <p
          className={
            notice.kind === 'ok' ? 'text-sm text-success' : 'text-sm text-destructive'
          }
        >
          {notice.text}
        </p>
      )}

      <TabsBar
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'all', label: 'All Emails', badge: stats.total },
          { id: 'interviews', label: 'Interviews & Tests', badge: stats.interviews },
          { id: 'confirmations', label: 'Confirmations', badge: stats.confirmations },
          { id: 'rejections', label: 'Rejections', badge: stats.rejections },
          { id: 'unmatched', label: 'Unmatched', badge: stats.unmatched },
          { id: 'timeline', label: 'Unified Timeline', badge: events.length },
        ]}
        rightSlot={
          activeTab !== 'timeline' && (
            <Input
              className="h-8 w-56 text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search sender or subject..."
            />
          )
        }
      />

      {activeTab === 'timeline' ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4 text-primary" />
              <span>Unified Application Timeline</span>
            </CardTitle>
            <CardDescription>
              Combined audit trail across Application Copilot actions and matched email
              updates.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No application timeline events recorded yet.
              </p>
            ) : (
              events.map((ev) => {
                const app = appsById.get(ev.application_id)
                const job = app ? jobsById.get(app.job_id) : undefined
                return (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background/60 p-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <p className="font-medium text-foreground">{ev.summary}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {job ? `${job.title} · ${job.company} — ` : ''}
                        {new Date(ev.occurred_at).toLocaleString()}
                      </p>
                    </div>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {ev.source}
                    </Badge>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      ) : filteredMessages.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            {messages.length === 0
              ? 'No recruiter or application emails synced yet. Connect Gmail or log an email above.'
              : 'No emails match this filter.'}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredMessages.map((msg) => {
            const classification = (msg.classification ?? 'other') as EmailClassification
            const linkedApp = msg.application_id
              ? appsById.get(msg.application_id)
              : undefined
            const linkedJob = linkedApp ? jobsById.get(linkedApp.job_id) : undefined

            return (
              <Card key={msg.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className={cn(
                            'capitalize text-[11px]',
                            CLASSIFICATION_STYLE[classification]
                          )}
                        >
                          {classification.replace(/_/g, ' ')}
                        </Badge>
                        {linkedJob && (
                          <Badge variant="secondary" className="text-[11px]">
                            <Link2 className="mr-1 h-3 w-3" />
                            {linkedJob.title} — {linkedJob.company}
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold">{msg.subject}</h3>
                      <p className="text-xs text-muted-foreground">
                        From: {msg.sender} ·{' '}
                        {new Date(msg.received_at).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Select
                        aria-label="Link email to application"
                        className="h-8 w-52 text-xs"
                        value={msg.application_id ?? ''}
                        disabled={busy}
                        onChange={(e) => void handleLinkApplication(msg, e.target.value)}
                      >
                        <option value="">Unmatched (select application)</option>
                        {applications.map((app) => {
                          const job = jobsById.get(app.job_id)
                          return (
                            <option key={app.id} value={app.id}>
                              {job ? `${job.title} — ${job.company}` : app.id}
                            </option>
                          )
                        })}
                      </Select>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy || !isGoogleOAuthConfigured || msg.sender.startsWith('Sent to ')}
                        onClick={() => handleOpenReply(msg)}
                      >
                        <Reply className="h-3.5 w-3.5" />
                        <span>Reply</span>
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Delete email"
                        disabled={busy}
                        onClick={() => void handleDeleteEmail(msg.id)}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  </div>

                  {msg.snippet && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {msg.snippet}
                    </p>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
