import type { Json } from '../types/database.types.ts'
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
  type ProjectEntry,
} from '../types/profile.types.ts'

export interface ParsedResumeData {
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
  rawTextPreview: string
}

type SectionKey =
  | 'header'
  | 'summary'
  | 'skills'
  | 'experience'
  | 'education'
  | 'projects'
  | 'certifications'

const SECTION_PATTERNS: { key: Exclude<SectionKey, 'header'>; pattern: RegExp }[] = [
  {
    key: 'summary',
    pattern:
      /^(?:professional\s+summary|executive\s+summary|career\s+summary|summary|profile|about\s+me|about|objective)$/i,
  },
  {
    key: 'skills',
    pattern:
      /^(?:technical\s+skills|core\s+skills|core\s+competencies|key\s+skills|skills\s*&\s*tools|skills|technologies|tech\s+stack|tools)$/i,
  },
  {
    key: 'experience',
    pattern:
      /^(?:work\s+experience|professional\s+experience|employment\s+history|career\s+history|experience|work\s+history)$/i,
  },
  {
    key: 'education',
    pattern: /^(?:education|academic\s+background|academic\s+qualifications|qualifications)$/i,
  },
  {
    key: 'projects',
    pattern: /^(?:projects|key\s+projects|personal\s+projects|selected\s+projects)$/i,
  },
  {
    key: 'certifications',
    pattern: /^(?:certifications|certificates|licenses\s*&\s*certifications|licenses)$/i,
  },
]

const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})\s*[-–—to]+\s*(Present|Current|Now|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})/i

const DEGREE_REGEX =
  /\b(B\.?Tech|M\.?Tech|B\.?E\.?|M\.?E\.?|B\.?Sc|M\.?Sc|B\.?C\.?A|M\.?C\.?A|B\.?B\.?A|M\.?B\.?A|Bachelor|Master|Ph\.?D|Doctorate|Diploma)\b/i

const KNOWN_SKILLS = [
  'TypeScript',
  'JavaScript',
  'React',
  'Next.js',
  'Node.js',
  'Python',
  'Java',
  'Go',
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
  'REST API',
  'Tailwind CSS',
  'HTML',
  'CSS',
  'Docker',
  'Kubernetes',
  'AWS',
  'GCP',
  'Azure',
  'Git',
  'Linux',
  'CI/CD',
  'Figma',
  'Vite',
  'Three.js',
]

function makeId(prefix: string, index: number) {
  return `${prefix}-parsed-${Date.now()}-${index}`
}

const BULLET_CHAR_REGEX = /^[\s•\-*▪▫●○■□▸▹►❖➢➤✔✓·∙\uE000-\uF8FF]+/

/** Cleans PDF/DOCX extracted line text from Private Use Area glyphs and stray spaces. */
export function cleanResumeLineText(line: string): string {
  return line
    .replace(/\u00a0|\u202f|\u200b|\u200c|\u200d|\ufeff/g, ' ')
    .replace(/[\u2010\u2011\u2012]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u25CF\u25CB\u25AA\u25AB\u25A0\u25A1\u25B8\u25B9\u25BA\u2756\u27A2\u2794\u2219]/g, '•')
    .replace(/[\uE000-\uF8FF\uFFFD]/g, '•')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Splits/merges raw highlight lines so wrapped PDF lines rejoin their parent bullet cleanly. */
export function normalizeBulletLines(raw: string): string[] {
  const rawLines = raw
    .split('\n')
    .map((line) => cleanResumeLineText(line))
    .filter(Boolean)

  const bullets: string[] = []
  for (const line of rawLines) {
    const startsWithBullet = BULLET_CHAR_REGEX.test(line)
    const clean = line.replace(BULLET_CHAR_REGEX, '').trim()
    if (!clean) continue

    const prev = bullets[bullets.length - 1]
    const prevEndedSentence = prev ? /[.!?:]$/.test(prev) : true
    const startsLowercase = /^[a-z,(]/.test(clean)

    if (bullets.length === 0 || startsWithBullet || (prevEndedSentence && !startsLowercase)) {
      bullets.push(clean)
    } else {
      bullets[bullets.length - 1] = `${prev} ${clean}`
    }
  }
  return bullets
}

/** Extracts plain text from PDF, DOCX, TXT, or Markdown resume files in-browser. */
export async function extractTextFromResumeFile(file: File): Promise<string> {
  const lower = file.name.toLowerCase()

  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    const [pdfjs, workerModule] = await Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ])
    pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default

    const buffer = await file.arrayBuffer()
    const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise
    const pageTexts: string[] = []

    for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
      const page = await doc.getPage(pageNum)
      const content = await page.getTextContent()

      // Group text items into visual lines by vertical coordinate (transform[5])
      const rows = new Map<number, { x: number; str: string }[]>()
      for (const item of content.items) {
        if (!('str' in item) || !item.str.trim()) continue
        const x = Array.isArray(item.transform) ? Number(item.transform[4] ?? 0) : 0
        const y = Array.isArray(item.transform) ? Math.round(Number(item.transform[5] ?? 0) / 3) * 3 : 0
        const row = rows.get(y) ?? []
        row.push({ x, str: item.str })
        rows.set(y, row)
      }

      const sortedLines = Array.from(rows.entries())
        .sort((a, b) => b[0] - a[0])
        .map(([, items]) =>
          items
            .sort((a, b) => a.x - b.x)
            .map((part) => part.str)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim()
        )
        .filter(Boolean)

      pageTexts.push(sortedLines.join('\n'))
    }

    return pageTexts.join('\n\n')
  }

  if (
    lower.endsWith('.docx') ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const mammoth = await import('mammoth')
    const buffer = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer: buffer })
    return result.value
  }

  if (lower.endsWith('.txt') || lower.endsWith('.md') || file.type.startsWith('text/')) {
    return file.text()
  }

  if (lower.endsWith('.doc') || file.type === 'application/msword') {
    throw new Error(
      'Legacy binary .doc files cannot be parsed in the browser. Please convert to PDF or DOCX to auto-fill, or upload as-is from the Master Resumes tab.'
    )
  }

  throw new Error('Unsupported file format for parsing. Please upload a PDF, DOCX, or TXT resume.')
}

function splitSections(lines: string[]): Record<SectionKey, string[]> {
  const sections: Record<SectionKey, string[]> = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
  }

  let current: SectionKey = 'header'

  for (const rawLine of lines) {
    const cleaned = rawLine.replace(/[:\-–—_]+$/, '').trim()
    const matched = SECTION_PATTERNS.find((entry) => entry.pattern.test(cleaned))
    if (matched) {
      current = matched.key
      continue
    }
    sections[current].push(rawLine)
  }

  return sections
}

function parseHeader(lines: string[], fullText: string) {
  const emailMatch = fullText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)
  const email = emailMatch ? emailMatch[0].trim() : ''

  const phoneCandidates =
    fullText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}/g) ?? []
  const phone =
    phoneCandidates.find((candidate) => {
      const digits = candidate.replace(/\D/g, '')
      return digits.length >= 10 && digits.length <= 15
    })?.trim() ?? ''

  let fullName = ''
  let headline = ''
  let location = ''

  for (const line of lines.slice(0, 6)) {
    const segments = line
      .split(/[|•·]/)
      .map((part) => part.trim())
      .filter(Boolean)

    for (const seg of segments) {
      if (
        !fullName &&
        !seg.includes('@') &&
        !/https?:\/\//i.test(seg) &&
        !/\d{4}/.test(seg) &&
        /^[A-Za-z][A-Za-z.\s'-]{2,45}$/.test(seg) &&
        seg.split(/\s+/).length <= 5
      ) {
        fullName = seg
        continue
      }

      if (
        !location &&
        !seg.includes('@') &&
        !/https?:\/\//i.test(seg) &&
        /^[A-Za-z\s.-]+,\s*[A-Za-z\s.-]{2,30}$/.test(seg)
      ) {
        location = seg
        continue
      }

      if (
        !headline &&
        seg !== fullName &&
        !seg.includes('@') &&
        !/https?:\/\//i.test(seg) &&
        !/\d{7,}/.test(seg) &&
        seg.length >= 6 &&
        seg.length <= 90
      ) {
        headline = seg
      }
    }
  }

  return { fullName, email, phone, location, headline }
}

function parseSkills(skillLines: string[], fullText: string): string[] {
  const found: string[] = []
  const pushUnique = (skill: string) => {
    const clean = skill.replace(/^[-•*]\s*/, '').trim()
    if (!clean || clean.length < 2 || clean.length > 40) return
    if (!found.some((existing) => existing.toLowerCase() === clean.toLowerCase())) {
      found.push(clean)
    }
  }

  for (const line of skillLines) {
    const withoutCategory = line.includes(':') ? line.slice(line.indexOf(':') + 1) : line
    for (const token of withoutCategory.split(/[,|•·;/]/)) {
      pushUnique(token)
    }
  }

  if (found.length === 0) {
    for (const skill of KNOWN_SKILLS) {
      const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      if (new RegExp(`\\b${escaped}\\b`, 'i').test(fullText)) {
        pushUnique(skill)
      }
    }
  }

  return found.slice(0, 40)
}

function parseExperience(lines: string[]): ExperienceEntry[] {
  if (lines.length === 0) return []

  const entries: ExperienceEntry[] = []
  let active: ExperienceEntry | null = null
  let pendingHeading = ''

  const flushActive = () => {
    if (!active) return
    active.highlights = active.highlights.trim()
    if (active.role || active.company || active.highlights) {
      entries.push(active)
    }
    active = null
  }

  for (const line of lines) {
    const dateMatch = line.match(DATE_RANGE_REGEX)
    const isBullet = /^[•\-*▪]/.test(line)

    if (dateMatch && !isBullet) {
      flushActive()
      const startDate = dateMatch[1].trim()
      const rawEnd = dateMatch[2].trim()
      const current = /present|current|now/i.test(rawEnd)
      const headerText = (
        line.replace(dateMatch[0], '').trim() || pendingHeading
      ).replace(/^[|,\-–—\s]+|[|,\-–—\s]+$/g, '')
      pendingHeading = ''

      const parts = headerText
        .split(/\s*(?:\||—|–|@|\bat\b)\s*/i)
        .map((p) => p.trim())
        .filter(Boolean)

      active = {
        id: makeId('exp', entries.length),
        role: parts[0] ?? headerText,
        company: parts[1] ?? '',
        location: parts[2] ?? '',
        startDate,
        endDate: current ? '' : rawEnd,
        current,
        highlights: '',
      }
      continue
    }

    if (!active && !isBullet && line.length <= 90) {
      pendingHeading = pendingHeading ? `${pendingHeading} | ${line}` : line
      continue
    }

    if (active) {
      const cleaned = cleanResumeLineText(line)
      const isBulletLine = BULLET_CHAR_REGEX.test(cleaned)
      const cleanLine = cleaned.replace(BULLET_CHAR_REGEX, '').trim()
      if (!cleanLine) continue

      if (!active.company && !isBulletLine && cleanLine.length <= 60 && !active.highlights) {
        active.company = cleanLine
      } else if (!active.highlights) {
        active.highlights = isBulletLine ? `• ${cleanLine}` : cleanLine
      } else {
        const prevLines = active.highlights.split('\n')
        const lastLine = prevLines[prevLines.length - 1] ?? ''
        const prevEndedSentence = /[.!?:]$/.test(lastLine.trim())
        const startsLowercase = /^[a-z,(]/.test(cleanLine)

        if (isBulletLine || (prevEndedSentence && !startsLowercase)) {
          active.highlights = `${active.highlights}\n• ${cleanLine}`
        } else {
          prevLines[prevLines.length - 1] = `${lastLine} ${cleanLine}`
          active.highlights = prevLines.join('\n')
        }
      }
    }
  }

  flushActive()
  return entries
}

function parseEducation(lines: string[]): EducationEntry[] {
  if (lines.length === 0) return []

  const entries: EducationEntry[] = []
  let active: EducationEntry | null = null

  const flush = () => {
    if (active && (active.institution || active.degree)) {
      entries.push(active)
    }
    active = null
  }

  const applyYears = (entry: EducationEntry, years: string[]) => {
    const first = years[0]
    const last = years[years.length - 1]
    if (years.length >= 2 && first && last) {
      entry.startYear = entry.startYear || first
      entry.endYear = entry.endYear || last
    } else if (years.length === 1 && first && !entry.endYear) {
      entry.endYear = first
    }
  }

  for (const line of lines) {
    const years = Array.from(line.match(/\b(19\d{2}|20\d{2})\b/g) ?? [])
    const degreeMatch = line.match(DEGREE_REGEX)
    const looksLikeInstitution = /\b(university|institute|college|school|academy)\b/i.test(line)

    if (degreeMatch || looksLikeInstitution) {
      if (active && ((active.degree && degreeMatch) || (active.institution && looksLikeInstitution))) {
        flush()
      }
      if (!active) {
        active = {
          id: makeId('edu', entries.length),
          institution: '',
          degree: '',
          field: '',
          startYear: '',
          endYear: '',
          grade: '',
        }
      }

      const cleanText = line.replace(DATE_RANGE_REGEX, '').trim()
      if (degreeMatch && !active.degree) {
        active.degree = cleanText
      } else if (!active.institution) {
        active.institution = cleanText
      }

      applyYears(active, years)
      continue
    }

    if (active) {
      if (years.length > 0) {
        applyYears(active, years)
      } else if (!active.field && line.length <= 60) {
        active.field = line
      }
    }
  }

  flush()
  return entries
}

function parseProjects(lines: string[]): ProjectEntry[] {
  if (lines.length === 0) return []
  const entries: ProjectEntry[] = []
  let active: ProjectEntry | null = null

  for (const line of lines) {
    const isBullet = /^[•\-*▪]/.test(line)
    const urlMatch = line.match(/https?:\/\/\S+/i)

    if (!isBullet && line.length <= 80 && (!active || active.summary.length > 0)) {
      if (active) entries.push(active)
      active = {
        id: makeId('proj', entries.length),
        name: line.replace(urlMatch?.[0] ?? '', '').replace(/[|–—-]+$/, '').trim(),
        role: '',
        url: urlMatch?.[0] ?? '',
        summary: '',
      }
      continue
    }

    if (active) {
      if (urlMatch && !active.url) active.url = urlMatch[0]
      const clean = line.replace(/^[•\-*▪]\s*/, '')
      active.summary = active.summary ? `${active.summary} ${clean}` : clean
    }
  }

  if (active) entries.push(active)
  return entries
}

function parseCertifications(lines: string[]): CertificationEntry[] {
  return lines
    .map((line) => line.replace(/^[•\-*▪]\s*/, '').trim())
    .filter((line) => line.length >= 3)
    .slice(0, 15)
    .map((line, index) => {
      const yearMatch = line.match(/\b(19\d{2}|20\d{2})\b/)
      const parts = line
        .replace(yearMatch?.[0] ?? '', '')
        .split(/\s*[|–—-]\s*/)
        .map((p) => p.trim())
        .filter(Boolean)

      return {
        id: makeId('cert', index),
        name: parts[0] ?? line,
        issuer: parts[1] ?? '',
        year: yearMatch?.[1] ?? '',
        url: '',
      }
    })
}

/** Parses extracted plain text from a resume into structured Candidate Profile fields. */
export function parseResumeText(rawText: string): ParsedResumeData {
  const normalized = rawText.replace(/\r\n?/g, '\n')
  const lines = normalized
    .split('\n')
    .map((line) => cleanResumeLineText(line))
    .filter(Boolean)

  const sections = splitSections(lines)
  const header = parseHeader(sections.header, normalized)

  return {
    fullName: header.fullName,
    email: header.email,
    phone: header.phone,
    location: header.location,
    headline: header.headline,
    summary: sections.summary.join(' '),
    skills: parseSkills(sections.skills, normalized),
    experience: parseExperience(sections.experience),
    education: parseEducation(sections.education),
    projects: parseProjects(sections.projects),
    certifications: parseCertifications(sections.certifications),
    rawTextPreview: normalized.slice(0, 1200).trim(),
  }
}

/** Serializes ParsedResumeData for storing in master_resumes.parsed_content. */
export function parsedResumeToJson(parsed: ParsedResumeData): Json {
  return {
    fullName: parsed.fullName,
    email: parsed.email,
    phone: parsed.phone,
    location: parsed.location,
    headline: parsed.headline,
    summary: parsed.summary,
    skills: parsed.skills,
    experience: parsed.experience.map((item) => ({ ...item }) as unknown as Json),
    education: parsed.education.map((item) => ({ ...item }) as unknown as Json),
    projects: parsed.projects.map((item) => ({ ...item }) as unknown as Json),
    certifications: parsed.certifications.map((item) => ({ ...item }) as unknown as Json),
    rawTextPreview: parsed.rawTextPreview,
  }
}

/** Restores ParsedResumeData from master_resumes.parsed_content when available. */
export function jsonToParsedResume(value: Json): ParsedResumeData | null {
  if (!isJsonObject(value)) return null
  const fullName = jsonString(value, 'fullName')
  const email = jsonString(value, 'email')
  const phone = jsonString(value, 'phone')
  const location = jsonString(value, 'location')
  const headline = jsonString(value, 'headline')
  const summary = jsonString(value, 'summary')
  const skills = parseStringArray(value.skills)

  const experience = parseJsonArray(value.experience, (raw, idx) => ({
    id: jsonString(raw, 'id') || makeId('exp', idx),
    company: jsonString(raw, 'company'),
    role: jsonString(raw, 'role'),
    location: jsonString(raw, 'location'),
    startDate: jsonString(raw, 'startDate'),
    endDate: jsonString(raw, 'endDate'),
    current: jsonBool(raw, 'current'),
    highlights: jsonString(raw, 'highlights'),
  }))
  const education = parseJsonArray(value.education, (raw, idx) => ({
    id: jsonString(raw, 'id') || makeId('edu', idx),
    institution: jsonString(raw, 'institution'),
    degree: jsonString(raw, 'degree'),
    field: jsonString(raw, 'field'),
    startYear: jsonString(raw, 'startYear'),
    endYear: jsonString(raw, 'endYear'),
    grade: jsonString(raw, 'grade'),
  }))
  const projects = parseJsonArray(value.projects, (raw, idx) => ({
    id: jsonString(raw, 'id') || makeId('proj', idx),
    name: jsonString(raw, 'name'),
    role: jsonString(raw, 'role'),
    url: jsonString(raw, 'url'),
    summary: jsonString(raw, 'summary'),
  }))
  const certifications = parseJsonArray(value.certifications, (raw, idx) => ({
    id: jsonString(raw, 'id') || makeId('cert', idx),
    name: jsonString(raw, 'name'),
    issuer: jsonString(raw, 'issuer'),
    year: jsonString(raw, 'year'),
    url: jsonString(raw, 'url'),
  }))

  const hasContent =
    Boolean(fullName || email || phone || location || headline || summary) ||
    skills.length > 0 ||
    experience.length > 0 ||
    education.length > 0

  if (!hasContent) return null

  return {
    fullName,
    email,
    phone,
    location,
    headline,
    summary,
    skills,
    experience,
    education,
    projects,
    certifications,
    rawTextPreview: jsonString(value, 'rawTextPreview'),
  }
}

/** Merges parsed resume details into CandidateProfileForm under user-selected strategy. */
export function mergeParsedIntoProfile(
  current: CandidateProfileForm,
  parsed: ParsedResumeData,
  mode: 'fill-empty' | 'replace'
): CandidateProfileForm {
  const pickText = (existing: string, extracted: string) => {
    if (!extracted.trim()) return existing
    if (mode === 'replace') return extracted
    return existing.trim() ? existing : extracted
  }

  const mergedSkills = [...current.skills]
  for (const skill of parsed.skills) {
    if (!mergedSkills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      mergedSkills.push(skill)
    }
  }

  const pickList = <T>(existing: T[], extracted: T[]) => {
    if (extracted.length === 0) return existing
    if (mode === 'replace') return extracted
    return existing.length > 0 ? existing : extracted
  }

  return {
    ...current,
    fullName: pickText(current.fullName, parsed.fullName),
    email: pickText(current.email, parsed.email),
    phone: pickText(current.phone, parsed.phone),
    location: pickText(current.location, parsed.location),
    headline: pickText(current.headline, parsed.headline),
    summary: pickText(current.summary, parsed.summary),
    skills: mode === 'replace' && parsed.skills.length > 0 ? parsed.skills : mergedSkills,
    experience: pickList(current.experience, parsed.experience),
    education: pickList(current.education, parsed.education),
    projects: pickList(current.projects, parsed.projects),
    certifications: pickList(current.certifications, parsed.certifications),
  }
}
