import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Briefcase,
  FileText,
  Inbox,
  Send,
  UserCheck,
  Users,
} from 'lucide-react'

export type ModuleId =
  | 'profile'
  | 'jobs'
  | 'resume-studio'
  | 'applications'
  | 'inbox'
  | 'networking'
  | 'analytics'

export interface AppModule {
  id: ModuleId
  code: string
  label: string
  description: string
  icon: LucideIcon
  status: 'active' | 'planned'
  capabilities: string[]
}

export const APP_MODULES: AppModule[] = [
  {
    id: 'profile',
    code: 'Module A',
    label: 'Candidate Profile',
    description:
      'Verified personal details, work history, skills, compensation expectations, preferences, and master resume versions.',
    icon: UserCheck,
    status: 'active',
    capabilities: [
      'Personal info, compensation & notice period',
      'Work experience, education, projects & certifications',
      'Private master resume version management',
    ],
  },
  {
    id: 'jobs',
    code: 'Module B',
    label: 'Job Discovery',
    description:
      'Discover recent vacancies posted in the last 48 hours, filter by work mode, detect duplicates, and score JD relevance.',
    icon: Briefcase,
    status: 'active',
    capabilities: [
      '48-hour freshness & remote/hybrid/onsite filters',
      'Duplicate & expired listing detection',
      'Candidate-to-job match scoring & saved list',
    ],
  },
  {
    id: 'resume-studio',
    code: 'Module C',
    label: 'AI Resume Studio',
    description:
      'Generate JD-specific tailored resumes and cover letters grounded in your verified master profile, with manual approval.',
    icon: FileText,
    status: 'active',
    capabilities: [
      'JD requirement comparison without fabricated claims',
      'Tailored summary, keyword alignment & cover letter',
      'Version history, manual review, approval & PDF export',
    ],
  },
  {
    id: 'applications',
    code: 'Module D',
    label: 'Application Copilot',
    description:
      'Human-in-the-loop application preparation, screening question drafts with provenance, and duplicate submission protection.',
    icon: Send,
    status: 'active',
    capabilities: [
      'Form autofill & uncertain field highlighting',
      'Traceable screening question answers',
      'Mandatory review & candidate confirmation before submit',
    ],
  },
  {
    id: 'inbox',
    code: 'Module E',
    label: 'Application Inbox',
    description:
      'Authorized Gmail OAuth sync to detect confirmations, assessments, interview invites, and recruiter replies.',
    icon: Inbox,
    status: 'active',
    capabilities: [
      'Authorized Gmail OAuth connection',
      'Automatic status matching across applications',
      'Unified auditable application timeline',
    ],
  },
  {
    id: 'networking',
    code: 'Module F',
    label: 'Career Networking',
    description:
      'Manage recruiter contacts, outreach drafts, and a professional content calendar through authorized integrations.',
    icon: Users,
    status: 'planned',
    capabilities: [
      'Recruiter & contact CRM',
      'Outreach message & connection request drafts',
      'Content calendar & authorized publishing',
    ],
  },
  {
    id: 'analytics',
    code: 'Module G',
    label: 'Analytics',
    description:
      'Track applications prepared vs. submitted, response rates, interview conversions, and resume version performance.',
    icon: BarChart3,
    status: 'planned',
    capabilities: [
      'Match-score distribution & funnel metrics',
      'Resume version performance tracking',
      'Response & interview conversion rates',
    ],
  },
]

export function getModuleById(id: ModuleId): AppModule {
  return APP_MODULES.find((m) => m.id === id) ?? APP_MODULES[0]
}
