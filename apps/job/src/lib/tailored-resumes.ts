import type { JobRow } from '@/lib/job-matching'
import { buildTailoredResumePdfFile, downloadPdfFile } from '@/lib/resume-pdf'
import {
  generateTailoredResumeDraft,
  serializeTailoredContent,
  type TailoredResumeContent,
  type TailoredResumeRow,
} from '@/lib/resume-tailor'
import { deletePrivateResume, uploadPrivateResume } from '@/lib/storage'
import { requireSupabaseClient } from '@/lib/supabase'
import type { CandidateProfileForm, MasterResumeRow } from '@/types/profile.types'

/** Lists all tailored resume versions for the user, newest first. */
export async function fetchTailoredResumes(
  userId: string
): Promise<TailoredResumeRow[]> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('tailored_resumes')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

/** Generates and stores a new tailored resume version referencing a master resume and job. */
export async function createTailoredResumeVersion(params: {
  userId: string
  job: JobRow
  profile: CandidateProfileForm
  masterResume: MasterResumeRow
  existingVersionsForJob: TailoredResumeRow[]
}): Promise<TailoredResumeRow> {
  const supabase = requireSupabaseClient()
  const { content, coverLetter, keywordMatches } = generateTailoredResumeDraft({
    job: params.job,
    profile: params.profile,
    masterResume: params.masterResume,
  })

  const nextVersion =
    params.existingVersionsForJob.reduce(
      (max, item) => Math.max(max, item.version),
      0
    ) + 1

  const { data, error } = await supabase
    .from('tailored_resumes')
    .insert({
      user_id: params.userId,
      master_resume_id: params.masterResume.id,
      job_id: params.job.id,
      version: nextVersion,
      tailored_summary: content.summary,
      tailored_content: serializeTailoredContent(content),
      cover_letter: coverLetter,
      keyword_matches: keywordMatches,
      is_approved: false,
      approved_at: null,
    })
    .select('*')
    .single()

  if (error) throw error
  return data
}

/** Saves manual edits to tailored content/summary/cover letter and clears approval until re-approved. */
export async function saveTailoredResumeEdits(params: {
  userId: string
  id: string
  content: TailoredResumeContent
  coverLetter: string
}): Promise<TailoredResumeRow> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('tailored_resumes')
    .update({
      tailored_summary: params.content.summary,
      tailored_content: serializeTailoredContent(params.content),
      cover_letter: params.coverLetter,
      keyword_matches: params.content.analysis.matchedKeywords,
      is_approved: false,
      approved_at: null,
    })
    .eq('id', params.id)
    .eq('user_id', params.userId)
    .select('*')
    .single()

  if (error) throw error
  return data
}

/** Marks a tailored resume version as candidate-approved (or revokes approval). */
export async function setTailoredResumeApproval(params: {
  userId: string
  id: string
  approved: boolean
}): Promise<TailoredResumeRow> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('tailored_resumes')
    .update({
      is_approved: params.approved,
      approved_at: params.approved ? new Date().toISOString() : null,
    })
    .eq('id', params.id)
    .eq('user_id', params.userId)
    .select('*')
    .single()

  if (error) throw error
  return data
}

/** Exports an approved tailored resume as PDF, uploads it to private storage, and triggers download. */
export async function exportApprovedTailoredPdf(params: {
  userId: string
  record: TailoredResumeRow
  content: TailoredResumeContent
  job: JobRow
}): Promise<TailoredResumeRow> {
  if (!params.record.is_approved) {
    throw new Error('Approve this tailored resume before exporting the final PDF.')
  }

  const pdfFile = await buildTailoredResumePdfFile(
    params.content,
    params.job.title,
    params.job.company,
    params.record.version
  )

  const storagePath = await uploadPrivateResume(params.userId, 'tailored', pdfFile)
  downloadPdfFile(pdfFile)

  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('tailored_resumes')
    .update({ pdf_storage_path: storagePath })
    .eq('id', params.record.id)
    .eq('user_id', params.userId)
    .select('*')
    .single()

  if (error) {
    await deletePrivateResume(storagePath).catch(() => undefined)
    throw error
  }

  if (params.record.pdf_storage_path) {
    await deletePrivateResume(params.record.pdf_storage_path).catch(() => undefined)
  }

  return data
}

/** Deletes a tailored resume version and any exported private PDF object. */
export async function deleteTailoredResume(
  userId: string,
  record: TailoredResumeRow
): Promise<void> {
  const supabase = requireSupabaseClient()
  const { error } = await supabase
    .from('tailored_resumes')
    .delete()
    .eq('id', record.id)
    .eq('user_id', userId)
  if (error) throw error

  if (record.pdf_storage_path) {
    await deletePrivateResume(record.pdf_storage_path).catch(() => undefined)
  }
}
