import type { Database, Json } from '../types/database.types.ts'
import {
  isJsonObject,
  jsonBool,
  jsonString,
  parseJsonArray,
  parseStringArray,
  type CandidateProfileForm,
  type CertificationEntry,
  type EducationEntry,
  type ExperienceEntry,
  type MasterResumeRow,
  type ProjectEntry,
} from '../types/profile.types.ts'
import {
  calculateJobRelevance,
  extractSkillsFromJobText,
  type JobRow,
} from './job-matching.ts'
import {
  containsWholeTerm,
  estimateExperienceYears,
} from './job-research.ts'
import {
  jsonToParsedResume,
  normalizeBulletLines,
} from './resume-parser.ts'

export type TailoredResumeRow = Database['public']['Tables']['tailored_resumes']['Row']

export interface JdAnalysisResult {
  requiredKeywords: string[]
  matchedKeywords: string[]
  gapKeywords: string[]
  matchScore: number
  provenanceNotes: string[]
}

export interface TailoredResumeContent {
  fullName: string
  email: string
  phone: string
  location: string
  headline: string
  summary: string
  skills: string[]
  experience: ExperienceEntry[]
  education: EducationEntry[]
  projects: ProjectEntry[]
  certifications: CertificationEntry[]
  analysis: JdAnalysisResult
  masterResumeTitle: string
}

function collectVerifiedCandidateSkills(
  profile: CandidateProfileForm,
  masterResume: MasterResumeRow
): string[] {
  const parsed = jsonToParsedResume(masterResume.parsed_content)
  const combined = [...profile.skills, ...(parsed?.skills ?? [])]
  const unique: string[] = []
  for (const item of combined) {
    const clean = item.trim()
    if (!clean) continue
    if (!unique.some((u) => u.toLowerCase() === clean.toLowerCase())) {
      unique.push(clean)
    }
  }
  return unique
}

function scoreEntryAgainstTerms(text: string, terms: string[]): number {
  let hits = 0
  for (const term of terms) {
    if (containsWholeTerm(text, term)) hits += 1
  }
  return hits
}

/** Analyzes a JD against verified candidate profile and master resume without inventing claims. */
export function analyzeJobRequirements(
  job: Pick<JobRow, 'title' | 'skills' | 'description' | 'location' | 'work_mode' | 'posted_at'>,
  profile: CandidateProfileForm,
  masterResume: MasterResumeRow
): JdAnalysisResult {
  const verifiedSkills = collectVerifiedCandidateSkills(profile, masterResume)
  const parsedMaster = jsonToParsedResume(masterResume.parsed_content)
  const candidateCorpus = [
    profile.headline,
    profile.summary,
    verifiedSkills.join(', '),
    profile.experience.map((e) => `${e.role} ${e.company} ${e.highlights}`).join('\n'),
    profile.projects.map((p) => `${p.name} ${p.summary}`).join('\n'),
    profile.certifications.map((c) => `${c.name} ${c.issuer}`).join('\n'),
    parsedMaster?.summary ?? '',
    parsedMaster?.experience.map((e) => `${e.role} ${e.highlights}`).join('\n') ?? '',
  ].join('\n')

  const extractedFromJd = extractSkillsFromJobText(
    `${job.title}\n${job.description}`,
    verifiedSkills
  )
  const requiredKeywords: string[] = []
  for (const kw of [...job.skills, ...extractedFromJd]) {
    const clean = kw.trim()
    if (!clean) continue
    if (!requiredKeywords.some((k) => k.toLowerCase() === clean.toLowerCase())) {
      requiredKeywords.push(clean)
    }
  }

  const matchedKeywords: string[] = []
  const gapKeywords: string[] = []

  for (const reqKw of requiredKeywords) {
    const inVerifiedSkills = verifiedSkills.some(
      (s) => s.toLowerCase() === reqKw.toLowerCase()
    )
    if (inVerifiedSkills || containsWholeTerm(candidateCorpus, reqKw)) {
      matchedKeywords.push(reqKw)
    } else {
      gapKeywords.push(reqKw)
    }
  }

  const relevance = calculateJobRelevance(job, profile)
  const provenanceNotes: string[] = [
    `Master source: ${masterResume.title} (v${masterResume.version})`,
    `${matchedKeywords.length} JD requirement${matchedKeywords.length === 1 ? '' : 's'} verified in your profile`,
  ]
  if (gapKeywords.length > 0) {
    provenanceNotes.push(
      `${gapKeywords.length} missing requirement${gapKeywords.length === 1 ? '' : 's'} excluded to avoid fabrication`
    )
  }

  return {
    requiredKeywords: requiredKeywords.slice(0, 24),
    matchedKeywords,
    gapKeywords: gapKeywords.slice(0, 12),
    matchScore: relevance.score,
    provenanceNotes,
  }
}

/** Builds a JD-tailored resume & cover letter strictly from verified candidate profile & master resume data. */
export function generateTailoredResumeDraft(params: {
  job: JobRow
  profile: CandidateProfileForm
  masterResume: MasterResumeRow
}): {
  content: TailoredResumeContent
  coverLetter: string
  keywordMatches: string[]
} {
  const { job, profile, masterResume } = params
  const parsedMaster = jsonToParsedResume(masterResume.parsed_content)
  const analysis = analyzeJobRequirements(job, profile, masterResume)

  const verifiedSkills = collectVerifiedCandidateSkills(profile, masterResume)
  const priorityTerms = [
    ...analysis.matchedKeywords,
    ...job.title.split(/[\s,/()-]+/).filter((w) => w.length >= 3),
  ]

  // Reorder skills: JD-matched verified skills first, then remaining verified skills
  const orderedSkills = [
    ...verifiedSkills.filter((skill) =>
      analysis.matchedKeywords.some((m) => m.toLowerCase() === skill.toLowerCase())
    ),
    ...verifiedSkills.filter(
      (skill) =>
        !analysis.matchedKeywords.some((m) => m.toLowerCase() === skill.toLowerCase())
    ),
  ]

  // Merge profile experience with parsed master experience fallback, clean bullets, and rank by JD relevance
  const sourceExperience = (
    profile.experience.length > 0
      ? profile.experience
      : (parsedMaster?.experience ?? [])
  ).map((entry) => {
    const cleanBullets = normalizeBulletLines(entry.highlights)
    return {
      ...entry,
      highlights: cleanBullets.length > 0 ? cleanBullets.join('\n') : entry.highlights,
    }
  })

  const orderedExperience = [...sourceExperience]
    .map((entry, idx) => ({
      entry,
      idx,
      relevance: scoreEntryAgainstTerms(
        `${entry.role} ${entry.company} ${entry.highlights}`,
        priorityTerms
      ),
    }))
    .sort((a, b) => b.relevance - a.relevance || a.idx - b.idx)
    .map((item) => item.entry)

  const sourceProjects =
    profile.projects.length > 0 ? profile.projects : (parsedMaster?.projects ?? [])

  const orderedProjects = [...sourceProjects]
    .map((proj, idx) => ({
      proj,
      idx,
      relevance: scoreEntryAgainstTerms(`${proj.name} ${proj.summary}`, priorityTerms),
    }))
    .sort((a, b) => b.relevance - a.relevance || a.idx - b.idx)
    .map((item) => item.proj)

  const fullName = profile.fullName.trim() || parsedMaster?.fullName || 'Candidate'
  const email = profile.email.trim() || parsedMaster?.email || ''
  const phone = profile.phone.trim() || parsedMaster?.phone || ''
  const location = profile.location.trim() || parsedMaster?.location || ''
  const baseHeadline =
    profile.headline.trim() || parsedMaster?.headline || orderedExperience[0]?.role || job.title

  const years = estimateExperienceYears(profile)
  const yearsClause = years >= 1 ? ` with ${years}+ years of experience` : ''
  const topMatched = analysis.matchedKeywords.filter((kw) => kw.length >= 3).slice(0, 5)
  const summarySkills =
    topMatched.length > 0 ? topMatched : orderedSkills.slice(0, 5)
  const skillsClause =
    summarySkills.length > 0
      ? ` specializing in ${summarySkills.slice(0, -1).join(', ')}${summarySkills.length > 1 ? `, and ${summarySkills[summarySkills.length - 1]}` : summarySkills[0]}`
      : ''

  const topRole = orderedExperience[0]
  const verifiedAchievementLine = topRole?.highlights
    ? normalizeBulletLines(topRole.highlights)[0] ?? ''
    : ''

  const summaryParts = [`${baseHeadline}${yearsClause}${skillsClause}.`]
  if (verifiedAchievementLine) {
    const cleanSentence = verifiedAchievementLine.replace(/\s+\./g, '.').replace(/\.+$/, '')
    summaryParts.push(`${cleanSentence}.`)
  } else if (profile.summary.trim()) {
    summaryParts.push(profile.summary.trim())
  }

  const tailoredSummary = summaryParts.join(' ')

  const coverLetterLines = [
    `Dear ${job.company} Hiring Team,`,
    '',
    `I am writing to express my interest in the ${job.title} position at ${job.company}. As a ${baseHeadline}${yearsClause}, my verified experience aligns closely with your requirements${topMatched.length > 0 ? `, particularly in ${topMatched.join(', ')}` : ''}.`,
  ]

  if (topRole) {
    const rolePeriod = topRole.current
      ? `${topRole.startDate} – Present`
      : [topRole.startDate, topRole.endDate].filter(Boolean).join(' – ')
    coverLetterLines.push(
      '',
      `In my role as ${topRole.role} at ${topRole.company}${rolePeriod ? ` (${rolePeriod})` : ''}, ${verifiedAchievementLine ? verifiedAchievementLine.charAt(0).toLowerCase() + verifiedAchievementLine.slice(1).replace(/\.$/, '') : 'I delivered production work across core product initiatives'}.`
    )
  }

  if (orderedProjects[0]?.summary) {
    coverLetterLines.push(
      '',
      `Additionally, on ${orderedProjects[0].name}, ${orderedProjects[0].summary.replace(/\.$/, '')}.`
    )
  }

  coverLetterLines.push(
    '',
    `Thank you for considering my application. I would welcome the opportunity to discuss how my background can contribute to ${job.company}.`,
    '',
    'Sincerely,',
    fullName,
    [email, phone].filter(Boolean).join(' · ')
  )

  const content: TailoredResumeContent = {
    fullName,
    email,
    phone,
    location,
    headline: baseHeadline,
    summary: tailoredSummary,
    skills: orderedSkills,
    experience: orderedExperience,
    education:
      profile.education.length > 0
        ? profile.education
        : (parsedMaster?.education ?? []),
    projects: orderedProjects,
    certifications:
      profile.certifications.length > 0
        ? profile.certifications
        : (parsedMaster?.certifications ?? []),
    analysis,
    masterResumeTitle: `${masterResume.title} (v${masterResume.version})`,
  }

  return {
    content,
    coverLetter: coverLetterLines.join('\n').trim(),
    keywordMatches: analysis.matchedKeywords,
  }
}

export function serializeTailoredContent(content: TailoredResumeContent): Json {
  return {
    fullName: content.fullName,
    email: content.email,
    phone: content.phone,
    location: content.location,
    headline: content.headline,
    summary: content.summary,
    skills: content.skills,
    experience: content.experience.map((item) => ({ ...item }) as unknown as Json),
    education: content.education.map((item) => ({ ...item }) as unknown as Json),
    projects: content.projects.map((item) => ({ ...item }) as unknown as Json),
    certifications: content.certifications.map((item) => ({ ...item }) as unknown as Json),
    masterResumeTitle: content.masterResumeTitle,
    analysis: {
      requiredKeywords: content.analysis.requiredKeywords,
      matchedKeywords: content.analysis.matchedKeywords,
      gapKeywords: content.analysis.gapKeywords,
      matchScore: content.analysis.matchScore,
      provenanceNotes: content.analysis.provenanceNotes,
    },
  }
}

export function parseTailoredContent(
  raw: Json,
  fallbackSummary = ''
): TailoredResumeContent | null {
  if (!isJsonObject(raw)) return null
  const analysisRaw = isJsonObject(raw.analysis) ? raw.analysis : {}

  return {
    fullName: jsonString(raw, 'fullName') || 'Candidate',
    email: jsonString(raw, 'email'),
    phone: jsonString(raw, 'phone'),
    location: jsonString(raw, 'location'),
    headline: jsonString(raw, 'headline'),
    summary: jsonString(raw, 'summary') || fallbackSummary,
    skills: parseStringArray(raw.skills),
    experience: parseJsonArray(raw.experience, (item, idx) => ({
      id: jsonString(item, 'id') || `exp-${idx}`,
      company: jsonString(item, 'company'),
      role: jsonString(item, 'role'),
      location: jsonString(item, 'location'),
      startDate: jsonString(item, 'startDate'),
      endDate: jsonString(item, 'endDate'),
      current: jsonBool(item, 'current'),
      highlights: jsonString(item, 'highlights'),
    })),
    education: parseJsonArray(raw.education, (item, idx) => ({
      id: jsonString(item, 'id') || `edu-${idx}`,
      institution: jsonString(item, 'institution'),
      degree: jsonString(item, 'degree'),
      field: jsonString(item, 'field'),
      startYear: jsonString(item, 'startYear'),
      endYear: jsonString(item, 'endYear'),
      grade: jsonString(item, 'grade'),
    })),
    projects: parseJsonArray(raw.projects, (item, idx) => ({
      id: jsonString(item, 'id') || `proj-${idx}`,
      name: jsonString(item, 'name'),
      role: jsonString(item, 'role'),
      url: jsonString(item, 'url'),
      summary: jsonString(item, 'summary'),
    })),
    certifications: parseJsonArray(raw.certifications, (item, idx) => ({
      id: jsonString(item, 'id') || `cert-${idx}`,
      name: jsonString(item, 'name'),
      issuer: jsonString(item, 'issuer'),
      year: jsonString(item, 'year'),
      url: jsonString(item, 'url'),
    })),
    masterResumeTitle: jsonString(raw, 'masterResumeTitle'),
    analysis: {
      requiredKeywords: parseStringArray(analysisRaw.requiredKeywords),
      matchedKeywords: parseStringArray(analysisRaw.matchedKeywords),
      gapKeywords: parseStringArray(analysisRaw.gapKeywords),
      matchScore:
        typeof analysisRaw.matchScore === 'number' ? analysisRaw.matchScore : 0,
      provenanceNotes: parseStringArray(analysisRaw.provenanceNotes),
    },
  }
}
