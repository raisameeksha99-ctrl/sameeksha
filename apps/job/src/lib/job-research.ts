import type { CandidateProfileForm, WorkMode } from '../types/profile.types.ts'

export type JobEligibilityType =
  | 'home_country'
  | 'foreign_remote'
  | 'foreign_relocation'
  | 'restricted'

export interface JobEligibilityResult {
  eligible: boolean
  type: JobEligibilityType
  label: string
  reason: string
}

export interface ProfileResearchResult {
  homeCountry: string
  homeRegionTokens: string[]
  estimatedYears: number
  seniorityLabel: string
  researchedTitles: string[]
  researchedKeywords: string[]
  searchQueries: string[]
}

export interface ExperienceFitResult {
  compatible: boolean
  points: number
  reason: string | null
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Matches a skill or keyword on word boundaries so "html" never matches "ml" or "javascript" -> "java". */
export function containsWholeTerm(haystack: string, term: string): boolean {
  const clean = term.trim()
  if (!clean) return false
  return new RegExp(`(?:^|[^a-z0-9+#.])${escapeRegex(clean)}(?:$|[^a-z0-9+#.])`, 'i').test(
    haystack
  )
}

const COUNTRY_INDICATORS: Record<string, string[]> = {
  India: [
    'india',
    'delhi ncr',
    'ncr',
    'new delhi',
    'delhi',
    'gurgaon',
    'gurugram',
    'noida',
    'greater noida',
    'faridabad',
    'ghaziabad',
    'manesar',
    'haryana',
    'uttar pradesh',
    'bengaluru',
    'bangalore',
    'mumbai',
    'navi mumbai',
    'thane',
    'hyderabad',
    'pune',
    'chennai',
    'kolkata',
    'ahmedabad',
    'jaipur',
    'kochi',
    'indore',
    'chandigarh',
    'mohali',
    'coimbatore',
    'karnataka',
    'maharashtra',
    'telangana',
    'tamil nadu',
    'inr',
  ],
  'United States': [
    'united states',
    'usa',
    'u.s.',
    'us only',
    'san francisco',
    'new york',
    'seattle',
    'austin',
    'boston',
    'los angeles',
    'chicago',
    'california',
    'texas',
    'usd',
  ],
  'United Kingdom': ['united kingdom', 'uk', 'london', 'manchester', 'edinburgh', 'gbp'],
  Canada: ['canada', 'toronto', 'vancouver', 'montreal', 'ottawa', 'cad'],
  Germany: ['germany', 'berlin', 'munich', 'hamburg', 'frankfurt'],
  Singapore: ['singapore', 'sgd'],
  Australia: ['australia', 'sydney', 'melbourne', 'brisbane', 'aud'],
  UAE: ['uae', 'dubai', 'abu dhabi', 'united arab emirates'],
}

const COUNTRY_REGION_MAP: Record<string, string[]> = {
  India: ['india', 'apac', 'asia', 'asia-pacific', 'south asia'],
  'United States': ['united states', 'usa', 'us', 'north america', 'americas'],
  'United Kingdom': ['united kingdom', 'uk', 'europe', 'emea'],
  Canada: ['canada', 'north america', 'americas'],
  Germany: ['germany', 'europe', 'eu', 'emea', 'dach'],
  Singapore: ['singapore', 'apac', 'sea', 'southeast asia', 'asia'],
  Australia: ['australia', 'apac', 'anz', 'oceania'],
  UAE: ['uae', 'middle east', 'mena', 'emea'],
}

const SKILL_ROLE_FAMILIES: Array<{ skills: string[]; titles: string[] }> = [
  {
    skills: ['react', 'next.js', 'vue', 'angular', 'tailwind', 'tailwind css', 'frontend'],
    titles: ['Frontend Engineer', 'React Developer', 'UI Engineer', 'Frontend Developer'],
  },
  {
    skills: ['typescript', 'javascript', 'node.js', 'express', 'graphql'],
    titles: ['Full Stack Developer', 'JavaScript Engineer', 'TypeScript Developer'],
  },
  {
    skills: ['python', 'django', 'fastapi', 'flask'],
    titles: ['Python Developer', 'Backend Engineer'],
  },
  {
    skills: ['java', 'spring', 'spring boot', 'golang', 'rust', 'c++'],
    titles: ['Backend Engineer', 'Software Engineer'],
  },
  {
    skills: ['supabase', 'firebase', 'postgresql', 'mysql', 'mongodb', 'redis'],
    titles: ['Full Stack Engineer', 'Web Developer'],
  },
  {
    skills: ['docker', 'kubernetes', 'aws', 'gcp', 'azure', 'terraform', 'ci/cd'],
    titles: ['DevOps Engineer', 'Cloud Engineer', 'Site Reliability Engineer'],
  },
  {
    skills: [
      'figma',
      'ui/ux',
      'ux design',
      'interaction design',
      'prototyping',
      'wireframing',
      'information architecture',
      'usability testing',
      'design system',
      'design systems',
      'enterprise ux',
      'product designer',
    ],
    titles: [
      'Product Designer',
      'Senior Product Designer',
      'UX Designer',
      'UI/UX Designer',
      'Interaction Designer',
      'Design Engineer',
    ],
  },
  {
    skills: ['playwright', 'cypress', 'selenium', 'qa', 'test automation'],
    titles: ['QA Engineer', 'SDET', 'Test Automation Engineer'],
  },
  {
    skills: ['pandas', 'spark', 'tableau', 'power bi', 'machine learning', 'pytorch', 'tensorflow'],
    titles: ['Data Analyst', 'Data Engineer', 'Machine Learning Engineer'],
  },
  {
    skills: ['product management', 'product manager', 'roadmap', 'product strategy'],
    titles: ['Product Manager', 'Technical Product Manager'],
  },
  {
    skills: ['seo', 'content marketing', 'growth marketing', 'google analytics'],
    titles: ['Growth Marketer', 'Digital Marketing Specialist'],
  },
  {
    skills: ['talent acquisition', 'recruiting', 'human resources', 'hris'],
    titles: ['Technical Recruiter', 'People Operations Specialist'],
  },
]

const RELOCATION_AND_LIVING_REGEX =
  /\b(relocation\s+(?:assistance|package|support|bonus|allowance|covered|provided|benefits)|visa\s+sponsorship|sponsorship\s+(?:available|provided|offered)|travel\s+and\s+living|living\s+(?:expenses|allowance|stipend)|housing\s+(?:allowance|stipend|provided)|accommodation\s+(?:provided|covered)|willing\s+to\s+relocate|relocate\s+to|global\s+mobility|airfare|flight\s+reimbursement)\b/i

const NO_SPONSORSHIP_REGEX =
  /\b(no\s+visa\s+sponsorship|unable\s+to\s+sponsor|cannot\s+sponsor|without\s+(?:visa\s+)?sponsorship|no\s+relocation|must\s+(?:already\s+)?be\s+(?:legally\s+)?authorized\s+to\s+work\s+in)\b/i

const GLOBAL_REMOTE_REGEX =
  /\b(worldwide|anywhere|work\s+from\s+anywhere|global\s+remote|remote\s*-\s*global|international\s+remote|100%\s+remote|fully\s+remote|async)\b/i

const GEO_LOCK_PATTERNS: Array<{ pattern: RegExp; countries: string[] }> = [
  {
    pattern: /\b(us\s+only|usa\s+only|u\.s\.\s+only|united\s+states\s+only|us\s+citizens?\s+only|must\s+(?:reside|live|be\s+based)\s+in\s+(?:the\s+)?(?:us|usa|united\s+states)|north\s+america\s+only|americas\s+only|est\s+only|pst\s+only)\b/i,
    countries: ['United States', 'Canada'],
  },
  {
    pattern: /\b(uk\s+only|united\s+kingdom\s+only|must\s+(?:reside|live|be\s+based)\s+in\s+(?:the\s+)?uk)\b/i,
    countries: ['United Kingdom'],
  },
  {
    pattern: /\b(eu\s+only|europe\s+only|eea\s+only|european\s+union\s+only|must\s+(?:reside|live|be\s+based)\s+in\s+(?:the\s+)?(?:eu|europe)|emea\s+only)\b/i,
    countries: ['Germany', 'United Kingdom'],
  },
  {
    pattern: /\b(canada\s+only|must\s+(?:reside|live|be\s+based)\s+in\s+canada)\b/i,
    countries: ['Canada'],
  },
  {
    pattern: /\b(australia\s+only|anz\s+only)\b/i,
    countries: ['Australia'],
  },
]

const LOCATION_SYNONYM_GROUPS: string[][] = [
  [
    'delhi ncr',
    'ncr',
    'delhi',
    'new delhi',
    'gurgaon',
    'gurugram',
    'noida',
    'greater noida',
    'faridabad',
    'ghaziabad',
    'manesar',
  ],
  ['bengaluru', 'bangalore'],
  ['gurgaon', 'gurugram'],
  ['mumbai', 'navi mumbai', 'thane'],
]

/** Matches a job location against a filter string with India & Delhi NCR regional expansion. */
export function matchesLocationFilter(
  jobLocation: string | null | undefined,
  filterQuery: string
): boolean {
  const filter = filterQuery.trim().toLowerCase()
  if (!filter) return true
  const loc = (jobLocation ?? '').toLowerCase()
  if (!loc) return false

  if (loc.includes(filter)) return true

  if (filter === 'india') {
    return (COUNTRY_INDICATORS.India ?? []).some(
      (token) => token !== 'inr' && containsWholeTerm(loc, token)
    )
  }

  for (const group of LOCATION_SYNONYM_GROUPS) {
    if (group.some((alias) => filter.includes(alias))) {
      if (group.some((alias) => containsWholeTerm(loc, alias))) {
        return true
      }
    }
  }

  return false
}

/** Infers candidate's home country from location, work authorization, and currency. */
export function inferHomeCountry(profile: CandidateProfileForm): string {
  const signal = `${profile.location} ${profile.workAuthorization} ${profile.salaryCurrency}`
  for (const [country, tokens] of Object.entries(COUNTRY_INDICATORS)) {
    if (tokens.some((token) => containsWholeTerm(signal, token))) {
      return country
    }
  }
  return 'India'
}

/** Estimates total years of work experience from Candidate Profile experience entries. */
export function estimateExperienceYears(profile: CandidateProfileForm): number {
  const currentYear = new Date().getFullYear()
  let totalMonths = 0

  for (const entry of profile.experience) {
    const startYearMatch = entry.startDate.match(/\b(19\d{2}|20\d{2})\b/)
    if (!startYearMatch) continue
    const startYear = Number(startYearMatch[1])
    const endYearMatch = entry.endDate.match(/\b(19\d{2}|20\d{2})\b/)
    const endYear = entry.current || !endYearMatch ? currentYear : Number(endYearMatch[1])
    if (endYear >= startYear) {
      totalMonths += Math.max(6, (endYear - startYear) * 12)
    }
  }

  return Math.round((totalMonths / 12) * 10) / 10
}

function inferSeniorityLabel(profile: CandidateProfileForm, years: number): string {
  const titles = `${profile.headline} ${profile.experience.map((e) => e.role).join(' ')}`.toLowerCase()
  if (/\b(principal|staff|architect|lead|director|head|vp)\b/.test(titles) || years >= 7) {
    return 'Senior / Lead'
  }
  if (/\bsenior\b/.test(titles) || years >= 4) {
    return 'Senior'
  }
  if (years >= 1.5 || profile.experience.length > 0) {
    return 'Mid-level'
  }
  return 'Early-career / Junior'
}

/** Checks whether the job's required seniority/years fits the candidate's experience. */
export function assessExperienceFit(
  job: { title: string; experience_range: string | null; description: string },
  profile: CandidateProfileForm
): ExperienceFitResult {
  const years = estimateExperienceYears(profile)
  const titleLower = job.title.toLowerCase()

  const execTitle = /\b(vp|vice president|director|head of|chief|cxo|cto|cpo)\b/.test(titleLower)
  const staffTitle = /\b(principal|staff|distinguished|fellow)\b/.test(titleLower)
  const internTitle = /\b(intern|internship|trainee|apprentice)\b/.test(titleLower)

  if (execTitle && years < 7) {
    return {
      compatible: false,
      points: -20,
      reason: 'Executive/Director role exceeds current experience',
    }
  }
  if (staffTitle && years < 5) {
    return {
      compatible: false,
      points: -12,
      reason: 'Staff/Principal level typically requires 5+ years',
    }
  }
  if (internTitle && years >= 3) {
    return {
      compatible: false,
      points: -15,
      reason: 'Internship role below experience level',
    }
  }

  const expText = `${job.experience_range ?? ''} ${job.description.slice(0, 1500)}`
  const minYearsMatch = expText.match(/\b(\d{1,2})\s*(?:\+|-\s*\d{1,2}|to\s*\d{1,2})?\s*\+?\s*years?\b/i)
  if (minYearsMatch && years > 0) {
    const requiredMin = Number(minYearsMatch[1])
    if (requiredMin >= years + 4) {
      return {
        compatible: false,
        points: -15,
        reason: `Requires ${requiredMin}+ yrs (profile ~${years} yrs)`,
      }
    }
    if (requiredMin <= years + 1) {
      return {
        compatible: true,
        points: 10,
        reason: 'Experience level matches',
      }
    }
  }

  return { compatible: true, points: 5, reason: null }
}

/** Researches closely matched job titles and keywords from candidate skills, roles, projects, and experience. */
export function researchCandidateJobQueries(
  profile: CandidateProfileForm
): ProfileResearchResult {
  const homeCountry = inferHomeCountry(profile)
  const homeRegionTokens = COUNTRY_REGION_MAP[homeCountry] ?? [homeCountry.toLowerCase()]
  const estimatedYears = estimateExperienceYears(profile)
  const seniorityLabel = inferSeniorityLabel(profile, estimatedYears)

  const titles: string[] = []
  const addTitle = (title: string) => {
    const clean = title.trim()
    if (!clean) return
    if (!titles.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      titles.push(clean)
    }
  }

  for (const role of profile.preferences.targetRoles) {
    addTitle(role)
  }
  if (profile.headline) {
    const firstPart = profile.headline.split(/[|—–-]/)[0]?.trim()
    if (firstPart && firstPart.length <= 50) addTitle(firstPart)
  }
  for (const exp of profile.experience) {
    if (exp.role) addTitle(exp.role)
  }

  const skillBlob = [
    profile.skills.join(', '),
    profile.headline,
    profile.summary,
    profile.experience.map((e) => `${e.role} ${e.highlights}`).join(' '),
    profile.projects.map((p) => `${p.name} ${p.summary}`).join(' '),
    profile.certifications.map((c) => c.name).join(' '),
  ].join('\n')

  for (const family of SKILL_ROLE_FAMILIES) {
    if (family.skills.some((skill) => containsWholeTerm(skillBlob, skill))) {
      for (const title of family.titles) {
        addTitle(title)
      }
    }
  }

  if (titles.length === 0) {
    addTitle('Software Engineer')
    addTitle('Full Stack Developer')
  }

  const researchedKeywords: string[] = []
  for (const item of [...profile.skills, ...titles]) {
    const clean = item.trim()
    if (
      clean &&
      !researchedKeywords.some((k) => k.toLowerCase() === clean.toLowerCase())
    ) {
      researchedKeywords.push(clean)
    }
  }

  const searchQueries = Array.from(
    new Set([
      ...titles.slice(0, 4),
      ...profile.skills.slice(0, 3),
    ])
  ).slice(0, 6)

  return {
    homeCountry,
    homeRegionTokens,
    estimatedYears,
    seniorityLabel,
    researchedTitles: titles.slice(0, 10),
    researchedKeywords: researchedKeywords.slice(0, 18),
    searchQueries,
  }
}

/**
 * Classifies whether a job is usable for the candidate:
 * 1) In candidate's home country
 * 2) Foreign remote accessible from candidate's country/worldwide
 * 3) Foreign onsite/hybrid that covers relocation, visa sponsorship, or travel & living expenses
 */
export function assessJobLocationEligibility(
  job: {
    title: string
    location: string | null
    work_mode: WorkMode | null
    description: string
  },
  profile: CandidateProfileForm
): JobEligibilityResult {
  const homeCountry = inferHomeCountry(profile)
  const homeTokens = COUNTRY_INDICATORS[homeCountry] ?? [homeCountry.toLowerCase()]
  const regionTokens = COUNTRY_REGION_MAP[homeCountry] ?? [homeCountry.toLowerCase()]

  const locText = (job.location ?? '').toLowerCase()
  const fullText = `${job.title}\n${job.location ?? ''}\n${job.description}`

  const isHomeCountry =
    homeTokens.some((tok) => containsWholeTerm(locText, tok)) ||
    profile.preferences.preferredLocations
      .map((l) => l.trim().toLowerCase())
      .filter((l) => l && l !== 'remote' && homeTokens.some((t) => containsWholeTerm(l, t)))
      .some((l) => containsWholeTerm(locText, l))

  if (isHomeCountry) {
    return {
      eligible: true,
      type: 'home_country',
      label: `Home (${homeCountry})`,
      reason: `Located in ${homeCountry}`,
    }
  }

  const offersRelocationOrLiving =
    RELOCATION_AND_LIVING_REGEX.test(fullText) && !NO_SPONSORSHIP_REGEX.test(fullText)

  if (offersRelocationOrLiving) {
    return {
      eligible: true,
      type: 'foreign_relocation',
      label: 'Relocation / Travel & Living',
      reason: 'Mentions relocation, visa sponsorship, or travel & living coverage',
    }
  }

  const isGeoLockedElsewhere = GEO_LOCK_PATTERNS.some(
    (rule) => rule.pattern.test(fullText) && !rule.countries.includes(homeCountry)
  )

  const mentionsOtherCountryOnly = !locText && job.work_mode !== 'remote'
  const matchesHomeRegion = regionTokens.some((tok) => containsWholeTerm(locText, tok))
  const isRemoteRole = job.work_mode === 'remote' || containsWholeTerm(locText, 'remote')

  const explicitlyGlobalOrUnspecifiedRemote =
    isRemoteRole &&
    !isGeoLockedElsewhere &&
    (GLOBAL_REMOTE_REGEX.test(fullText) ||
      matchesHomeRegion ||
      locText === '' ||
      locText === 'remote' ||
      locText.includes('anywhere') ||
      locText.includes('worldwide'))

  if (explicitlyGlobalOrUnspecifiedRemote) {
    return {
      eligible: true,
      type: 'foreign_remote',
      label: 'Cross-Border Remote',
      reason: matchesHomeRegion
        ? `Remote open to ${homeCountry} / region`
        : 'Remote without single-country restriction',
    }
  }

  if (mentionsOtherCountryOnly) {
    return {
      eligible: false,
      type: 'restricted',
      label: 'Restricted (Location Unclear)',
      reason: 'Foreign or unclear location without remote or relocation support',
    }
  }

  return {
    eligible: false,
    type: 'restricted',
    label: 'Restricted (No Remote / Relocation)',
    reason: isGeoLockedElsewhere
      ? `Restricted outside ${homeCountry} without relocation/travel support`
      : 'Foreign onsite/hybrid listing without travel, living, or relocation support',
  }
}
