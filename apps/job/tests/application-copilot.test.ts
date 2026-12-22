import assert from 'node:assert/strict'
import {
  buildAutofillFields,
  findExistingApplicationForJob,
  generateScreeningAnswer,
  validateApplicationSubmission,
  type ApplicationRow,
} from '../src/lib/application-copilot.ts'
import type { JobRow } from '../src/lib/job-matching.ts'
import type { TailoredResumeRow } from '../src/lib/resume-tailor.ts'
import { createEmptyProfile } from '../src/types/profile.types.ts'

const profile = {
  ...createEmptyProfile('sameeksha@example.com', 'Sameeksha Rai'),
  phone: '9654603671',
  location: 'Bengaluru, India',
  headline: 'Product Designer',
  noticePeriodDays: '30',
  expectedSalary: '2400000',
  skills: ['Figma', 'Prototyping', 'Design Systems'],
  experience: [
    {
      id: 'exp-1',
      company: 'IQ Line',
      role: 'Associate Product Designer',
      location: 'Bengaluru',
      startDate: '2025-05',
      endDate: '',
      current: true,
      highlights: 'Simplified complex radiology workflows reducing navigation time by 22%.',
    },
  ],
}

const job: JobRow = {
  id: 'job-1',
  user_id: 'user-1',
  source_portal: 'smartrecruiters:Experian',
  external_id: '123',
  source_url: 'https://jobs.smartrecruiters.com/Experian/123',
  title: 'Product Designer',
  company: 'Experian',
  location: 'Gurugram, India',
  work_mode: 'hybrid',
  experience_range: '2-4 years',
  salary_range: null,
  skills: ['Figma', 'Design Systems'],
  description: 'Design B2B enterprise flows.',
  posted_at: new Date().toISOString(),
  is_saved: true,
  is_expired: false,
  duplicate_of: null,
  relevance_score: 88,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

// 1. Autofill fields flag sensitive/missing values
const fields = buildAutofillFields(profile, job)
const authField = fields.find((f) => f.key === 'work_authorization')
assert.ok(authField)
assert.equal(authField.uncertain, true, 'Work authorization must always require confirmation')

// 2. Screening answer carries source provenance
const qaNotice = generateScreeningAnswer({
  question: 'What are your notice period and expected salary?',
  profile,
  job,
  tailoredResume: null,
})
assert.equal(qaNotice.origin, 'verified_profile')
assert.ok(qaNotice.answer.includes('30 days'))
assert.ok(qaNotice.sourceReferences.length >= 2)

// 3. Duplicate application detection across portals for same company + title
const existingApp: ApplicationRow = {
  id: 'app-1',
  user_id: 'user-1',
  job_id: 'job-1',
  tailored_resume_id: null,
  status: 'submitted',
  portal_url: job.source_url,
  screening_answers: [],
  autofill_metadata: {},
  user_confirmed_at: new Date().toISOString(),
  submitted_at: new Date().toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}
const jobsMap = new Map<string, JobRow>([[job.id, job]])
const duplicateFound = findExistingApplicationForJob(
  { id: 'job-2', company: 'Experian Inc.', title: 'Product Designer' },
  [existingApp],
  jobsMap
)
assert.equal(duplicateFound?.id, 'app-1')

// 4. Submission validation blocks unconfirmed or unapproved applications
const unapprovedResume: TailoredResumeRow = {
  id: 'tr-1',
  user_id: 'user-1',
  master_resume_id: 'mr-1',
  job_id: 'job-1',
  version: 1,
  tailored_summary: 'Summary',
  tailored_content: {},
  cover_letter: null,
  keyword_matches: ['Figma'],
  is_approved: false,
  approved_at: null,
  pdf_storage_path: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

const blocked = validateApplicationSubmission({
  candidateConfirmed: false,
  tailoredResume: unapprovedResume,
  screeningAnswers: [{ ...qaNotice, uncertain: true, confirmed: false }],
})
assert.equal(blocked.ok, false)
assert.equal(blocked.errors.length, 3)

const ready = validateApplicationSubmission({
  candidateConfirmed: true,
  tailoredResume: { ...unapprovedResume, is_approved: true },
  screeningAnswers: [{ ...qaNotice, uncertain: true, confirmed: true }],
})
assert.equal(ready.ok, true)

console.log('Application copilot unit checks passed.')
