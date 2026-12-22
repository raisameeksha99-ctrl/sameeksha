import { requireSupabaseClient } from '@/lib/supabase'
import { deletePrivateResume, uploadPrivateResume } from '@/lib/storage'
import type { Database, Json } from '@/types/database.types'
import {
  createEmptyProfile,
  isJsonObject,
  jsonBool,
  jsonString,
  parseJsonArray,
  parseStringArray,
  type CandidateProfileForm,
  type MasterResumeRow,
  type WorkMode,
} from '@/types/profile.types'

type ProfileRow = Database['public']['Tables']['candidate_profiles']['Row']

const VALID_WORK_MODES: WorkMode[] = ['remote', 'hybrid', 'onsite']

function rowToForm(row: ProfileRow): CandidateProfileForm {
  const prefsRaw = isJsonObject(row.employment_preferences) ? row.employment_preferences : {}
  const workModes = parseStringArray(prefsRaw.workModes).filter((m): m is WorkMode =>
    VALID_WORK_MODES.includes(m as WorkMode)
  )

  return {
    fullName: row.full_name,
    email: row.email,
    phone: row.phone ?? '',
    location: row.location ?? '',
    headline: row.headline ?? '',
    summary: row.summary ?? '',
    currentSalary: row.current_salary !== null ? String(row.current_salary) : '',
    expectedSalary: row.expected_salary !== null ? String(row.expected_salary) : '',
    salaryCurrency: row.salary_currency || 'INR',
    noticePeriodDays: row.notice_period_days !== null ? String(row.notice_period_days) : '',
    availableFrom: row.available_from ?? '',
    workAuthorization: row.work_authorization ?? '',
    skills: row.skills ?? [],
    preferences: {
      targetRoles: parseStringArray(prefsRaw.targetRoles),
      preferredLocations: parseStringArray(prefsRaw.preferredLocations),
      workModes: workModes.length > 0 ? workModes : ['remote', 'hybrid'],
      employmentTypes: parseStringArray(prefsRaw.employmentTypes),
    },
    experience: parseJsonArray(row.experience, (raw, idx) => ({
      id: jsonString(raw, 'id') || `exp-${idx}`,
      company: jsonString(raw, 'company'),
      role: jsonString(raw, 'role'),
      location: jsonString(raw, 'location'),
      startDate: jsonString(raw, 'startDate'),
      endDate: jsonString(raw, 'endDate'),
      current: jsonBool(raw, 'current'),
      highlights: jsonString(raw, 'highlights'),
    })),
    education: parseJsonArray(row.education, (raw, idx) => ({
      id: jsonString(raw, 'id') || `edu-${idx}`,
      institution: jsonString(raw, 'institution'),
      degree: jsonString(raw, 'degree'),
      field: jsonString(raw, 'field'),
      startYear: jsonString(raw, 'startYear'),
      endYear: jsonString(raw, 'endYear'),
      grade: jsonString(raw, 'grade'),
    })),
    projects: parseJsonArray(row.projects, (raw, idx) => ({
      id: jsonString(raw, 'id') || `proj-${idx}`,
      name: jsonString(raw, 'name'),
      role: jsonString(raw, 'role'),
      url: jsonString(raw, 'url'),
      summary: jsonString(raw, 'summary'),
    })),
    certifications: parseJsonArray(row.certifications, (raw, idx) => ({
      id: jsonString(raw, 'id') || `cert-${idx}`,
      name: jsonString(raw, 'name'),
      issuer: jsonString(raw, 'issuer'),
      year: jsonString(raw, 'year'),
      url: jsonString(raw, 'url'),
    })),
    achievements: parseJsonArray(row.achievements, (raw, idx) => ({
      id: jsonString(raw, 'id') || `ach-${idx}`,
      title: jsonString(raw, 'title'),
      detail: jsonString(raw, 'detail'),
      year: jsonString(raw, 'year'),
    })),
  }
}

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : null
}

function toJsonArray<T extends object>(items: T[]): Json {
  return items.map((item) => ({ ...item }) as unknown as Json)
}

/** Fetches the signed-in candidate's profile, creating a baseline row if missing. */
export async function fetchCandidateProfile(
  userId: string,
  fallbackEmail: string
): Promise<CandidateProfileForm> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('candidate_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  if (data) return rowToForm(data)

  const { data: inserted, error: insertError } = await supabase
    .from('candidate_profiles')
    .insert({ id: userId, email: fallbackEmail, full_name: '' })
    .select('*')
    .single()

  if (insertError) {
    return createEmptyProfile(fallbackEmail)
  }
  return rowToForm(inserted)
}

/** Persists candidate profile fields for the authenticated user. */
export async function saveCandidateProfile(
  userId: string,
  form: CandidateProfileForm
): Promise<CandidateProfileForm> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('candidate_profiles')
    .upsert(
      {
        id: userId,
        full_name: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        location: form.location.trim() || null,
        headline: form.headline.trim() || null,
        summary: form.summary.trim() || null,
        current_salary: parseOptionalNumber(form.currentSalary),
        expected_salary: parseOptionalNumber(form.expectedSalary),
        salary_currency: form.salaryCurrency || 'INR',
        notice_period_days: parseOptionalNumber(form.noticePeriodDays),
        available_from: form.availableFrom.trim() || null,
        work_authorization: form.workAuthorization.trim() || null,
        skills: form.skills,
        employment_preferences: {
          targetRoles: form.preferences.targetRoles,
          preferredLocations: form.preferences.preferredLocations,
          workModes: form.preferences.workModes,
          employmentTypes: form.preferences.employmentTypes,
        },
        experience: toJsonArray(form.experience),
        education: toJsonArray(form.education),
        projects: toJsonArray(form.projects),
        certifications: toJsonArray(form.certifications),
        achievements: toJsonArray(form.achievements),
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single()

  if (error) throw error
  return rowToForm(data)
}

/** Computes profile readiness percentage for Module A completeness banner. */
export function calculateProfileCompleteness(
  profile: CandidateProfileForm,
  resumes: MasterResumeRow[]
): number {
  const checks = [
    profile.fullName.trim().length > 0,
    profile.headline.trim().length > 0,
    profile.location.trim().length > 0,
    profile.skills.length >= 3,
    profile.experience.length > 0 || profile.education.length > 0,
    profile.expectedSalary.trim().length > 0 || profile.noticePeriodDays.trim().length > 0,
    profile.preferences.targetRoles.length > 0,
    resumes.length > 0,
  ]
  const passed = checks.filter(Boolean).length
  return Math.round((passed / checks.length) * 100)
}

/** Lists master resume versions ordered newest-first. */
export async function fetchMasterResumes(userId: string): Promise<MasterResumeRow[]> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('master_resumes')
    .select('*')
    .eq('user_id', userId)
    .order('version', { ascending: false })

  if (error) throw error
  return data
}

/** Uploads a master resume file to private storage and creates a versioned DB record. */
export async function uploadMasterResume(
  userId: string,
  file: File,
  title: string,
  existingResumes: MasterResumeRow[],
  parsedContent: Json = {}
): Promise<MasterResumeRow> {
  const supabase = requireSupabaseClient()
  const storagePath = await uploadPrivateResume(userId, 'master', file)
  const nextVersion =
    existingResumes.reduce((max, item) => Math.max(max, item.version), 0) + 1
  const isDefault = existingResumes.length === 0

  const { data, error } = await supabase
    .from('master_resumes')
    .insert({
      user_id: userId,
      title: title.trim() || file.name.replace(/\.[^.]+$/, ''),
      version: nextVersion,
      is_default: isDefault,
      storage_path: storagePath,
      file_name: file.name,
      mime_type: file.type || 'application/pdf',
      file_size_bytes: file.size,
      parsed_content: parsedContent,
      verified: false,
    })
    .select('*')
    .single()

  if (error) {
    await deletePrivateResume(storagePath).catch(() => undefined)
    throw error
  }
  return data
}

/** Marks one master resume as default and clears default flag on siblings. */
export async function setDefaultMasterResume(userId: string, resumeId: string): Promise<void> {
  const supabase = requireSupabaseClient()
  const { error: clearError } = await supabase
    .from('master_resumes')
    .update({ is_default: false })
    .eq('user_id', userId)
  if (clearError) throw clearError

  const { error: setError } = await supabase
    .from('master_resumes')
    .update({ is_default: true })
    .eq('id', resumeId)
    .eq('user_id', userId)
  if (setError) throw setError
}

/** Toggles candidate verification state on a master resume version. */
export async function setMasterResumeVerified(
  userId: string,
  resumeId: string,
  verified: boolean
): Promise<MasterResumeRow> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('master_resumes')
    .update({ verified })
    .eq('id', resumeId)
    .eq('user_id', userId)
    .select('*')
    .single()
  if (error) throw error
  return data
}

/** Deletes a master resume record and its private storage object. */
export async function deleteMasterResume(
  userId: string,
  resume: MasterResumeRow
): Promise<void> {
  const supabase = requireSupabaseClient()
  const { error } = await supabase
    .from('master_resumes')
    .delete()
    .eq('id', resume.id)
    .eq('user_id', userId)
  if (error) throw error

  await deletePrivateResume(resume.storage_path).catch(() => undefined)
}
