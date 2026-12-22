import type { Database } from '../types/database.types.ts'
import type { CandidateProfileForm, WorkMode } from '../types/profile.types.ts'
import {
  assessExperienceFit,
  assessJobLocationEligibility,
  containsWholeTerm,
  matchesLocationFilter,
  researchCandidateJobQueries,
  type JobEligibilityResult,
} from './job-research.ts'

export type JobRow = Database['public']['Tables']['jobs']['Row']
export type JobInsert = Database['public']['Tables']['jobs']['Insert']

export interface JobMatchBreakdown {
  score: number
  matchedSkills: string[]
  missingSkills: string[]
  reasons: string[]
  roleMatched: boolean
  eligibility: JobEligibilityResult
}

const COMMON_TECH_SKILLS = [
  'TypeScript',
  'JavaScript',
  'React',
  'Next.js',
  'Node.js',
  'Python',
  'Java',
  'Golang',
  'Rust',
  'C++',
  'SQL',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Redis',
  'Supabase',
  'Firebase',
  'GraphQL',
  'REST',
  'Tailwind CSS',
  'HTML',
  'CSS',
  'Docker',
  'Kubernetes',
  'AWS',
  'GCP',
  'Azure',
  'Git',
  'CI/CD',
  'Figma',
  'Prototyping',
  'Wireframing',
  'Design Systems',
  'UX Design',
  'Interaction Design',
  'Information Architecture',
  'Usability Testing',
  'User Flows',
  'Enterprise UX',
  'B2B SaaS',
  'Vite',
  'Product Management',
  'Data Analysis',
]

const GENERIC_TITLE_WORDS = new Set([
  'engineer',
  'developer',
  'programmer',
  'manager',
  'specialist',
  'lead',
  'senior',
  'junior',
  'mid',
  'staff',
  'principal',
  'associate',
  'intern',
  'analyst',
  'consultant',
  'coordinator',
  'executive',
  'officer',
  'head',
  'director',
  'software',
])

/** Extracts recognizable skills from a job description or title using whole-term boundaries. */
export function extractSkillsFromJobText(
  text: string,
  extraCandidates: string[] = []
): string[] {
  const pool = [...COMMON_TECH_SKILLS]
  for (const skill of extraCandidates) {
    if (!pool.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      pool.push(skill)
    }
  }

  const found: string[] = []
  for (const skill of pool) {
    if (containsWholeTerm(text, skill)) {
      found.push(skill)
    }
  }
  return found
}

/** Normalizes company or role text for duplicate vacancy comparison. */
export function normalizeJobKeyPart(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b(inc|llc|ltd|pvt|corp|corporation|technologies|labs)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Finds an existing non-duplicate job ID that matches URL or normalized company+title. */
export function findDuplicateJobId(
  candidate: { source_url: string; title: string; company: string },
  existingJobs: Pick<JobRow, 'id' | 'source_url' | 'title' | 'company' | 'duplicate_of'>[]
): string | null {
  const targetUrl = candidate.source_url.trim().toLowerCase()
  const targetKey = `${normalizeJobKeyPart(candidate.company)}::${normalizeJobKeyPart(candidate.title)}`

  for (const existing of existingJobs) {
    if (existing.duplicate_of) continue
    if (existing.source_url.trim().toLowerCase() === targetUrl) {
      return existing.id
    }
    const existingKey = `${normalizeJobKeyPart(existing.company)}::${normalizeJobKeyPart(existing.title)}`
    if (targetKey !== '::' && existingKey === targetKey) {
      return existing.id
    }
  }
  return null
}

/** Returns true if a job was posted within the last N hours (defaults to 48h). */
export function isPostedWithinHours(
  postedAt: string | null,
  hours = 48,
  nowMs = Date.now()
): boolean {
  if (!postedAt) return false
  const ts = Date.parse(postedAt)
  if (Number.isNaN(ts)) return false
  return nowMs - ts <= hours * 60 * 60 * 1000 && ts <= nowMs + 60 * 60 * 1000
}

/** Computes close-match candidate-to-job relevance (0-100) across skills, core role domain, seniority, eligibility, and freshness. */
export function calculateJobRelevance(
  job: {
    title: string
    location: string | null
    work_mode: WorkMode | null
    experience_range?: string | null
    skills: string[]
    description: string
    posted_at: string | null
  },
  profile: CandidateProfileForm
): JobMatchBreakdown {
  const haystack = `${job.title}\n${job.skills.join(', ')}\n${job.description}`
  const reasons: string[] = []

  // 1. Skills match (up to 45 points) using whole-term boundaries
  const candidateSkills = profile.skills.filter((s) => s.trim().length > 0)
  const matchedSkills: string[] = []
  const missingSkills: string[] = []

  for (const cand of candidateSkills) {
    if (
      containsWholeTerm(haystack, cand) ||
      job.skills.some((s) => s.toLowerCase() === cand.toLowerCase())
    ) {
      matchedSkills.push(cand)
    }
  }

  for (const reqSkill of job.skills) {
    if (
      !candidateSkills.some(
        (cand) =>
          cand.toLowerCase() === reqSkill.toLowerCase() ||
          containsWholeTerm(reqSkill, cand)
      )
    ) {
      missingSkills.push(reqSkill)
    }
  }

  let skillScore = 0
  if (candidateSkills.length > 0 && matchedSkills.length > 0) {
    const candCoverage = matchedSkills.length / Math.min(candidateSkills.length, 4)
    skillScore = Math.min(45, Math.round(candCoverage * 45))
    reasons.push(`${matchedSkills.length} skill match${matchedSkills.length === 1 ? '' : 'es'}`)
  }

  // 2. Role / researched JD domain alignment (up to 25 points)
  const research = researchCandidateJobQueries(profile)
  const roleQueries = Array.from(
    new Set([
      ...profile.preferences.targetRoles,
      ...(profile.headline ? [profile.headline] : []),
      ...research.researchedTitles,
    ])
  )
    .map((r) => r.trim())
    .filter(Boolean)

  let roleScore = 0
  for (const role of roleQueries) {
    if (containsWholeTerm(job.title, role)) {
      roleScore = 25
      break
    }

    const domainWords = role
      .toLowerCase()
      .split(/[\s,/()-]+/)
      .filter((w) => w.length >= 2 && !GENERIC_TITLE_WORDS.has(w))

    if (domainWords.length === 0) continue
    const hits = domainWords.filter((w) => containsWholeTerm(job.title, w)).length
    if (hits > 0) {
      const ratio = hits / domainWords.length
      roleScore = Math.max(roleScore, Math.round(ratio * 22))
    }
  }

  const roleMatched = roleScore >= 12
  if (roleMatched) {
    reasons.push('Close role match')
  }

  // 3. Experience / seniority compatibility (up to +10 pts, or negative penalty)
  const expFit = assessExperienceFit(
    {
      title: job.title,
      experience_range: job.experience_range ?? null,
      description: job.description,
    },
    profile
  )
  if (expFit.reason) {
    reasons.push(expFit.reason)
  }

  // 4. Home / Cross-Border Remote / Relocation eligibility & mode fit (up to 15 points)
  const eligibility = assessJobLocationEligibility(job, profile)
  let fitScore = 0
  if (eligibility.eligible) {
    fitScore += 6
    reasons.push(eligibility.label)
  }
  const preferredLocationHit = profile.preferences.preferredLocations.some((pref) =>
    matchesLocationFilter(job.location, pref)
  )
  if (preferredLocationHit) {
    fitScore += 4
    reasons.push('Matches preferred location')
  }
  if (job.work_mode && profile.preferences.workModes.includes(job.work_mode)) {
    fitScore += 5
  }

  // 5. Freshness within 48h (up to 5 points)
  const freshScore = isPostedWithinHours(job.posted_at, 48) ? 5 : 0
  if (freshScore > 0) {
    reasons.push('Posted within 48h')
  }

  const rawScore = Math.max(
    0,
    Math.min(100, skillScore + roleScore + expFit.points + fitScore + freshScore)
  )

  // Cap score if off-domain AND low skills, or if restricted foreign job
  let score = rawScore
  if (!roleMatched && matchedSkills.length <= 1) {
    score = Math.min(score, 30)
  }
  if (!eligibility.eligible) {
    score = Math.min(score, 25)
  }
  if (!expFit.compatible) {
    score = Math.min(score, 35)
  }

  return {
    score,
    matchedSkills,
    missingSkills: missingSkills.slice(0, 8),
    reasons,
    roleMatched,
    eligibility,
  }
}
