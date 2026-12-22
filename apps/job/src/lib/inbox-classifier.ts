import type { Database } from '../types/database.types.ts'
import type { ApplicationRow, ApplicationStatus } from './application-copilot.ts'
import { normalizeJobKeyPart, type JobRow } from './job-matching.ts'

export type EmailMessageRow = Database['public']['Tables']['email_messages']['Row']
export type OAuthConnectionRow =
  Database['public']['Tables']['oauth_connections']['Row']
export type EmailClassification = NonNullable<EmailMessageRow['classification']>

export interface EmailMatchResult {
  applicationId: string | null
  confidence: 'high' | 'medium' | 'none'
  reason: string | null
}

const CLASSIFICATION_RULES: Array<{
  type: EmailClassification
  patterns: RegExp[]
}> = [
  {
    type: 'rejection',
    patterns: [
      /\b(unfortunately|regret\s+to\s+inform|not\s+moving\s+forward|decided\s+not\s+to\s+proceed|other\s+candidates|position\s+has\s+been\s+filled|unable\s+to\s+move\s+forward|will\s+not\s+be\s+advancing)\b/i,
    ],
  },
  {
    type: 'interview',
    patterns: [
      /\b(interview\s+(?:invitation|request|schedule|confirmed|round)|invite\s+you\s+to\s+(?:an?\s+)?interview|phone\s+screen|technical\s+interview|hiring\s+manager\s+call|schedule\s+a\s+call|calendly|google\s+meet|zoom\s+interview)\b/i,
    ],
  },
  {
    type: 'assessment',
    patterns: [
      /\b(coding\s+(?:assessment|challenge|test)|online\s+assessment|technical\s+assessment|take[- ]home\s+(?:assignment|test|challenge)|hackerrank|codility|codesignal|karat|design\s+challenge)\b/i,
    ],
  },
  {
    type: 'confirmation',
    patterns: [
      /\b(application\s+(?:received|confirmed|submitted)|thank\s+you\s+for\s+applying|thanks\s+for\s+applying|we\s+(?:have\s+)?received\s+your\s+application|successfully\s+applied|application\s+confirmation)\b/i,
    ],
  },
  {
    type: 'recruiter_reply',
    patterns: [
      /\b(recruiter|talent\s+acquisition|reaching\s+out|follow\s+up|availability|compensation|next\s+steps|shortlisted|offer)\b/i,
    ],
  },
]

const STATUS_RANK: Record<ApplicationStatus, number> = {
  draft: 0,
  ready_for_review: 1,
  submitted: 2,
  assessment: 3,
  interviewing: 4,
  offer: 5,
  rejected: 5,
  withdrawn: 5,
}

/** Classifies a recruiter or ATS email into confirmation, assessment, interview, rejection, or recruiter_reply. */
export function classifyApplicationEmail(
  sender: string,
  subject: string,
  snippet: string
): EmailClassification {
  const combined = `${sender}\n${subject}\n${snippet}`
  for (const rule of CLASSIFICATION_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(combined))) {
      return rule.type
    }
  }
  return 'other'
}

/** Maps an email classification to the corresponding ApplicationStatus transition, if applicable. */
export function suggestedStatusFromClassification(
  classification: EmailClassification
): ApplicationStatus | null {
  switch (classification) {
    case 'confirmation':
      return 'submitted'
    case 'assessment':
      return 'assessment'
    case 'interview':
      return 'interviewing'
    case 'rejection':
      return 'rejected'
    default:
      return null
  }
}

/** Prevents stale emails (like confirmations) from downgrading newer statuses (like interviewing/offer). */
export function shouldAdvanceApplicationStatus(
  current: ApplicationStatus,
  suggested: ApplicationStatus | null
): suggested is ApplicationStatus {
  if (!suggested) return false
  if (current === suggested) return false
  return STATUS_RANK[suggested] > STATUS_RANK[current]
}

/** Matches an incoming email to the candidate's existing applications by company name, role title, or sender domain. */
export function matchEmailToApplication(
  email: { sender: string; subject: string; snippet: string },
  applications: ApplicationRow[],
  jobsById: Map<string, JobRow>
): EmailMatchResult {
  const textLower = `${email.sender}\n${email.subject}\n${email.snippet}`.toLowerCase()
  const senderDomainMatch = email.sender.match(/@([a-z0-9.-]+)/i)
  const senderDomain = senderDomainMatch?.[1]?.toLowerCase() ?? ''

  let bestAppId: string | null = null
  let bestScore = 0
  let bestReason: string | null = null

  for (const app of applications) {
    const job = jobsById.get(app.job_id)
    if (!job) continue

    const normCompany = normalizeJobKeyPart(job.company)
    const normTitle = normalizeJobKeyPart(job.title)
    if (!normCompany) continue

    let score = 0
    const reasons: string[] = []

    const companyWords = normCompany.split(' ').filter((w) => w.length >= 3)
    const companyHit =
      normCompany.length >= 3 &&
      (textLower.includes(normCompany) ||
        (companyWords.length > 0 && companyWords.every((w) => textLower.includes(w))))

    if (companyHit) {
      score += 2
      reasons.push(`company "${job.company}"`)
    }

    const compactCompany = normCompany.replace(/\s+/g, '')
    if (
      compactCompany.length >= 3 &&
      senderDomain &&
      senderDomain.includes(compactCompany)
    ) {
      score += 2
      reasons.push(`sender domain "${senderDomain}"`)
    }

    if (normTitle.length >= 4 && textLower.includes(normTitle)) {
      score += 2
      reasons.push(`role "${job.title}"`)
    }

    if (score > bestScore) {
      bestScore = score
      bestAppId = app.id
      bestReason = `Matched ${reasons.join(' & ')}`
    }
  }

  if (!bestAppId || bestScore < 2) {
    return { applicationId: null, confidence: 'none', reason: null }
  }

  return {
    applicationId: bestAppId,
    confidence: bestScore >= 4 ? 'high' : 'medium',
    reason: bestReason,
  }
}
