import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  ExternalLink,
  Plus,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  buildAutofillFields,
  findExistingApplicationForJob,
  generateScreeningAnswer,
  parseScreeningAnswers,
  PRESET_SCREENING_QUESTIONS,
  validateApplicationSubmission,
  type ApplicationEventRow,
  type ApplicationRow,
  type ApplicationStatus,
  type ScreeningAnswerItem,
} from '@/lib/application-copilot'
import {
  deleteApplication,
  fetchApplicationEvents,
  fetchApplications,
  prepareApplicationForJob,
  recordManualSubmission,
  saveApplicationReviewDraft,
  updateApplicationPipelineStatus,
} from '@/lib/applications'
import type { JobRow } from '@/lib/job-matching'
import { fetchUserJobs } from '@/lib/jobs'
import { fetchCandidateProfile } from '@/lib/profile'
import type { TailoredResumeRow } from '@/lib/resume-tailor'
import { getResumeSignedUrl } from '@/lib/storage'
import { fetchTailoredResumes } from '@/lib/tailored-resumes'
import {
  createEmptyProfile,
  type CandidateProfileForm,
} from '@/types/profile.types'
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

type CopilotTab = 'autofill' | 'screening' | 'submit'

interface ApplicationsPageProps {
  userId: string
  userEmail: string
  initialJobId: string | null
  onGoToJobs: () => void
  onGoToStudio: (jobId: string) => void
}

const PIPELINE_STATUSES: { value: ApplicationStatus; label: string }[] = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'assessment', label: 'Assessment' },
  { value: 'interviewing', label: 'Interviewing' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
]

function formatStatusLabel(status: ApplicationStatus): string {
  return status.replace(/_/g, ' ')
}

/** Module D workspace: autofill review packet, traceable screening Q&A, duplicate guard, and manual submission log. */
export function ApplicationsPage({
  userId,
  userEmail,
  initialJobId,
  onGoToJobs,
  onGoToStudio,
}: ApplicationsPageProps) {
  const [profile, setProfile] = useState<CandidateProfileForm>(() =>
    createEmptyProfile(userEmail)
  )
  const [jobs, setJobs] = useState<JobRow[]>([])
  const [tailoredResumes, setTailoredResumes] = useState<TailoredResumeRow[]>([])
  const [applications, setApplications] = useState<ApplicationRow[]>([])
  const [events, setEvents] = useState<ApplicationEventRow[]>([])
  const [selectedJobToPrepare, setSelectedJobToPrepare] = useState<string>(
    initialJobId ?? ''
  )
  const [selectedAppId, setSelectedAppId] = useState<string>('')
  const [activeTab, setActiveTab] = useState<CopilotTab>('autofill')

  // Editable review state for the selected application
  const [portalUrl, setPortalUrl] = useState('')
  const [selectedResumeId, setSelectedResumeId] = useState('')
  const [screeningAnswers, setScreeningAnswers] = useState<ScreeningAnswerItem[]>([])
  const [customQuestion, setCustomQuestion] = useState('')
  const [allowWithoutResume, setAllowWithoutResume] = useState(false)
  const [candidateConfirmed, setCandidateConfirmed] = useState(false)
  const [pipelineNote, setPipelineNote] = useState('')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  const jobsById = useMemo(
    () => new Map(jobs.map((job) => [job.id, job])),
    [jobs]
  )

  const loadAppIntoEditor = useCallback(
    (app: ApplicationRow | null, resumes: TailoredResumeRow[]) => {
      if (!app) {
        setSelectedAppId('')
        setPortalUrl('')
        setSelectedResumeId('')
        setScreeningAnswers([])
        setCandidateConfirmed(false)
        setEvents([])
        return
      }
      setSelectedAppId(app.id)
      const job = jobsById.get(app.job_id)
      setPortalUrl(app.portal_url || job?.source_url || '')
      const defaultApproved = resumes.find(
        (r) => r.job_id === app.job_id && r.is_approved
      )
      setSelectedResumeId(app.tailored_resume_id || defaultApproved?.id || '')
      setScreeningAnswers(parseScreeningAnswers(app.screening_answers))
      setCandidateConfirmed(Boolean(app.user_confirmed_at))
      setAllowWithoutResume(false)
    },
    [jobsById]
  )

  useEffect(() => {
    let active = true

    Promise.all([
      fetchCandidateProfile(userId, userEmail),
      fetchUserJobs(userId),
      fetchTailoredResumes(userId),
      fetchApplications(userId),
    ])
      .then(([loadedProfile, loadedJobs, loadedResumes, loadedApps]) => {
        if (!active) return
        setProfile(loadedProfile)
        setJobs(loadedJobs)
        setTailoredResumes(loadedResumes)
        setApplications(loadedApps)

        const targetJob =
          (initialJobId && loadedJobs.find((j) => j.id === initialJobId)) ||
          loadedJobs.find((j) => j.is_saved) ||
          loadedJobs[0]
        if (targetJob) setSelectedJobToPrepare(targetJob.id)

        const matchingApp =
          (initialJobId && loadedApps.find((a) => a.job_id === initialJobId)) ||
          loadedApps[0] ||
          null

        if (matchingApp) {
          setSelectedAppId(matchingApp.id)
          const linkedJob = loadedJobs.find((j) => j.id === matchingApp.job_id)
          setPortalUrl(matchingApp.portal_url || linkedJob?.source_url || '')
          const approvedResume = loadedResumes.find(
            (r) => r.job_id === matchingApp.job_id && r.is_approved
          )
          setSelectedResumeId(
            matchingApp.tailored_resume_id || approvedResume?.id || ''
          )
          setScreeningAnswers(parseScreeningAnswers(matchingApp.screening_answers))
          setCandidateConfirmed(Boolean(matchingApp.user_confirmed_at))
        }
      })
      .catch((err) => {
        if (!active) return
        setNotice({
          kind: 'err',
          text:
            err instanceof Error ? err.message : 'Failed to load Application Copilot',
        })
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId, userEmail, initialJobId])

  const selectedApp = useMemo(
    () => applications.find((a) => a.id === selectedAppId) ?? null,
    [applications, selectedAppId]
  )

  const selectedJob = useMemo(
    () => (selectedApp ? jobsById.get(selectedApp.job_id) ?? null : null),
    [selectedApp, jobsById]
  )

  const resumesForSelectedJob = useMemo(
    () =>
      selectedJob
        ? tailoredResumes
            .filter((r) => r.job_id === selectedJob.id)
            .sort((a, b) => b.version - a.version)
        : [],
    [tailoredResumes, selectedJob]
  )

  const attachedResume = useMemo(
    () =>
      resumesForSelectedJob.find((r) => r.id === selectedResumeId) ?? null,
    [resumesForSelectedJob, selectedResumeId]
  )

  const autofillFields = useMemo(() => {
    if (!selectedJob) return []
    return buildAutofillFields(profile, selectedJob)
  }, [profile, selectedJob])

  useEffect(() => {
    if (!selectedAppId) return
    let active = true
    fetchApplicationEvents(userId, selectedAppId)
      .then((list) => {
        if (active) setEvents(list)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [userId, selectedAppId])

  const stats = useMemo(() => {
    const ready = applications.filter((a) => a.status === 'ready_for_review').length
    const submitted = applications.filter((a) => a.status === 'submitted').length
    const activeInterview = applications.filter((a) =>
      ['assessment', 'interviewing', 'offer'].includes(a.status)
    ).length
    return {
      total: applications.length,
      ready,
      submitted,
      activeInterview,
    }
  }, [applications])

  const duplicateCandidate = useMemo(() => {
    const job = jobsById.get(selectedJobToPrepare)
    if (!job) return null
    return findExistingApplicationForJob(job, applications, jobsById)
  }, [jobsById, selectedJobToPrepare, applications])

  async function handlePrepareApplication() {
    const job = jobsById.get(selectedJobToPrepare)
    if (!job) return
    setBusy(true)
    setNotice(null)
    try {
      const approvedResume =
        tailoredResumes.find((r) => r.job_id === job.id && r.is_approved) ??
        tailoredResumes.find((r) => r.job_id === job.id) ??
        null

      const result = await prepareApplicationForJob({
        userId,
        job,
        tailoredResume: approvedResume,
        profile,
        existingApplications: applications,
        jobsById,
      })

      if (!applications.some((a) => a.id === result.application.id)) {
        setApplications((prev) => [result.application, ...prev])
      }
      loadAppIntoEditor(result.application, tailoredResumes)
      const freshEvents = await fetchApplicationEvents(userId, result.application.id)
      setEvents(freshEvents)

      setNotice({
        kind: 'ok',
        text: result.duplicateDetected
          ? `Duplicate prevented: opened your existing application for ${job.title} at ${job.company}.`
          : `Application draft prepared for ${job.title} at ${job.company}.`,
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to prepare application',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleCopyText(key: string, value: string) {
    if (!value) return
    await navigator.clipboard.writeText(value)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1500)
  }

  async function handleCopyExtensionPayload() {
    if (!selectedJob) return
    const payload = {
      job: {
        id: selectedJob.id,
        title: selectedJob.title,
        company: selectedJob.company,
        portalUrl,
      },
      fields: autofillFields.map((f) => ({
        key: f.key,
        label: f.label,
        inputType: f.inputType,
        value: f.value,
        uncertain: f.uncertain,
      })),
      screeningAnswers: screeningAnswers.map((qa) => ({
        question: qa.question,
        answer: qa.answer,
        origin: qa.origin,
        confirmed: qa.confirmed,
      })),
      tailoredResume: attachedResume
        ? {
            id: attachedResume.id,
            version: attachedResume.version,
            approved: attachedResume.is_approved,
            pdfStoragePath: attachedResume.pdf_storage_path,
          }
        : null,
    }
    await handleCopyText('extension-json', JSON.stringify(payload, null, 2))
  }

  function handleGenerateAnswer(questionText: string) {
    if (!selectedJob || !questionText.trim()) return
    const generated = generateScreeningAnswer({
      question: questionText,
      profile,
      job: selectedJob,
      tailoredResume: attachedResume,
    })
    setScreeningAnswers((prev) => [...prev, generated])
    setCustomQuestion('')
  }

  async function handleSaveDraft(readyForReview: boolean) {
    if (!selectedApp || !selectedJob) return
    setBusy(true)
    setNotice(null)
    try {
      const updated = await saveApplicationReviewDraft({
        userId,
        application: selectedApp,
        job: selectedJob,
        profile,
        tailoredResume: attachedResume,
        portalUrl,
        screeningAnswers,
        readyForReview,
      })
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      const freshEvents = await fetchApplicationEvents(userId, updated.id)
      setEvents(freshEvents)
      setNotice({
        kind: 'ok',
        text: readyForReview
          ? 'Saved and marked Ready for Review.'
          : 'Application draft saved.',
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to save draft',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleRecordSubmission() {
    if (!selectedApp || !selectedJob) return
    const validation = validateApplicationSubmission({
      candidateConfirmed,
      tailoredResume: attachedResume,
      screeningAnswers,
      allowWithoutTailoredResume: allowWithoutResume,
    })
    if (!validation.ok) {
      setNotice({ kind: 'err', text: validation.errors.join(' ') })
      return
    }

    setBusy(true)
    setNotice(null)
    try {
      const updated = await recordManualSubmission({
        userId,
        application: selectedApp,
        job: selectedJob,
        tailoredResume: attachedResume,
        portalUrl,
        screeningAnswers,
        profile,
      })
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      const freshEvents = await fetchApplicationEvents(userId, updated.id)
      setEvents(freshEvents)
      setNotice({
        kind: 'ok',
        text: `Recorded manual submission for ${selectedJob.title} at ${selectedJob.company}.`,
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to record submission',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleUpdatePipelineStatus(nextStatus: ApplicationStatus) {
    if (!selectedApp) return
    setBusy(true)
    setNotice(null)
    try {
      const updated = await updateApplicationPipelineStatus({
        userId,
        applicationId: selectedApp.id,
        nextStatus,
        note: pipelineNote,
      })
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      setPipelineNote('')
      const freshEvents = await fetchApplicationEvents(userId, updated.id)
      setEvents(freshEvents)
      setNotice({
        kind: 'ok',
        text: `Application status updated to ${formatStatusLabel(nextStatus)}.`,
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to update status',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleOpenPdf(path: string) {
    setBusy(true)
    try {
      const url = await getResumeSignedUrl(path, 300)
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not open PDF',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteApp(appId: string) {
    setBusy(true)
    setNotice(null)
    try {
      await deleteApplication(userId, appId)
      const remaining = applications.filter((a) => a.id !== appId)
      setApplications(remaining)
      loadAppIntoEditor(remaining[0] ?? null, tailoredResumes)
      setNotice({ kind: 'ok', text: 'Application removed.' })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete application',
      })
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Loading Application Copilot...
        </CardContent>
      </Card>
    )
  }

  if (jobs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Discover or Import a Job First</CardTitle>
          <CardDescription>
            Application Copilot prepares autofill fields, screening answers, and
            submission tracking for a target job.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" onClick={onGoToJobs}>
            Go to Job Discovery
          </Button>
        </CardContent>
      </Card>
    )
  }

  const submissionCheck = validateApplicationSubmission({
    candidateConfirmed,
    tailoredResume: attachedResume,
    screeningAnswers,
    allowWithoutTailoredResume: allowWithoutResume,
  })

  return (
    <div className="space-y-6">
      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Prepared</p>
            <p className="mt-1 font-mono text-2xl font-semibold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Ready for Review</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-primary">
              {stats.ready}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Submitted</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-success">
              {stats.submitted}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Interviews / Offers</p>
            <p className="mt-1 font-mono text-2xl font-semibold">
              {stats.activeInterview}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Prepare New Application */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="h-4 w-4 text-primary" />
            <span>Prepare Application Packet</span>
          </CardTitle>
          <CardDescription>
            Detects duplicate applications, attaches your approved tailored resume, and
            prepares verified autofill fields &amp; screening answers for human review.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="prepare-job">Target job</Label>
            <Select
              id="prepare-job"
              value={selectedJobToPrepare}
              onChange={(e) => setSelectedJobToPrepare(e.target.value)}
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.company} ({job.relevance_score ?? 0}% match)
                </option>
              ))}
            </Select>
          </div>

          <Button
            type="button"
            disabled={busy || !selectedJobToPrepare}
            onClick={() => void handlePrepareApplication()}
          >
            <Plus className="h-4 w-4" />
            <span>
              {duplicateCandidate ? 'Open Existing Application' : 'Prepare Application'}
            </span>
          </Button>
        </CardContent>
      </Card>

      {notice && (
        <p
          className={
            notice.kind === 'ok' ? 'text-sm text-success' : 'text-sm text-destructive'
          }
        >
          {notice.text}
        </p>
      )}

      {/* Queue + Active Review Screen */}
      {applications.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No applications prepared yet. Pick a job above and click{' '}
            <strong className="text-foreground">Prepare Application</strong>.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Application List */}
          <div className="space-y-2 lg:col-span-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Applications ({applications.length})
            </p>
            {applications.map((app) => {
              const job = jobsById.get(app.job_id)
              const active = app.id === selectedAppId
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    loadAppIntoEditor(app, tailoredResumes)
                    setNotice(null)
                  }}
                  className={cn(
                    'w-full rounded-lg border p-3.5 text-left transition-colors cursor-pointer',
                    active
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-card hover:bg-secondary/60'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-semibold">
                      {job?.title ?? 'Job'}
                    </p>
                    <Badge
                      variant={app.status === 'submitted' ? 'default' : 'outline'}
                      className={cn(
                        'shrink-0 text-[10px] capitalize',
                        app.status === 'submitted' && 'bg-success text-background'
                      )}
                    >
                      {formatStatusLabel(app.status)}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {job?.company ?? 'Company'} · {job?.location ?? 'Remote'}
                  </p>
                </button>
              )
            })}
          </div>

          {/* Active Application Review */}
          {selectedApp && selectedJob && (
            <div className="space-y-5 lg:col-span-8">
              <Card>
                <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{selectedJob.title}</CardTitle>
                      <Badge variant="outline" className="capitalize">
                        {formatStatusLabel(selectedApp.status)}
                      </Badge>
                    </div>
                    <CardDescription>
                      {selectedJob.company} · {selectedJob.location ?? 'Remote'}
                    </CardDescription>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button type="button" variant="outline" size="sm" asChild>
                      <a
                        href={portalUrl || selectedJob.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open Portal</span>
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Delete application"
                      disabled={busy}
                      onClick={() => void handleDeleteApp(selectedApp.id)}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
              </Card>

              <TabsBar
                activeTab={activeTab}
                onChange={setActiveTab}
                tabs={[
                  {
                    id: 'autofill',
                    label: 'Autofill & Document',
                    badge: autofillFields.filter((f) => f.uncertain).length,
                  },
                  {
                    id: 'screening',
                    label: 'Screening Q&A',
                    badge: screeningAnswers.length,
                  },
                  { id: 'submit', label: 'Review & Submit' },
                ]}
              />

              {activeTab === 'autofill' && (
                <div className="space-y-5">
                  {/* Resume Attachment */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        Tailored Resume Attachment
                      </CardTitle>
                      <CardDescription>
                        Attach an approved JD-specific resume from Module C before
                        uploading on the portal.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor="app-resume">Tailored resume version</Label>
                          <Select
                            id="app-resume"
                            value={selectedResumeId}
                            onChange={(e) => setSelectedResumeId(e.target.value)}
                          >
                            <option value="">None selected</option>
                            {resumesForSelectedJob.map((res) => (
                              <option key={res.id} value={res.id}>
                                v{res.version} —{' '}
                                {res.is_approved ? 'Approved' : 'Draft (unapproved)'}
                              </option>
                            ))}
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="portal-url">Application portal URL</Label>
                          <Input
                            id="portal-url"
                            type="url"
                            value={portalUrl}
                            onChange={(e) => setPortalUrl(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {attachedResume?.pdf_storage_path && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() =>
                              void handleOpenPdf(attachedResume.pdf_storage_path!)
                            }
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Open Approved PDF</span>
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => onGoToStudio(selectedJob.id)}
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>
                            {resumesForSelectedJob.length === 0
                              ? 'Create Tailored Resume in Studio'
                              : 'Manage in Resume Studio'}
                          </span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Standard Autofill Fields */}
                  <Card>
                    <CardHeader className="flex flex-row items-start justify-between gap-4">
                      <div>
                        <CardTitle className="text-base">
                          Standard Form Fields &amp; Uncertain Highlights
                        </CardTitle>
                        <CardDescription>
                          Copy fields directly or export JSON for the companion Chrome
                          extension. Amber items require manual verification.
                        </CardDescription>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleCopyExtensionPayload()}
                      >
                        {copiedKey === 'extension-json' ? (
                          <Check className="h-3.5 w-3.5 text-success" />
                        ) : (
                          <ClipboardCopy className="h-3.5 w-3.5" />
                        )}
                        <span>Copy Autofill JSON</span>
                      </Button>
                    </CardHeader>

                    <CardContent className="space-y-2.5">
                      {autofillFields.map((field) => (
                        <div
                          key={field.key}
                          className={cn(
                            'flex flex-col justify-between gap-2 rounded-lg border p-3 sm:flex-row sm:items-center',
                            field.uncertain
                              ? 'border-amber-500/40 bg-amber-500/5'
                              : 'border-border bg-background/60'
                          )}
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-xs font-medium">{field.label}</p>
                              <Badge variant="outline" className="font-mono text-[10px]">
                                {field.inputType}
                              </Badge>
                              {field.uncertain && (
                                <Badge
                                  variant="outline"
                                  className="border-amber-500/50 text-amber-400 text-[10px]"
                                >
                                  <AlertTriangle className="mr-1 h-3 w-3" />
                                  Verify
                                </Badge>
                              )}
                            </div>
                            <p className="truncate text-xs text-muted-foreground">
                              {field.value || field.reason || 'Not provided'}
                            </p>
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={!field.value}
                            onClick={() => void handleCopyText(field.key, field.value)}
                          >
                            {copiedKey === field.key ? (
                              <Check className="h-3.5 w-3.5 text-success" />
                            ) : (
                              <ClipboardCopy className="h-3.5 w-3.5" />
                            )}
                            <span>{copiedKey === field.key ? 'Copied' : 'Copy'}</span>
                          </Button>
                        </div>
                      ))}

                      <div className="flex justify-end gap-2 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() => void handleSaveDraft(false)}
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Save draft</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={busy}
                          onClick={() => void handleSaveDraft(true)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Mark Ready for Review</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeTab === 'screening' && (
                <div className="space-y-5">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        Generate Contextual Screening Answer
                      </CardTitle>
                      <CardDescription>
                        Drafts answers strictly from your verified Candidate Profile and
                        tailored resume with explicit source provenance.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {PRESET_SCREENING_QUESTIONS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleGenerateAnswer(preset)}
                            className="rounded-md border border-border bg-background/70 px-2.5 py-1 text-[11px] text-secondary-foreground hover:border-primary hover:text-foreground cursor-pointer"
                          >
                            + {preset}
                          </button>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <Input
                          value={customQuestion}
                          onChange={(e) => setCustomQuestion(e.target.value)}
                          placeholder="Paste a custom screening question from the portal..."
                        />
                        <Button
                          type="button"
                          disabled={!customQuestion.trim()}
                          onClick={() => handleGenerateAnswer(customQuestion)}
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>Draft Answer</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {screeningAnswers.length === 0 ? (
                    <Card>
                      <CardContent className="p-6 text-center text-sm text-muted-foreground">
                        No screening questions added yet. Click a preset or paste a
                        portal question above.
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {screeningAnswers.map((qa) => (
                        <Card
                          key={qa.id}
                          className={cn(
                            qa.uncertain && !qa.confirmed && 'border-amber-500/40'
                          )}
                        >
                          <CardContent className="space-y-3 p-4">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <p className="text-sm font-medium">{qa.question}</p>
                              <div className="flex items-center gap-1.5">
                                <Badge
                                  variant={
                                    qa.origin === 'verified_profile'
                                      ? 'secondary'
                                      : 'outline'
                                  }
                                  className="text-[10px]"
                                >
                                  {qa.origin === 'verified_profile'
                                    ? 'Verified Data'
                                    : 'AI-Suggested Draft'}
                                </Badge>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  disabled={!qa.answer}
                                  onClick={() => void handleCopyText(qa.id, qa.answer)}
                                >
                                  <ClipboardCopy className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>

                            <Textarea
                              rows={3}
                              value={qa.answer}
                              onChange={(e) => {
                                const next = e.target.value
                                setScreeningAnswers((prev) =>
                                  prev.map((item) =>
                                    item.id === qa.id ? { ...item, answer: next } : item
                                  )
                                )
                              }}
                              placeholder="Enter or refine your answer..."
                            />

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
                                <span>Sources:</span>
                                {qa.sourceReferences.map((src) => (
                                  <Badge
                                    key={src}
                                    variant="outline"
                                    className="text-[10px]"
                                  >
                                    {src}
                                  </Badge>
                                ))}
                              </div>

                              <div className="flex items-center gap-3">
                                <label className="flex items-center gap-1.5 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={qa.confirmed}
                                    onChange={(e) =>
                                      setScreeningAnswers((prev) =>
                                        prev.map((item) =>
                                          item.id === qa.id
                                            ? { ...item, confirmed: e.target.checked }
                                            : item
                                        )
                                      )
                                    }
                                  />
                                  <span>Confirmed</span>
                                </label>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setScreeningAnswers((prev) =>
                                      prev.filter((item) => item.id !== qa.id)
                                    )
                                  }
                                  className="text-muted-foreground hover:text-destructive cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}

                      <div className="flex justify-end">
                        <Button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSaveDraft(false)}
                        >
                          <Save className="h-4 w-4" />
                          <span>Save Screening Answers</span>
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'submit' && (
                <div className="space-y-5">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <ShieldCheck className="h-4 w-4 text-success" />
                        <span>Human-in-the-Loop Submission Gate</span>
                      </CardTitle>
                      <CardDescription>
                        Review all autofill fields, attached resume, and screening answers
                        before submitting manually on the portal.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {!attachedResume?.is_approved && (
                        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                          <input
                            type="checkbox"
                            checked={allowWithoutResume}
                            onChange={(e) => setAllowWithoutResume(e.target.checked)}
                          />
                          <span>
                            Portal does not require a tailored PDF (apply with profile
                            only)
                          </span>
                        </label>
                      )}

                      <label className="flex items-start gap-2 rounded-lg border border-border bg-background/60 p-3 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          className="mt-0.5"
                          checked={candidateConfirmed}
                          onChange={(e) => setCandidateConfirmed(e.target.checked)}
                        />
                        <span>
                          I confirm that I reviewed all fields, sensitive eligibility
                          answers, and documents, and manually submitted this application
                          on the portal.
                        </span>
                      </label>

                      {!submissionCheck.ok && (
                        <ul className="space-y-1 text-xs text-amber-400">
                          {submissionCheck.errors.map((err) => (
                            <li key={err}>• {err}</li>
                          ))}
                        </ul>
                      )}

                      <Button
                        type="button"
                        disabled={busy || !submissionCheck.ok}
                        onClick={() => void handleRecordSubmission()}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>
                          {selectedApp.status === 'submitted'
                            ? 'Submission Recorded'
                            : 'Record Submission Confirmation'}
                        </span>
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Pipeline Tracker */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        Update Application Pipeline Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Input
                        value={pipelineNote}
                        onChange={(e) => setPipelineNote(e.target.value)}
                        placeholder="Optional note (e.g., Recruiter screening scheduled for Friday)"
                      />
                      <div className="flex flex-wrap gap-2">
                        {PIPELINE_STATUSES.map((st) => (
                          <Button
                            key={st.value}
                            type="button"
                            size="sm"
                            variant={
                              selectedApp.status === st.value ? 'default' : 'outline'
                            }
                            disabled={busy}
                            onClick={() => void handleUpdatePipelineStatus(st.value)}
                          >
                            {st.label}
                          </Button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Auditable Timeline */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Clock className="h-4 w-4 text-primary" />
                        <span>Auditable Timeline ({events.length})</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                      {events.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          No timeline events recorded yet.
                        </p>
                      ) : (
                        events.map((ev) => (
                          <div
                            key={ev.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background/60 px-3 py-2 text-xs"
                          >
                            <div className="space-y-0.5">
                              <p className="font-medium">{ev.summary}</p>
                              <p className="text-[11px] text-muted-foreground">
                                {new Date(ev.occurred_at).toLocaleString()}
                              </p>
                            </div>
                            <Badge variant="outline" className="font-mono text-[10px]">
                              {ev.source}
                            </Badge>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
