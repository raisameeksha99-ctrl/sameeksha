import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Save,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import type { JobRow } from '@/lib/job-matching'
import { fetchUserJobs } from '@/lib/jobs'
import { fetchCandidateProfile, fetchMasterResumes } from '@/lib/profile'
import {
  analyzeJobRequirements,
  parseTailoredContent,
  type TailoredResumeContent,
  type TailoredResumeRow,
} from '@/lib/resume-tailor'
import { getResumeSignedUrl } from '@/lib/storage'
import {
  createTailoredResumeVersion,
  deleteTailoredResume,
  exportApprovedTailoredPdf,
  fetchTailoredResumes,
  saveTailoredResumeEdits,
  setTailoredResumeApproval,
} from '@/lib/tailored-resumes'
import {
  createEmptyProfile,
  type CandidateProfileForm,
  type MasterResumeRow,
} from '@/types/profile.types'
import { ResumePreviewPane } from '@/components/resume-studio/ResumePreviewPane'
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

type StudioTab = 'resume' | 'cover-letter' | 'preview'

interface ResumeStudioPageProps {
  userId: string
  userEmail: string
  initialJobId: string | null
  onGoToProfile: () => void
  onGoToJobs: () => void
  onPrepareApplication: (jobId: string) => void
}

function reorderList<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

/** Module C workspace: JD analysis, tailored resume/cover letter generation, editing, approval, and PDF export. */
export function ResumeStudioPage({
  userId,
  userEmail,
  initialJobId,
  onGoToProfile,
  onGoToJobs,
  onPrepareApplication,
}: ResumeStudioPageProps) {
  const [profile, setProfile] = useState<CandidateProfileForm>(() =>
    createEmptyProfile(userEmail)
  )
  const [masterResumes, setMasterResumes] = useState<MasterResumeRow[]>([])
  const [jobs, setJobs] = useState<JobRow[]>([])
  const [tailoredList, setTailoredList] = useState<TailoredResumeRow[]>([])
  const [selectedJobId, setSelectedJobId] = useState<string>(initialJobId ?? '')
  const [selectedMasterId, setSelectedMasterId] = useState<string>('')
  const [selectedVersionId, setSelectedVersionId] = useState<string>('')
  const [draftContent, setDraftContent] = useState<TailoredResumeContent | null>(null)
  const [draftCoverLetter, setDraftCoverLetter] = useState('')
  const [hasUnsavedEdits, setHasUnsavedEdits] = useState(false)
  const [activeTab, setActiveTab] = useState<StudioTab>('resume')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  useEffect(() => {
    let active = true

    Promise.all([
      fetchCandidateProfile(userId, userEmail),
      fetchMasterResumes(userId),
      fetchUserJobs(userId),
      fetchTailoredResumes(userId),
    ])
      .then(([loadedProfile, loadedMasters, loadedJobs, loadedTailored]) => {
        if (!active) return
        setProfile(loadedProfile)
        setMasterResumes(loadedMasters)
        setJobs(loadedJobs)
        setTailoredList(loadedTailored)

        const defaultMaster =
          loadedMasters.find((m) => m.is_default) ?? loadedMasters[0]
        if (defaultMaster) setSelectedMasterId(defaultMaster.id)

        const preferredJob =
          (initialJobId && loadedJobs.find((j) => j.id === initialJobId)) ||
          loadedJobs.find((j) => j.is_saved) ||
          loadedJobs[0]
        if (preferredJob) {
          setSelectedJobId(preferredJob.id)
          const firstForJob = loadedTailored.find((t) => t.job_id === preferredJob.id)
          if (firstForJob) {
            setSelectedVersionId(firstForJob.id)
            setDraftContent(
              parseTailoredContent(
                firstForJob.tailored_content,
                firstForJob.tailored_summary ?? ''
              )
            )
            setDraftCoverLetter(firstForJob.cover_letter ?? '')
          }
        }
      })
      .catch((err) => {
        if (!active) return
        setNotice({
          kind: 'err',
          text: err instanceof Error ? err.message : 'Failed to load AI Resume Studio',
        })
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId, userEmail, initialJobId])

  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId]
  )

  const selectedMaster = useMemo(
    () => masterResumes.find((m) => m.id === selectedMasterId) ?? masterResumes[0] ?? null,
    [masterResumes, selectedMasterId]
  )

  const versionsForJob = useMemo(
    () =>
      tailoredList
        .filter((t) => t.job_id === selectedJobId)
        .sort((a, b) => b.version - a.version),
    [tailoredList, selectedJobId]
  )

  const activeRecord = useMemo(
    () => versionsForJob.find((v) => v.id === selectedVersionId) ?? versionsForJob[0] ?? null,
    [versionsForJob, selectedVersionId]
  )

  const liveAnalysis = useMemo(() => {
    if (!selectedJob || !selectedMaster) return null
    return analyzeJobRequirements(selectedJob, profile, selectedMaster)
  }, [selectedJob, selectedMaster, profile])

  function loadRecordIntoEditor(record: TailoredResumeRow | null) {
    if (!record) {
      setSelectedVersionId('')
      setDraftContent(null)
      setDraftCoverLetter('')
      setHasUnsavedEdits(false)
      return
    }
    setSelectedVersionId(record.id)
    setDraftContent(
      parseTailoredContent(record.tailored_content, record.tailored_summary ?? '')
    )
    setDraftCoverLetter(record.cover_letter ?? '')
    setHasUnsavedEdits(false)
  }

  function handleJobChange(jobId: string) {
    setSelectedJobId(jobId)
    const nextVersions = tailoredList
      .filter((t) => t.job_id === jobId)
      .sort((a, b) => b.version - a.version)
    loadRecordIntoEditor(nextVersions[0] ?? null)
    setNotice(null)
  }

  async function handleGenerateVersion() {
    if (!selectedJob || !selectedMaster) return
    setBusy(true)
    setNotice(null)
    try {
      const created = await createTailoredResumeVersion({
        userId,
        job: selectedJob,
        profile,
        masterResume: selectedMaster,
        existingVersionsForJob: versionsForJob,
      })
      setTailoredList((prev) => [created, ...prev])
      loadRecordIntoEditor(created)
      setNotice({
        kind: 'ok',
        text: `Generated v${created.version} for ${selectedJob.title}. Review edits and approve before PDF export.`,
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to generate tailored resume',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleSaveEdits() {
    if (!activeRecord || !draftContent) return
    setBusy(true)
    setNotice(null)
    try {
      const updated = await saveTailoredResumeEdits({
        userId,
        id: activeRecord.id,
        content: draftContent,
        coverLetter: draftCoverLetter,
      })
      setTailoredList((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      setHasUnsavedEdits(false)
      setNotice({
        kind: 'ok',
        text: 'Edits saved. Click "Approve for use" when ready to export PDF.',
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to save edits',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleToggleApproval() {
    if (!activeRecord || !draftContent) return
    setBusy(true)
    setNotice(null)
    try {
      let target = activeRecord
      if (hasUnsavedEdits) {
        target = await saveTailoredResumeEdits({
          userId,
          id: activeRecord.id,
          content: draftContent,
          coverLetter: draftCoverLetter,
        })
      }
      const updated = await setTailoredResumeApproval({
        userId,
        id: target.id,
        approved: !activeRecord.is_approved,
      })
      setTailoredList((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      setHasUnsavedEdits(false)
      setNotice({
        kind: 'ok',
        text: updated.is_approved
          ? `v${updated.version} approved. You can now export the final PDF.`
          : `Approval revoked on v${updated.version}.`,
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to update approval',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleExportPdf() {
    if (!activeRecord || !draftContent || !selectedJob) return
    setBusy(true)
    setNotice(null)
    try {
      const updated = await exportApprovedTailoredPdf({
        userId,
        record: activeRecord,
        content: draftContent,
        job: selectedJob,
      })
      setTailoredList((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      setNotice({
        kind: 'ok',
        text: 'PDF downloaded and saved to private storage.',
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'PDF export failed',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleOpenStoredPdf(path: string) {
    setBusy(true)
    try {
      const signedUrl = await getResumeSignedUrl(path, 300)
      window.open(signedUrl, '_blank', 'noopener,noreferrer')
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to open exported PDF',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteVersion() {
    if (!activeRecord) return
    setBusy(true)
    setNotice(null)
    try {
      await deleteTailoredResume(userId, activeRecord)
      const remaining = tailoredList.filter((t) => t.id !== activeRecord.id)
      setTailoredList(remaining)
      const nextForJob = remaining
        .filter((t) => t.job_id === selectedJobId)
        .sort((a, b) => b.version - a.version)
      loadRecordIntoEditor(nextForJob[0] ?? null)
      setNotice({ kind: 'ok', text: `Deleted v${activeRecord.version}.` })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete version',
      })
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Loading AI Resume Studio...
        </CardContent>
      </Card>
    )
  }

  if (masterResumes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Upload a Master Resume First</CardTitle>
          <CardDescription>
            Every tailored resume must reference an original master resume from your
            Candidate Profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" onClick={onGoToProfile}>
            Go to Candidate Profile
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (jobs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Discover or Add a Target Job First</CardTitle>
          <CardDescription>
            AI Resume Studio tailors your resume specifically for an individual job
            description.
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

  return (
    <div className="space-y-6">
      {/* Target Job, Master Resume & Version Controls */}
      <Card>
        <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <span>JD-Specific Resume Tailoring</span>
            </CardTitle>
            <CardDescription>
              Reorders verified skills and experience for each job without fabricating
              qualifications.
            </CardDescription>
          </div>
          <Button
            type="button"
            disabled={busy || !selectedJob || !selectedMaster}
            onClick={() => void handleGenerateVersion()}
          >
            <Sparkles className="h-4 w-4" />
            <span>{busy ? 'Working...' : 'Generate New Version'}</span>
          </Button>
        </CardHeader>

        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="studio-job">Target job</Label>
            <Select
              id="studio-job"
              value={selectedJobId}
              onChange={(e) => handleJobChange(e.target.value)}
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.company} ({job.relevance_score ?? 0}% match)
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="studio-master">Master resume source</Label>
            <Select
              id="studio-master"
              value={selectedMasterId}
              onChange={(e) => setSelectedMasterId(e.target.value)}
            >
              {masterResumes.map((master) => (
                <option key={master.id} value={master.id}>
                  {master.title} (v{master.version})
                </option>
              ))}
            </Select>
          </div>

          {versionsForJob.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 sm:col-span-3">
              <div className="flex flex-wrap items-center gap-2">
                <Label htmlFor="studio-version" className="text-xs text-muted-foreground">
                  Version history:
                </Label>
                <Select
                  id="studio-version"
                  className="h-8 w-44 text-xs"
                  value={activeRecord?.id ?? ''}
                  onChange={(e) => {
                    const found = versionsForJob.find((v) => v.id === e.target.value)
                    loadRecordIntoEditor(found ?? null)
                  }}
                >
                  {versionsForJob.map((ver) => (
                    <option key={ver.id} value={ver.id}>
                      v{ver.version} — {ver.is_approved ? 'Approved' : 'Draft'}
                    </option>
                  ))}
                </Select>

                {activeRecord && (
                  <Badge
                    variant={activeRecord.is_approved ? 'default' : 'outline'}
                    className={
                      activeRecord.is_approved
                        ? 'bg-success text-background'
                        : 'text-muted-foreground'
                    }
                  >
                    {activeRecord.is_approved ? 'Approved for use' : 'Draft — needs approval'}
                  </Badge>
                )}
              </div>

              {activeRecord && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() => void handleDeleteVersion()}
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Delete v{activeRecord.version}</span>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* JD Requirement Analysis Card */}
      {liveAnalysis && selectedJob && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">
                JD Alignment — {selectedJob.title}
              </CardTitle>
              <Badge variant="secondary" className="font-mono">
                {liveAnalysis.matchScore}% profile match
              </Badge>
            </div>
            <CardDescription>{liveAnalysis.provenanceNotes.join(' · ')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="space-y-1.5">
              <p className="font-medium text-success">
                Verified Keywords Included ({liveAnalysis.matchedKeywords.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {liveAnalysis.matchedKeywords.length > 0 ? (
                  liveAnalysis.matchedKeywords.map((kw) => (
                    <Badge
                      key={kw}
                      variant="secondary"
                      className="border border-success/40 text-success"
                    >
                      {kw}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground">
                    No direct keyword overlap detected yet — review your profile skills.
                  </span>
                )}
              </div>
            </div>

            {liveAnalysis.gapKeywords.length > 0 && (
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 font-medium text-muted-foreground">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>
                    Missing from Profile ({liveAnalysis.gapKeywords.length} — not added to
                    avoid fabrication)
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {liveAnalysis.gapKeywords.map((kw) => (
                    <Badge key={kw} variant="outline" className="text-muted-foreground">
                      {kw}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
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

      {!activeRecord || !draftContent ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No tailored resume generated for this job yet. Click{' '}
            <strong className="text-foreground">Generate New Version</strong> above to
            create one.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {/* Approval & Export Bar */}
          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy || !hasUnsavedEdits}
                  onClick={() => void handleSaveEdits()}
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{hasUnsavedEdits ? 'Save edits' : 'Saved'}</span>
                </Button>

                <Button
                  type="button"
                  variant={activeRecord.is_approved ? 'secondary' : 'default'}
                  size="sm"
                  disabled={busy}
                  onClick={() => void handleToggleApproval()}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {activeRecord.is_approved ? 'Revoke approval' : 'Approve for use'}
                  </span>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeRecord.pdf_storage_path && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() =>
                      void handleOpenStoredPdf(activeRecord.pdf_storage_path!)
                    }
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open saved PDF</span>
                  </Button>
                )}

                <Button
                  type="button"
                  size="sm"
                  disabled={busy || !activeRecord.is_approved || hasUnsavedEdits}
                  onClick={() => void handleExportPdf()}
                  title={
                    !activeRecord.is_approved
                      ? 'Approve this tailored resume before exporting PDF'
                      : 'Generate and download 1-page A4 PDF'
                  }
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export 1-Page PDF</span>
                </Button>

                {selectedJob && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={busy || !activeRecord.is_approved}
                    onClick={() => onPrepareApplication(selectedJob.id)}
                    title={
                      !activeRecord.is_approved
                        ? 'Approve this tailored resume before preparing application'
                        : 'Open in Application Copilot'
                    }
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Prepare Application</span>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <TabsBar
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={[
              { id: 'resume', label: 'Tailored Resume Editor' },
              { id: 'cover-letter', label: 'Cover Letter' },
              { id: 'preview', label: 'PDF Preview' },
            ]}
          />

          {activeTab === 'resume' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Tailored Headline & Summary</CardTitle>
                  <CardDescription>
                    Grounded in your verified profile. Edit any wording before approving.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="tailored-headline">Headline</Label>
                    <Input
                      id="tailored-headline"
                      value={draftContent.headline}
                      onChange={(e) => {
                        setDraftContent((prev) =>
                          prev ? { ...prev, headline: e.target.value } : prev
                        )
                        setHasUnsavedEdits(true)
                      }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tailored-summary">Professional summary</Label>
                    <Textarea
                      id="tailored-summary"
                      rows={4}
                      value={draftContent.summary}
                      onChange={(e) => {
                        setDraftContent((prev) =>
                          prev ? { ...prev, summary: e.target.value } : prev
                        )
                        setHasUnsavedEdits(true)
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Prioritized Skills ({draftContent.skills.length})
                  </CardTitle>
                  <CardDescription>
                    JD-matched skills are placed first. Reorder priority with arrows or
                    remove less-relevant items to keep the 1-page resume sharp.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {draftContent.skills.map((skill, index) => (
                      <div
                        key={`${skill}-${index}`}
                        className="inline-flex items-center gap-1 rounded-md border border-border bg-background/70 px-2.5 py-1 text-xs"
                      >
                        <span className="font-medium text-foreground">{skill}</span>
                        <button
                          type="button"
                          aria-label={`Move ${skill} earlier`}
                          disabled={index === 0}
                          onClick={() => {
                            setDraftContent((prev) =>
                              prev
                                ? { ...prev, skills: reorderList(prev.skills, index, -1) }
                                : prev
                            )
                            setHasUnsavedEdits(true)
                          }}
                          className="rounded p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Move ${skill} later`}
                          disabled={index === draftContent.skills.length - 1}
                          onClick={() => {
                            setDraftContent((prev) =>
                              prev
                                ? { ...prev, skills: reorderList(prev.skills, index, 1) }
                                : prev
                            )
                            setHasUnsavedEdits(true)
                          }}
                          className="rounded p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${skill}`}
                          onClick={() => {
                            setDraftContent((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    skills: prev.skills.filter((_, i) => i !== index),
                                  }
                                : prev
                            )
                            setHasUnsavedEdits(true)
                          }}
                          className="rounded p-0.5 text-muted-foreground hover:text-destructive cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Tailored Experience Order & Highlights
                  </CardTitle>
                  <CardDescription>
                    Most relevant roles are ordered first; refine bullet wording without
                    adding unverified claims.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {draftContent.experience.map((exp, index) => (
                    <div
                      key={exp.id}
                      className="space-y-2 rounded-lg border border-border bg-background/60 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold">
                          {[exp.role, exp.company].filter(Boolean).join(' — ')}
                        </p>
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Move role up"
                            disabled={index === 0}
                            onClick={() => {
                              setDraftContent((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      experience: reorderList(prev.experience, index, -1),
                                    }
                                  : prev
                              )
                              setHasUnsavedEdits(true)
                            }}
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Move role down"
                            disabled={index === draftContent.experience.length - 1}
                            onClick={() => {
                              setDraftContent((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      experience: reorderList(prev.experience, index, 1),
                                    }
                                  : prev
                              )
                              setHasUnsavedEdits(true)
                            }}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      <Textarea
                        rows={3}
                        value={exp.highlights}
                        onChange={(e) => {
                          const nextVal = e.target.value
                          setDraftContent((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  experience: prev.experience.map((item) =>
                                    item.id === exp.id
                                      ? { ...item, highlights: nextVal }
                                      : item
                                  ),
                                }
                              : prev
                          )
                          setHasUnsavedEdits(true)
                        }}
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'cover-letter' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Cover Letter Draft</CardTitle>
                <CardDescription>
                  Tailored to {selectedJob?.title} at {selectedJob?.company}.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  rows={12}
                  value={draftCoverLetter}
                  onChange={(e) => {
                    setDraftCoverLetter(e.target.value)
                    setHasUnsavedEdits(true)
                  }}
                />
              </CardContent>
            </Card>
          )}

          {activeTab === 'preview' && (
            <ResumePreviewPane
              content={draftContent}
              coverLetter={draftCoverLetter}
              jobTitle={selectedJob?.title ?? ''}
              company={selectedJob?.company ?? ''}
              version={activeRecord.version}
            />
          )}
        </div>
      )}
    </div>
  )
}
