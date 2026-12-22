import {
  buildAutofillFields,
  buildAutofillMetadataJson,
  findExistingApplicationForJob,
  serializeScreeningAnswers,
  type ApplicationEventRow,
  type ApplicationRow,
  type ApplicationStatus,
  type ScreeningAnswerItem,
} from '@/lib/application-copilot'
import type { JobRow } from '@/lib/job-matching'
import type { TailoredResumeRow } from '@/lib/resume-tailor'
import { requireSupabaseClient } from '@/lib/supabase'
import type { Json } from '@/types/database.types'
import type { CandidateProfileForm } from '@/types/profile.types'

/** Lists all applications for the signed-in user, newest updated first. */
export async function fetchApplications(userId: string): Promise<ApplicationRow[]> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return data
}

/** Lists auditable timeline events for one application, newest first. */
export async function fetchApplicationEvents(
  userId: string,
  applicationId: string
): Promise<ApplicationEventRow[]> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('application_events')
    .select('*')
    .eq('user_id', userId)
    .eq('application_id', applicationId)
    .order('occurred_at', { ascending: false })

  if (error) throw error
  return data
}

async function appendApplicationEvent(params: {
  userId: string
  applicationId: string
  eventType: string
  source: 'candidate' | 'copilot' | 'system'
  summary: string
  metadata?: Json
}): Promise<ApplicationEventRow> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('application_events')
    .insert({
      user_id: params.userId,
      application_id: params.applicationId,
      event_type: params.eventType,
      source: params.source,
      summary: params.summary,
      metadata: params.metadata ?? {},
    })
    .select('*')
    .single()

  if (error) throw error
  return data
}

/** Creates an application draft or returns an existing duplicate match if already started. */
export async function prepareApplicationForJob(params: {
  userId: string
  job: JobRow
  tailoredResume: TailoredResumeRow | null
  profile: CandidateProfileForm
  existingApplications: ApplicationRow[]
  jobsById: Map<string, JobRow>
}): Promise<{ application: ApplicationRow; duplicateDetected: boolean }> {
  const existing = findExistingApplicationForJob(
    params.job,
    params.existingApplications,
    params.jobsById
  )
  if (existing) {
    return { application: existing, duplicateDetected: true }
  }

  const supabase = requireSupabaseClient()
  const fields = buildAutofillFields(params.profile, params.job)
  const metadata = buildAutofillMetadataJson({
    fields,
    tailoredResume: params.tailoredResume,
  })

  const { data, error } = await supabase
    .from('applications')
    .insert({
      user_id: params.userId,
      job_id: params.job.id,
      tailored_resume_id: params.tailoredResume?.id ?? null,
      status: 'draft',
      portal_url: params.job.source_url,
      screening_answers: [],
      autofill_metadata: metadata,
    })
    .select('*')
    .single()

  if (error) throw error

  await appendApplicationEvent({
    userId: params.userId,
    applicationId: data.id,
    eventType: 'prepared',
    source: 'copilot',
    summary: `Prepared application draft for ${params.job.title} at ${params.job.company}.`,
    metadata: {
      tailoredResumeId: params.tailoredResume?.id ?? null,
      tailoredResumeVersion: params.tailoredResume?.version ?? null,
    },
  })

  return { application: data, duplicateDetected: false }
}

/** Saves screening answers, portal URL, tailored resume link, and autofill fields. */
export async function saveApplicationReviewDraft(params: {
  userId: string
  application: ApplicationRow
  job: JobRow
  profile: CandidateProfileForm
  tailoredResume: TailoredResumeRow | null
  portalUrl: string
  screeningAnswers: ScreeningAnswerItem[]
  readyForReview: boolean
}): Promise<ApplicationRow> {
  const supabase = requireSupabaseClient()
  const fields = buildAutofillFields(params.profile, params.job)
  const metadata = buildAutofillMetadataJson({
    fields,
    tailoredResume: params.tailoredResume,
  })

  const nextStatus: ApplicationStatus =
    params.application.status === 'draft' || params.application.status === 'ready_for_review'
      ? params.readyForReview
        ? 'ready_for_review'
        : 'draft'
      : params.application.status

  const { data, error } = await supabase
    .from('applications')
    .update({
      tailored_resume_id: params.tailoredResume?.id ?? null,
      portal_url: params.portalUrl.trim() || params.job.source_url,
      screening_answers: serializeScreeningAnswers(params.screeningAnswers),
      autofill_metadata: metadata,
      status: nextStatus,
    })
    .eq('id', params.application.id)
    .eq('user_id', params.userId)
    .select('*')
    .single()

  if (error) throw error

  if (nextStatus !== params.application.status) {
    await appendApplicationEvent({
      userId: params.userId,
      applicationId: data.id,
      eventType: 'status_changed',
      source: 'candidate',
      summary: `Marked application as ${nextStatus.replace(/_/g, ' ')}.`,
    })
  }

  return data
}

/** Records human-in-the-loop candidate confirmation and final manual portal submission. */
export async function recordManualSubmission(params: {
  userId: string
  application: ApplicationRow
  job: JobRow
  tailoredResume: TailoredResumeRow | null
  portalUrl: string
  screeningAnswers: ScreeningAnswerItem[]
  profile: CandidateProfileForm
}): Promise<ApplicationRow> {
  const supabase = requireSupabaseClient()
  const nowIso = new Date().toISOString()
  const fields = buildAutofillFields(params.profile, params.job)
  const metadata = buildAutofillMetadataJson({
    fields,
    tailoredResume: params.tailoredResume,
  })

  const { data, error } = await supabase
    .from('applications')
    .update({
      tailored_resume_id: params.tailoredResume?.id ?? null,
      portal_url: params.portalUrl.trim() || params.job.source_url,
      screening_answers: serializeScreeningAnswers(params.screeningAnswers),
      autofill_metadata: metadata,
      status: 'submitted',
      user_confirmed_at: nowIso,
      submitted_at: nowIso,
    })
    .eq('id', params.application.id)
    .eq('user_id', params.userId)
    .select('*')
    .single()

  if (error) throw error

  await appendApplicationEvent({
    userId: params.userId,
    applicationId: data.id,
    eventType: 'submitted',
    source: 'candidate',
    summary: `Candidate confirmed and submitted application for ${params.job.title} at ${params.job.company}.`,
    metadata: {
      portalUrl: data.portal_url,
      tailoredResumeId: data.tailored_resume_id,
    },
  })

  return data
}

/** Updates post-submission application pipeline status with an auditable timeline note. */
export async function updateApplicationPipelineStatus(params: {
  userId: string
  applicationId: string
  nextStatus: ApplicationStatus
  note: string
}): Promise<ApplicationRow> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('applications')
    .update({ status: params.nextStatus })
    .eq('id', params.applicationId)
    .eq('user_id', params.userId)
    .select('*')
    .single()

  if (error) throw error

  await appendApplicationEvent({
    userId: params.userId,
    applicationId: data.id,
    eventType: 'status_changed',
    source: 'candidate',
    summary:
      params.note.trim() ||
      `Updated status to ${params.nextStatus.replace(/_/g, ' ')}.`,
  })

  return data
}

/** Deletes a draft or tracked application record owned by the user. */
export async function deleteApplication(
  userId: string,
  applicationId: string
): Promise<void> {
  const supabase = requireSupabaseClient()
  const { error } = await supabase
    .from('applications')
    .delete()
    .eq('id', applicationId)
    .eq('user_id', userId)

  if (error) throw error
}
