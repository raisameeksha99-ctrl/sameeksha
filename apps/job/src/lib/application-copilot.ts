import type { Database, Json } from '../types/database.types.ts'
import {
  isJsonObject,
  jsonBool,
  jsonString,
  parseJsonArray,
  parseStringArray,
  type CandidateProfileForm,
} from '../types/profile.types.ts'
import { normalizeJobKeyPart, type JobRow } from './job-matching.ts'
import { estimateExperienceYears } from './job-research.ts'
import {
  parseTailoredContent,
  type TailoredResumeRow,
} from './resume-tailor.ts'

export type ApplicationRow = Database['public']['Tables']['applications']['Row']
export type ApplicationStatus = ApplicationRow['status']
export type ApplicationEventRow =
  Database['public']['Tables']['application_events']['Row']

export interface AutofillField {
  key: string
  label: string
  inputType: 'text' | 'email' | 'tel' | 'number' | 'date' | 'select' | 'checkbox'
  value: string
  origin: 'verified_profile' | 'derived'
  uncertain: boolean
  reason?: string
}

export interface ScreeningAnswerItem {
  id: string
  question: string
  answer: string
  origin: 'verified_profile' | 'ai_suggested'
  sourceReferences: string[]
  uncertain: boolean
  confirmed: boolean
}

export interface AutofillMetadata {
  fields: AutofillField[]
  hasApprovedResume: boolean
  tailoredResumeVersion: number | null
  hasTailoredPdf: boolean
  uncertainCount: number
  lastPreparedAt: string
}

export const PRESET_SCREENING_QUESTIONS = [
  'Why are you interested in this role and company?',
  'Describe a relevant project or measurable impact from your recent experience.',
  'What are your notice period, availability, and compensation expectations?',
  'Are you authorized to work for this role / location, and what is your preferred work mode?',
]

/** Builds semantic autofill fields from the verified candidate profile and highlights missing/sensitive fields. */
export function buildAutofillFields(
  profile: CandidateProfileForm,
  job: Pick<JobRow, 'work_mode' | 'location'>
): AutofillField[] {
  const fields: AutofillField[] = [
    {
      key: 'full_name',
      label: 'Full Name',
      inputType: 'text',
      value: profile.fullName.trim(),
      origin: 'verified_profile',
      uncertain: !profile.fullName.trim(),
      reason: !profile.fullName.trim() ? 'Missing from Candidate Profile' : undefined,
    },
    {
      key: 'email',
      label: 'Email Address',
      inputType: 'email',
      value: profile.email.trim(),
      origin: 'verified_profile',
      uncertain: !profile.email.trim(),
      reason: !profile.email.trim() ? 'Missing email address' : undefined,
    },
    {
      key: 'phone',
      label: 'Phone Number',
      inputType: 'tel',
      value: profile.phone.trim(),
      origin: 'verified_profile',
      uncertain: !profile.phone.trim(),
      reason: !profile.phone.trim() ? 'Add phone number for recruiter callbacks' : undefined,
    },
    {
      key: 'location',
      label: 'Current Location',
      inputType: 'text',
      value: profile.location.trim(),
      origin: 'verified_profile',
      uncertain: !profile.location.trim(),
      reason: !profile.location.trim() ? 'Location not specified' : undefined,
    },
    {
      key: 'work_authorization',
      label: 'Work Authorization / Visa Eligibility',
      inputType: 'select',
      value: profile.workAuthorization.trim(),
      origin: 'verified_profile',
      uncertain: true,
      reason: profile.workAuthorization.trim()
        ? 'Sensitive eligibility field — verify for this specific portal'
        : 'Missing work authorization — candidate confirmation required',
    },
    {
      key: 'notice_period_days',
      label: 'Notice Period (Days)',
      inputType: 'number',
      value: profile.noticePeriodDays.trim(),
      origin: 'verified_profile',
      uncertain: !profile.noticePeriodDays.trim(),
      reason: !profile.noticePeriodDays.trim() ? 'Notice period not set' : undefined,
    },
    {
      key: 'available_from',
      label: 'Earliest Start / Availability',
      inputType: 'date',
      value: profile.availableFrom.trim(),
      origin: 'verified_profile',
      uncertain: !profile.availableFrom.trim(),
      reason: !profile.availableFrom.trim() ? 'Start date optional / verify if asked' : undefined,
    },
    {
      key: 'current_salary',
      label: `Current Compensation (${profile.salaryCurrency})`,
      inputType: 'number',
      value: profile.currentSalary.trim(),
      origin: 'verified_profile',
      uncertain: !profile.currentSalary.trim(),
      reason: !profile.currentSalary.trim() ? 'Current CTC not filled' : undefined,
    },
    {
      key: 'expected_salary',
      label: `Expected Compensation (${profile.salaryCurrency})`,
      inputType: 'number',
      value: profile.expectedSalary.trim(),
      origin: 'verified_profile',
      uncertain: !profile.expectedSalary.trim(),
      reason: !profile.expectedSalary.trim() ? 'Expected CTC not filled' : undefined,
    },
    {
      key: 'work_mode_match',
      label: 'Work Mode Preference',
      inputType: 'select',
      value:
        job.work_mode && profile.preferences.workModes.includes(job.work_mode)
          ? job.work_mode
          : profile.preferences.workModes.join(', '),
      origin: 'derived',
      uncertain: Boolean(
        job.work_mode && !profile.preferences.workModes.includes(job.work_mode)
      ),
      reason:
        job.work_mode && !profile.preferences.workModes.includes(job.work_mode)
          ? `Job is ${job.work_mode}, which differs from your saved preferences`
          : undefined,
    },
  ]

  return fields
}

/** Generates a contextual screening answer strictly traceable to candidate profile and tailored resume. */
export function generateScreeningAnswer(params: {
  question: string
  profile: CandidateProfileForm
  job: Pick<JobRow, 'title' | 'company' | 'location' | 'work_mode'>
  tailoredResume: TailoredResumeRow | null
}): ScreeningAnswerItem {
  const { question, profile, job, tailoredResume } = params
  const qLower = question.toLowerCase()
  const tailored = tailoredResume
    ? parseTailoredContent(tailoredResume.tailored_content, tailoredResume.tailored_summary ?? '')
    : null

  const years = estimateExperienceYears(profile)
  const topExp = (tailored?.experience ?? profile.experience)[0]
  const topSkills = (tailored?.skills ?? profile.skills).slice(0, 5)
  const sources: string[] = []
  let answer = ''
  let origin: 'verified_profile' | 'ai_suggested' = 'ai_suggested'
  let uncertain = false

  if (/\b(notice|availability|available|start|joining|compensation|salary|ctc|pay)\b/.test(qLower)) {
    origin = 'verified_profile'
    const parts: string[] = []
    if (profile.noticePeriodDays.trim()) {
      parts.push(`My notice period is ${profile.noticePeriodDays.trim()} days`)
      sources.push('Candidate Profile: Notice period')
    }
    if (profile.availableFrom.trim()) {
      parts.push(`available from ${profile.availableFrom.trim()}`)
      sources.push('Candidate Profile: Availability date')
    }
    if (profile.expectedSalary.trim()) {
      parts.push(
        `my expected compensation is ${profile.salaryCurrency} ${profile.expectedSalary.trim()} annually`
      )
      sources.push('Candidate Profile: Expected compensation')
    }
    if (parts.length === 0) {
      uncertain = true
      answer = ''
      sources.push('Missing compensation/notice fields in Candidate Profile')
    } else {
      answer = `${parts.join(', ')}.`
    }
  } else if (/\b(authoriz|visa|sponsor|citizen|relocat|work mode|location|hybrid|onsite|remote)\b/.test(qLower)) {
    origin = 'verified_profile'
    uncertain = true
    const authPart = profile.workAuthorization.trim()
      ? `Work authorization: ${profile.workAuthorization.trim()}.`
      : 'Work authorization needs confirmation for this location.'
    const locPart = profile.location.trim()
      ? ` Currently based in ${profile.location.trim()}.`
      : ''
    if (profile.workAuthorization.trim()) sources.push('Candidate Profile: Work authorization')
    if (profile.location.trim()) sources.push('Candidate Profile: Location')
    if (sources.length === 0) sources.push('Requires candidate confirmation')
    answer = `${authPart}${locPart} Preferred work modes: ${profile.preferences.workModes.join(', ') || 'flexible'}.`
  } else if (/\b(project|achievement|impact|accomplish|proud|challenge|experience)\b/.test(qLower)) {
    if (topExp) {
      sources.push(`Experience: ${topExp.role} at ${topExp.company}`)
      const firstHighlight = topExp.highlights.split('\n')[0]?.trim() ?? ''
      answer = firstHighlight
        ? `As ${topExp.role} at ${topExp.company}, ${firstHighlight.charAt(0).toLowerCase() + firstHighlight.slice(1)}`
        : `In my role as ${topExp.role} at ${topExp.company}, I contributed directly to core product delivery using ${topSkills.join(', ')}.`
    } else if (profile.projects[0]) {
      sources.push(`Project: ${profile.projects[0].name}`)
      answer = `${profile.projects[0].name}: ${profile.projects[0].summary}`
    } else {
      uncertain = true
      sources.push('No experience or project highlights found in profile')
    }
  } else {
    const headline = tailored?.headline || profile.headline || topExp?.role || 'Candidate'
    if (profile.headline) sources.push('Candidate Profile: Headline')
    if (topSkills.length > 0) sources.push(`Skills: ${topSkills.join(', ')}`)
    if (topExp) sources.push(`Experience: ${topExp.role} at ${topExp.company}`)

    answer = `I bring ${years >= 1 ? `${years}+ years of ` : ''}experience as a ${headline}${topSkills.length > 0 ? ` specializing in ${topSkills.join(', ')}` : ''}. The ${job.title} role at ${job.company} aligns strongly with my background${topExp ? `, including my recent work at ${topExp.company}` : ''}.`
    if (!topExp && topSkills.length === 0) uncertain = true
  }

  return {
    id: `qa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    question: question.trim(),
    answer: answer.trim(),
    origin,
    sourceReferences: sources,
    uncertain,
    confirmed: false,
  }
}

/** Detects if a user already has an application for the same job or same normalized company+title. */
export function findExistingApplicationForJob(
  job: Pick<JobRow, 'id' | 'company' | 'title'>,
  existingApplications: ApplicationRow[],
  jobsById: Map<string, JobRow>
): ApplicationRow | null {
  const direct = existingApplications.find((app) => app.job_id === job.id)
  if (direct) return direct

  const targetKey = `${normalizeJobKeyPart(job.company)}::${normalizeJobKeyPart(job.title)}`
  if (targetKey === '::') return null

  for (const app of existingApplications) {
    const linkedJob = jobsById.get(app.job_id)
    if (!linkedJob) continue
    const appKey = `${normalizeJobKeyPart(linkedJob.company)}::${normalizeJobKeyPart(linkedJob.title)}`
    if (appKey === targetKey) return app
  }
  return null
}

/** Validates human-in-the-loop submission prerequisites before recording final submission. */
export function validateApplicationSubmission(params: {
  candidateConfirmed: boolean
  tailoredResume: TailoredResumeRow | null
  screeningAnswers: ScreeningAnswerItem[]
  allowWithoutTailoredResume?: boolean
}): { ok: boolean; errors: string[] } {
  const errors: string[] = []

  if (!params.candidateConfirmed) {
    errors.push('Confirm that you reviewed all fields and manually submitted on the portal.')
  }
  if (!params.allowWithoutTailoredResume) {
    if (!params.tailoredResume) {
      errors.push('Attach an approved tailored resume or check "Apply with profile only".')
    } else if (!params.tailoredResume.is_approved) {
      errors.push('Attached tailored resume is still a Draft — approve it in AI Resume Studio first.')
    }
  }

  const unconfirmedUncertain = params.screeningAnswers.filter(
    (item) => item.uncertain && !item.confirmed
  )
  if (unconfirmedUncertain.length > 0) {
    errors.push(
      `Review and confirm ${unconfirmedUncertain.length} uncertain screening answer${unconfirmedUncertain.length === 1 ? '' : 's'} first.`
    )
  }

  return { ok: errors.length === 0, errors }
}

export function parseScreeningAnswers(raw: Json): ScreeningAnswerItem[] {
  return parseJsonArray(raw, (item, idx) => {
    const originRaw = jsonString(item, 'origin')
    return {
      id: jsonString(item, 'id') || `qa-${idx}`,
      question: jsonString(item, 'question'),
      answer: jsonString(item, 'answer'),
      origin: originRaw === 'verified_profile' ? 'verified_profile' : 'ai_suggested',
      sourceReferences: parseStringArray(item.sourceReferences),
      uncertain: jsonBool(item, 'uncertain'),
      confirmed: jsonBool(item, 'confirmed'),
    }
  })
}

export function serializeScreeningAnswers(items: ScreeningAnswerItem[]): Json {
  return items.map((item) => ({ ...item }) as unknown as Json)
}

export function buildAutofillMetadataJson(params: {
  fields: AutofillField[]
  tailoredResume: TailoredResumeRow | null
}): Json {
  const uncertainCount = params.fields.filter((f) => f.uncertain).length
  const meta: AutofillMetadata = {
    fields: params.fields,
    hasApprovedResume: Boolean(params.tailoredResume?.is_approved),
    tailoredResumeVersion: params.tailoredResume?.version ?? null,
    hasTailoredPdf: Boolean(params.tailoredResume?.pdf_storage_path),
    uncertainCount,
    lastPreparedAt: new Date().toISOString(),
  }
  return {
    fields: meta.fields.map((f) => ({ ...f }) as unknown as Json),
    hasApprovedResume: meta.hasApprovedResume,
    tailoredResumeVersion: meta.tailoredResumeVersion,
    hasTailoredPdf: meta.hasTailoredPdf,
    uncertainCount: meta.uncertainCount,
    lastPreparedAt: meta.lastPreparedAt,
  }
}

export function extractAutofillFields(raw: Json): AutofillField[] {
  if (!isJsonObject(raw)) return []
  return parseJsonArray(raw.fields, (item) => {
    const typeRaw = jsonString(item, 'inputType')
    const validTypes = ['text', 'email', 'tel', 'number', 'date', 'select', 'checkbox']
    const inputType = validTypes.includes(typeRaw)
      ? (typeRaw as AutofillField['inputType'])
      : 'text'
    const originRaw = jsonString(item, 'origin')
    return {
      key: jsonString(item, 'key'),
      label: jsonString(item, 'label'),
      inputType,
      value: jsonString(item, 'value'),
      origin: originRaw === 'derived' ? 'derived' : 'verified_profile',
      uncertain: jsonBool(item, 'uncertain'),
      reason: jsonString(item, 'reason') || undefined,
    }
  })
}
