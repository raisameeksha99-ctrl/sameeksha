import assert from 'node:assert/strict'
import type { ApplicationRow } from '../src/lib/application-copilot.ts'
import {
  classifyApplicationEmail,
  matchEmailToApplication,
  shouldAdvanceApplicationStatus,
  suggestedStatusFromClassification,
} from '../src/lib/inbox-classifier.ts'
import type { JobRow } from '../src/lib/job-matching.ts'

// 1. Email classification rules
assert.equal(
  classifyApplicationEmail(
    'no-reply@greenhouse.io',
    'Thank you for applying to Experian',
    'We have received your application for Product Designer.'
  ),
  'confirmation'
)

assert.equal(
  classifyApplicationEmail(
    'assessments@hackerrank.com',
    'Your online coding assessment for Frontend Engineer',
    'Complete the technical assessment within 72 hours.'
  ),
  'assessment'
)

assert.equal(
  classifyApplicationEmail(
    'recruiting@novastack.com',
    'Interview invitation: Product Designer at NovaStack',
    'Please pick a slot on Calendly to schedule a call with the hiring manager.'
  ),
  'interview'
)

assert.equal(
  classifyApplicationEmail(
    'careers@mendix.com',
    'Update on your Product Designer application',
    'Unfortunately we have decided not to proceed with your candidacy at this time.'
  ),
  'rejection'
)

// 2. Application matching
const job: JobRow = {
  id: 'job-1',
  user_id: 'user-1',
  source_portal: 'company-career',
  external_id: null,
  source_url: 'https://novastack.com/jobs/1',
  title: 'Product Designer',
  company: 'NovaStack',
  location: 'Remote',
  work_mode: 'remote',
  experience_range: '3+ years',
  salary_range: null,
  skills: ['Figma'],
  description: 'Product designer role.',
  posted_at: new Date().toISOString(),
  is_saved: true,
  is_expired: false,
  duplicate_of: null,
  relevance_score: 90,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

const app: ApplicationRow = {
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

const match = matchEmailToApplication(
  {
    sender: 'talent@novastack.com',
    subject: 'Interview invitation: Product Designer',
    snippet: 'We would love to invite you to an interview with NovaStack.',
  },
  [app],
  new Map([[job.id, job]])
)
assert.equal(match.applicationId, 'app-1')
assert.equal(match.confidence, 'high')

// 3. Safe status progression (advance forward, never downgrade)
assert.equal(
  shouldAdvanceApplicationStatus('submitted', suggestedStatusFromClassification('interview')),
  true
)
assert.equal(
  shouldAdvanceApplicationStatus('interviewing', suggestedStatusFromClassification('confirmation')),
  false
)

console.log('Inbox classifier and matcher unit checks passed.')
