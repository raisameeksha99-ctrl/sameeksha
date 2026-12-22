import type { WorkMode } from '../types/profile.types.ts'
import { extractSkillsFromJobText } from './job-matching.ts'

export interface FetchedJobDetails {
  title: string
  company: string
  sourcePortal: string
  location: string
  workMode: WorkMode | ''
  experienceRange: string
  salaryRange: string
  postedAt: string
  skillsText: string
  description: string
  fetchedVia: string
}

/** Strips HTML tags and common entities while preserving line breaks across blocks. */
export function stripHtmlToText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/(p|div|li|h\d|br|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

/** Infers the source portal key from a job listing URL hostname. */
export function detectPortalFromUrl(rawUrl: string): string {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase()
    if (host.includes('linkedin.com')) return 'linkedin'
    if (host.includes('naukri.com')) return 'naukri'
    if (host.includes('wellfound.com') || host.includes('angel.co')) return 'wellfound'
    if (host.includes('indeed.')) return 'indeed'
    if (host.includes('greenhouse.io')) return 'greenhouse'
    if (host.includes('lever.co')) return 'lever'
    if (host.includes('smartrecruiters.com')) return 'smartrecruiters'
    if (host.includes('ashbyhq.com')) return 'ashby'
    return 'company-career'
  } catch {
    return 'company-career'
  }
}

export function inferWorkMode(text: string): WorkMode | '' {
  if (/\bhybrid\b/i.test(text)) return 'hybrid'
  if (/\bremote\b|\btelecommute\b|\bwork from home\b/i.test(text)) return 'remote'
  if (/\bonsite\b|\bon-site\b|\bin[- ]office\b/i.test(text)) return 'onsite'
  return ''
}

export function inferExperienceRange(text: string): string {
  const match = text.match(/\b(\d{1,2}\s*[-–+to]{1,3}\s*\d{0,2}\s*\+?\s*years?)\b/i)
  return match ? match[1].replace(/\s+/g, ' ').trim() : ''
}

export function toDateInputValue(rawDate: string | undefined | null): string {
  if (!rawDate) return ''
  const ts = Date.parse(rawDate)
  if (Number.isNaN(ts)) return ''
  return new Date(ts).toISOString().slice(0, 10)
}

function findJobPostingJsonLd(node: unknown): Record<string, unknown> | null {
  if (!node || typeof node !== 'object') return null
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findJobPostingJsonLd(item)
      if (found) return found
    }
    return null
  }

  const record = node as Record<string, unknown>
  const typeVal = record['@type']
  if (
    typeVal === 'JobPosting' ||
    (Array.isArray(typeVal) && typeVal.includes('JobPosting'))
  ) {
    return record
  }

  if (record['@graph']) {
    return findJobPostingJsonLd(record['@graph'])
  }
  return null
}

function extractLocationFromJsonLd(jobLocation: unknown): string {
  const first = Array.isArray(jobLocation) ? jobLocation[0] : jobLocation
  if (!first || typeof first !== 'object') return ''
  const addr = (first as Record<string, unknown>).address
  if (!addr || typeof addr !== 'object') return ''
  const a = addr as Record<string, unknown>
  return [a.addressLocality, a.addressRegion, a.addressCountry]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .join(', ')
}

function extractSalaryFromJsonLd(baseSalary: unknown): string {
  if (!baseSalary || typeof baseSalary !== 'object') return ''
  const sal = baseSalary as Record<string, unknown>
  const currency = typeof sal.currency === 'string' ? sal.currency : ''
  const value = sal.value
  if (typeof value === 'number' || typeof value === 'string') {
    return `${currency} ${value}`.trim()
  }
  if (value && typeof value === 'object') {
    const v = value as Record<string, unknown>
    const min = v.minValue ?? v.value
    const max = v.maxValue
    if (min && max) return `${currency} ${min} - ${max}`.trim()
    if (min) return `${currency} ${min}`.trim()
  }
  return ''
}

function getMetaTagContent(html: string, attrName: string, attrVal: string): string {
  const regex = new RegExp(
    `<meta[^>]+${attrName}=["']${attrVal}["'][^>]+content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]+${attrName}=["']${attrVal}["']`,
    'i'
  )
  const match = html.match(regex)
  return stripHtmlToText(match?.[1] ?? match?.[2] ?? '')
}

/** Extracts structured job posting details from raw HTML (JSON-LD JobPosting + OpenGraph fallback). */
export function extractJobDetailsFromHtml(
  html: string,
  url: string,
  candidateSkills: string[] = []
): FetchedJobDetails {
  const sourcePortal = detectPortalFromUrl(url)
  const jsonLdMatches = html.matchAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  )

  for (const match of jsonLdMatches) {
    try {
      const parsed = JSON.parse(match[1].trim()) as unknown
      const posting = findJobPostingJsonLd(parsed)
      if (!posting) continue

      const title = typeof posting.title === 'string' ? stripHtmlToText(posting.title) : ''
      const org = posting.hiringOrganization as Record<string, unknown> | undefined
      const company = typeof org?.name === 'string' ? stripHtmlToText(org.name) : ''
      const rawDesc =
        typeof posting.description === 'string' ? stripHtmlToText(posting.description) : ''
      const location = extractLocationFromJsonLd(posting.jobLocation)
      const isRemote = posting.jobLocationType === 'TELECOMMUTE'
      const workMode: WorkMode | '' = isRemote
        ? 'remote'
        : inferWorkMode(`${title} ${location} ${rawDesc}`)
      const skills = extractSkillsFromJobText(`${title}\n${rawDesc}`, candidateSkills)

      return {
        title,
        company,
        sourcePortal,
        location: location || (isRemote ? 'Remote' : ''),
        workMode,
        experienceRange: inferExperienceRange(rawDesc),
        salaryRange: extractSalaryFromJsonLd(posting.baseSalary),
        postedAt: toDateInputValue(
          typeof posting.datePosted === 'string' ? posting.datePosted : undefined
        ),
        skillsText: skills.join(', '),
        description: rawDesc.slice(0, 6000),
        fetchedVia: 'JSON-LD JobPosting',
      }
    } catch {
      // Try next script tag
    }
  }

  const ogTitle = getMetaTagContent(html, 'property', 'og:title')
  const htmlTitleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const rawTitle = ogTitle || stripHtmlToText(htmlTitleMatch?.[1] ?? '')
  const ogSite = getMetaTagContent(html, 'property', 'og:site_name')
  const ogDesc =
    getMetaTagContent(html, 'property', 'og:description') ||
    getMetaTagContent(html, 'name', 'description')

  const mainMatch =
    html.match(/<main[^>]*>([\s\S]*?)<\/main>/i) ||
    html.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
    html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)
  const bodyText = stripHtmlToText(mainMatch?.[1] ?? '')
  const description = (bodyText.length > ogDesc.length ? bodyText : ogDesc).slice(0, 6000)

  const titleParts = rawTitle.split(/\s*(?:\||-|—| at )\s*/i).filter(Boolean)
  const title = titleParts[0] ?? ''
  const company = ogSite || titleParts[1] || ''
  const skills = extractSkillsFromJobText(`${title}\n${description}`, candidateSkills)

  return {
    title,
    company,
    sourcePortal,
    location: '',
    workMode: inferWorkMode(`${title} ${description}`),
    experienceRange: inferExperienceRange(description),
    salaryRange: '',
    postedAt: '',
    skillsText: skills.join(', '),
    description,
    fetchedVia: 'HTML page parser',
  }
}
