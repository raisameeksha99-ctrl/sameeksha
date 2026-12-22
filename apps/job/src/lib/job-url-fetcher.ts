import type { WorkMode } from '../types/profile.types.ts'
import { extractSkillsFromJobText } from './job-matching.ts'
import {
  type FetchedJobDetails,
  detectPortalFromUrl,
  extractJobDetailsFromHtml,
  inferExperienceRange,
  inferWorkMode,
  stripHtmlToText,
  toDateInputValue,
} from './job-url-parser.ts'
import { requireSupabaseClient } from './supabase.ts'

export {
  type FetchedJobDetails,
  detectPortalFromUrl,
  extractJobDetailsFromHtml,
  stripHtmlToText,
}

async function tryFetchSmartRecruitersUrl(
  parsedUrl: URL,
  candidateSkills: string[]
): Promise<FetchedJobDetails | null> {
  if (!parsedUrl.hostname.toLowerCase().includes('smartrecruiters.com')) return null
  const parts = parsedUrl.pathname.split('/').filter(Boolean)
  if (parts.length < 2) return null

  const companySlug = parts[0]
  const jobIdPart = parts[1].split('-')[0]
  if (!companySlug || !jobIdPart) return null

  const res = await fetch(
    `https://api.smartrecruiters.com/v1/companies/${encodeURIComponent(companySlug)}/postings/${encodeURIComponent(jobIdPart)}`
  )
  if (!res.ok) return null

  const data = (await res.json()) as {
    name?: string
    releasedDate?: string
    company?: { name?: string }
    location?: { fullLocation?: string; city?: string; remote?: boolean; hybrid?: boolean }
    jobAd?: { sections?: Record<string, { text?: string }> }
  }

  const description = Object.values(data.jobAd?.sections ?? {})
    .map((sec) => stripHtmlToText(sec?.text ?? ''))
    .filter(Boolean)
    .join('\n\n')
    .slice(0, 6000)

  const title = data.name?.trim() ?? ''
  const skills = extractSkillsFromJobText(`${title}\n${description}`, candidateSkills)
  const workMode: WorkMode | '' = data.location?.remote
    ? 'remote'
    : data.location?.hybrid
      ? 'hybrid'
      : 'onsite'

  return {
    title,
    company: data.company?.name?.trim() || companySlug,
    sourcePortal: 'smartrecruiters',
    location:
      data.location?.fullLocation?.replace(/,\s*,/g, ',').trim() ||
      data.location?.city ||
      '',
    workMode,
    experienceRange: inferExperienceRange(description),
    salaryRange: '',
    postedAt: toDateInputValue(data.releasedDate),
    skillsText: skills.join(', '),
    description,
    fetchedVia: 'SmartRecruiters API',
  }
}

async function tryFetchAshbyUrl(
  parsedUrl: URL,
  candidateSkills: string[]
): Promise<FetchedJobDetails | null> {
  if (!parsedUrl.hostname.toLowerCase().includes('ashbyhq.com')) return null
  const parts = parsedUrl.pathname.split('/').filter(Boolean)
  if (parts.length < 2) return null

  const [companySlug, jobId] = parts
  const res = await fetch(
    `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(companySlug)}`
  )
  if (!res.ok) return null

  const data = (await res.json()) as {
    jobs?: Array<{
      id?: string
      title?: string
      location?: string
      isRemote?: boolean
      workplaceType?: string
      publishedAt?: string
      jobUrl?: string
      descriptionPlain?: string
      descriptionHtml?: string
    }>
  }

  const match = (data.jobs ?? []).find(
    (j) => j.id === jobId || j.jobUrl?.includes(jobId)
  )
  if (!match) return null

  const description = (
    match.descriptionPlain || stripHtmlToText(match.descriptionHtml ?? '')
  ).slice(0, 6000)
  const title = match.title?.trim() ?? ''
  const skills = extractSkillsFromJobText(`${title}\n${description}`, candidateSkills)
  const workplace = (match.workplaceType ?? '').toLowerCase()
  const workMode: WorkMode | '' =
    match.isRemote || workplace === 'remote'
      ? 'remote'
      : workplace === 'hybrid'
        ? 'hybrid'
        : workplace === 'onsite'
          ? 'onsite'
          : inferWorkMode(description)

  return {
    title,
    company: companySlug.charAt(0).toUpperCase() + companySlug.slice(1),
    sourcePortal: 'ashby',
    location: match.location?.trim() || '',
    workMode,
    experienceRange: inferExperienceRange(description),
    salaryRange: '',
    postedAt: toDateInputValue(match.publishedAt),
    skillsText: skills.join(', '),
    description,
    fetchedVia: 'Ashby API',
  }
}

/** Fetches job details from an attached job URL using direct ATS APIs or the fetch-job-url Edge Function. */
export async function fetchJobDetailsFromUrl(
  rawUrl: string,
  candidateSkills: string[] = []
): Promise<FetchedJobDetails> {
  let parsedUrl: URL
  try {
    parsedUrl = new URL(rawUrl.trim())
  } catch {
    throw new Error('Please enter a valid job URL starting with https://')
  }

  // 1. Direct CORS-enabled ATS APIs
  const srResult = await tryFetchSmartRecruitersUrl(parsedUrl, candidateSkills).catch(
    () => null
  )
  if (srResult && srResult.description) return srResult

  const ashbyResult = await tryFetchAshbyUrl(parsedUrl, candidateSkills).catch(
    () => null
  )
  if (ashbyResult && ashbyResult.description) return ashbyResult

  // 2. Server-side Supabase Edge Function fallback (handles Greenhouse, Lever, company career pages)
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase.functions.invoke<{
    html?: string
    title?: string
    company?: string
    location?: string
    workMode?: WorkMode | ''
    experienceRange?: string
    salaryRange?: string
    postedAt?: string
    description?: string
    error?: string
  }>('fetch-job-url', {
    body: { url: parsedUrl.toString() },
  })

  if (!error && data && !data.error) {
    if (data.html) {
      return extractJobDetailsFromHtml(data.html, parsedUrl.toString(), candidateSkills)
    }
    if (data.description || data.title) {
      const desc = data.description ?? ''
      const title = data.title ?? ''
      const skills = extractSkillsFromJobText(`${title}\n${desc}`, candidateSkills)
      return {
        title,
        company: data.company ?? '',
        sourcePortal: detectPortalFromUrl(parsedUrl.toString()),
        location: data.location ?? '',
        workMode: data.workMode ?? inferWorkMode(`${title} ${desc}`),
        experienceRange: data.experienceRange || inferExperienceRange(desc),
        salaryRange: data.salaryRange ?? '',
        postedAt: toDateInputValue(data.postedAt),
        skillsText: skills.join(', '),
        description: desc.slice(0, 6000),
        fetchedVia: 'Supabase fetch-job-url',
      }
    }
  }

  // 3. Last-resort direct CORS fetch if page allows cross-origin reads
  try {
    const res = await fetch(parsedUrl.toString())
    if (res.ok) {
      const html = await res.text()
      const extracted = extractJobDetailsFromHtml(
        html,
        parsedUrl.toString(),
        candidateSkills
      )
      if (extracted.description || extracted.title) {
        return extracted
      }
    }
  } catch {
    // Expected for CORS-restricted portals
  }

  const portal = detectPortalFromUrl(parsedUrl.toString())
  throw new Error(
    data?.error ||
      `Could not fetch "${portal}" automatically (site blocks cross-origin requests or requires login). Deploy the fetch-job-url Supabase Edge Function for public career pages, or paste the JD below.`
  )
}
