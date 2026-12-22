import assert from 'node:assert/strict'
import {
  calculateJobRelevance,
  findDuplicateJobId,
  isPostedWithinHours,
} from '../src/lib/job-matching.ts'
import {
  assessJobLocationEligibility,
  matchesLocationFilter,
  researchCandidateJobQueries,
} from '../src/lib/job-research.ts'
import { createEmptyProfile } from '../src/types/profile.types.ts'

const profile = {
  ...createEmptyProfile('candidate@example.com', 'Sameeksha Rai'),
  headline: 'Senior Frontend Engineer',
  location: 'Bengaluru, India',
  skills: ['TypeScript', 'React', 'HTML', 'JavaScript', 'Tailwind CSS', 'Supabase'],
  experience: [
    {
      id: 'exp-1',
      company: 'FinFlow',
      role: 'Frontend Engineer',
      location: 'Bengaluru',
      startDate: '2021-06',
      endDate: '',
      current: true,
      highlights: 'Built React and TypeScript apps',
    },
  ],
  preferences: {
    targetRoles: ['Frontend Engineer', 'React Developer'],
    preferredLocations: ['Bengaluru', 'Remote'],
    workModes: ['remote' as const, 'hybrid' as const],
    employmentTypes: ['full-time'],
  },
}

// 1. Profile keyword & title research (must not false-match html -> ml or javascript -> java)
const research = researchCandidateJobQueries(profile)
assert.equal(research.homeCountry, 'India')
assert.ok(research.estimatedYears >= 4)
assert.ok(research.researchedTitles.includes('UI Engineer'))
assert.ok(research.researchedTitles.includes('Full Stack Developer'))
assert.equal(research.researchedTitles.includes('Machine Learning Engineer'), false)
assert.equal(research.researchedTitles.includes('Backend Engineer'), false)

// 2. Home & Cross-Border Remote / Relocation Eligibility
const homeJob = assessJobLocationEligibility(
  {
    title: 'Frontend Engineer',
    location: 'Bengaluru, India',
    work_mode: 'hybrid',
    description: 'Join our Bengaluru engineering hub.',
  },
  profile
)
assert.equal(homeJob.eligible, true)
assert.equal(homeJob.type, 'home_country')

const globalRemoteJob = assessJobLocationEligibility(
  {
    title: 'React Engineer',
    location: 'Remote - Worldwide',
    work_mode: 'remote',
    description: 'Work from anywhere globally.',
  },
  profile
)
assert.equal(globalRemoteJob.eligible, true)
assert.equal(globalRemoteJob.type, 'foreign_remote')

const relocationJob = assessJobLocationEligibility(
  {
    title: 'Frontend Engineer',
    location: 'Berlin, Germany',
    work_mode: 'onsite',
    description: 'Full visa sponsorship, relocation package, and housing allowance provided.',
  },
  profile
)
assert.equal(relocationJob.eligible, true)
assert.equal(relocationJob.type, 'foreign_relocation')

const usOnlyRestricted = assessJobLocationEligibility(
  {
    title: 'React Developer',
    location: 'US Only',
    work_mode: 'remote',
    description: 'Must reside in the United States. No visa sponsorship available.',
  },
  profile
)
assert.equal(usOnlyRestricted.eligible, false)
assert.equal(usOnlyRestricted.type, 'restricted')

// 3. Freshness, Scoring, and Duplicate Detection
const nowIso = new Date().toISOString()
const threeDaysAgoIso = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString()

assert.equal(isPostedWithinHours(nowIso, 48), true)
assert.equal(isPostedWithinHours(threeDaysAgoIso, 48), false)

const match = calculateJobRelevance(
  {
    title: 'Senior Frontend Engineer (React)',
    location: 'Remote - Worldwide',
    work_mode: 'remote',
    skills: ['TypeScript', 'React', 'Tailwind CSS'],
    description: 'Build modern SaaS interfaces with React and TypeScript worldwide.',
    posted_at: nowIso,
  },
  profile
)
assert.ok(match.score >= 75, `Expected high relevance score, got ${match.score}`)
assert.equal(match.roleMatched, true)
assert.equal(match.matchedSkills.length, 3)

const offTopicJob = calculateJobRelevance(
  {
    title: 'VP, Product Marketing & Executive Thought Leadership',
    location: 'Remote - Worldwide',
    work_mode: 'remote',
    skills: ['Marketing', 'PR'],
    description: 'Lead global PR and executive thought leadership programs.',
    posted_at: nowIso,
  },
  profile
)
assert.equal(offTopicJob.roleMatched, false)
assert.ok(offTopicJob.score <= 30, `Off-topic VP marketing role should score <= 30, got ${offTopicJob.score}`)

const embeddedEngineer = calculateJobRelevance(
  {
    title: 'Principal Embedded Systems Engineer',
    location: 'Remote - Worldwide',
    work_mode: 'remote',
    skills: ['C', 'RTOS', 'Firmware'],
    description: 'Build embedded firmware with 10+ years of experience.',
    posted_at: nowIso,
  },
  profile
)
assert.equal(embeddedEngineer.roleMatched, false)
assert.ok(embeddedEngineer.score <= 30, `Generic "Engineer" word must not match Frontend Engineer, got ${embeddedEngineer.score}`)

const restrictedMatch = calculateJobRelevance(
  {
    title: 'Senior Frontend Engineer (React)',
    location: 'US Only',
    work_mode: 'remote',
    skills: ['TypeScript', 'React', 'Tailwind CSS'],
    description: 'US Only. Must be authorized to work in the United States without sponsorship.',
    posted_at: nowIso,
  },
  profile
)
assert.ok(restrictedMatch.score <= 25, 'Restricted foreign jobs must be penalized')

const dupId = findDuplicateJobId(
  {
    source_url: 'https://boards.greenhouse.io/acme/jobs/999',
    title: 'Senior Frontend Engineer',
    company: 'Acme Technologies',
  },
  [
    {
      id: 'job-1',
      source_url: 'https://remotive.com/remote-jobs/123',
      title: 'Senior Frontend Engineer',
      company: 'Acme Inc.',
      duplicate_of: null,
    },
  ]
)
assert.equal(dupId, 'job-1', 'Normalized company + title should detect duplicate job')

// 4. Delhi NCR and India regional filter expansion
assert.equal(matchesLocationFilter('Gurugram, Haryana, India', 'Delhi NCR'), true)
assert.equal(matchesLocationFilter('Noida, Uttar Pradesh', 'Delhi NCR'), true)
assert.equal(matchesLocationFilter('New Delhi, India', 'Delhi NCR'), true)
assert.equal(matchesLocationFilter('Bengaluru, Karnataka', 'Delhi NCR'), false)
assert.equal(matchesLocationFilter('Bengaluru, Karnataka', 'India'), true)
assert.equal(matchesLocationFilter('Gurugram, India', 'India'), true)

console.log('Job matching, research, and eligibility checks passed.')
