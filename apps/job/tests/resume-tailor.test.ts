import assert from 'node:assert/strict'
import {
  analyzeJobRequirements,
  generateTailoredResumeDraft,
  parseTailoredContent,
  serializeTailoredContent,
} from '../src/lib/resume-tailor.ts'
import type { JobRow } from '../src/lib/job-matching.ts'
import { createEmptyProfile, type MasterResumeRow } from '../src/types/profile.types.ts'

const profile = {
  ...createEmptyProfile('candidate@example.com', 'Sameeksha Rai'),
  headline: 'Frontend Engineer',
  location: 'Bengaluru, India',
  skills: ['HTML', 'CSS', 'TypeScript', 'React', 'Tailwind CSS'],
  experience: [
    {
      id: 'exp-1',
      company: 'Legacy Corp',
      role: 'Support Analyst',
      location: 'Bengaluru',
      startDate: '2020-01',
      endDate: '2021-05',
      current: false,
      highlights: 'Managed internal ticketing queues',
    },
    {
      id: 'exp-2',
      company: 'FinFlow Labs',
      role: 'Frontend Engineer',
      location: 'Bengaluru',
      startDate: '2021-06',
      endDate: '',
      current: true,
      highlights: 'Built React and TypeScript dashboards with Tailwind CSS',
    },
  ],
}

const masterResume: MasterResumeRow = {
  id: 'master-1',
  user_id: 'user-1',
  title: 'Base Frontend CV',
  version: 1,
  is_default: true,
  storage_path: 'user-1/master/cv.pdf',
  file_name: 'cv.pdf',
  mime_type: 'application/pdf',
  file_size_bytes: 12000,
  parsed_content: {},
  verified: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

const job: JobRow = {
  id: 'job-1',
  user_id: 'user-1',
  source_portal: 'remotive',
  external_id: '100',
  source_url: 'https://example.com/jobs/100',
  title: 'Senior React & TypeScript Engineer',
  company: 'NovaStack',
  location: 'Remote - Worldwide',
  work_mode: 'remote',
  experience_range: '3+ years',
  salary_range: null,
  skills: ['React', 'TypeScript', 'Kubernetes'],
  description: 'Build modern interfaces in React, TypeScript, and Tailwind CSS. Kubernetes is a plus.',
  posted_at: new Date().toISOString(),
  is_saved: true,
  is_expired: false,
  duplicate_of: null,
  relevance_score: 80,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

const analysis = analyzeJobRequirements(job, profile, masterResume)
assert.ok(analysis.matchedKeywords.includes('React'))
assert.ok(analysis.matchedKeywords.includes('TypeScript'))
assert.ok(analysis.gapKeywords.includes('Kubernetes'))

const draft = generateTailoredResumeDraft({ job, profile, masterResume })

// Reordered skills place matched skills first without inventing Kubernetes
assert.equal(draft.content.skills[0], 'TypeScript')
assert.equal(draft.content.skills[1], 'React')
assert.equal(draft.content.skills.includes('Kubernetes'), false)

// Reordered experience places FinFlow Frontend Engineer before Support Analyst
assert.equal(draft.content.experience[0].company, 'FinFlow Labs')

// Summary reads naturally without robotic template phrasing
assert.equal(draft.content.summary.includes('aligned for'), false)
assert.equal(draft.content.summary.includes('Proven background:'), false)
assert.ok(draft.content.summary.includes('TypeScript'))

// Cover letter references company, role, and candidate name
assert.ok(draft.coverLetter.includes('NovaStack'))
assert.ok(draft.coverLetter.includes('Senior React & TypeScript Engineer'))
assert.ok(draft.coverLetter.includes('Sameeksha Rai'))

// Round-trip serialization
const serialized = serializeTailoredContent(draft.content)
const restored = parseTailoredContent(serialized)
assert.ok(restored)
assert.equal(restored.skills[0], 'TypeScript')
assert.equal(restored.analysis.gapKeywords.includes('Kubernetes'), true)

console.log('Resume tailor unit checks passed.')
