import {
  calculateJobRelevance,
  extractSkillsFromJobText,
  findDuplicateJobId,
  type JobInsert,
  type JobRow,
} from '@/lib/job-matching'
import {
  assessJobLocationEligibility,
  containsWholeTerm,
  researchCandidateJobQueries,
} from '@/lib/job-research'
import { requireSupabaseClient } from '@/lib/supabase'
import type { Json } from '@/types/database.types'
import {
  isJsonObject,
  jsonBool,
  jsonString,
  parseStringArray,
  type CandidateProfileForm,
  type WorkMode,
} from '@/types/profile.types'

export type DiscoverySource =
  | 'smartrecruiters'
  | 'ashby'
  | 'remotive'
  | 'arbeitnow'
  | 'jobicy'
  | 'remoteok'

export type DiscoveryCadence = 'every_12h' | 'daily' | 'weekly'

export interface DiscoverySchedule {
  enabled: boolean
  cadence: DiscoveryCadence
  sources: DiscoverySource[]
  onlyEligible: boolean
  smartRecruitersCompanies: string[]
  ashbyCompanies: string[]
  lastSyncedAt: string | null
}

export interface DiscoveredJobCandidate {
  source_portal: string
  external_id: string | null
  source_url: string
  title: string
  company: string
  location: string | null
  work_mode: WorkMode | null
  experience_range: string | null
  salary_range: string | null
  skills: string[]
  description: string
  posted_at: string | null
}

export const DEFAULT_SMARTRECRUITERS_COMPANIES = [
  'BoschGroup',
  'Eurofins',
  'Experian',
  'Sutherland',
  'AveryDennison',
]

export const DEFAULT_ASHBY_COMPANIES = ['replit', 'notion', 'linear', 'deel']

export const DEFAULT_DISCOVERY_SCHEDULE: DiscoverySchedule = {
  enabled: false,
  cadence: 'daily',
  sources: ['smartrecruiters', 'ashby', 'remotive', 'jobicy', 'arbeitnow', 'remoteok'],
  onlyEligible: true,
  smartRecruitersCompanies: DEFAULT_SMARTRECRUITERS_COMPANIES,
  ashbyCompanies: DEFAULT_ASHBY_COMPANIES,
  lastSyncedAt: null,
}

export const DEFAULT_MIN_MATCH_SCORE = 45

const VALID_SOURCES: DiscoverySource[] = [
  'smartrecruiters',
  'ashby',
  'remotive',
  'arbeitnow',
  'jobicy',
  'remoteok',
]

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/(p|div|li|h\d|br)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

function inferWorkMode(text: string, fallback: WorkMode | null = null): WorkMode | null {
  if (/\bhybrid\b/i.test(text)) return 'hybrid'
  if (/\bremote\b|\bwork from home\b|\banywhere\b/i.test(text)) return 'remote'
  if (/\bonsite\b|\bon-site\b|\bin[- ]office\b/i.test(text)) return 'onsite'
  return fallback
}

function inferExperienceRange(text: string): string | null {
  const match = text.match(/\b(\d{1,2}\s*[-–+to]{1,3}\s*\d{0,2}\s*\+?\s*years?)\b/i)
  return match ? match[1].replace(/\s+/g, ' ').trim() : null
}

function buildSearchTerms(searchQuery: string, profile: CandidateProfileForm): string[] {
  const research = researchCandidateJobQueries(profile)
  const rawTerms = [
    ...searchQuery
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    ...research.researchedTitles,
    ...profile.skills,
  ]

  const unique: string[] = []
  for (const item of rawTerms) {
    const clean = item.trim()
    if (clean.length < 2) continue
    if (!unique.some((u) => u.toLowerCase() === clean.toLowerCase())) {
      unique.push(clean)
    }
  }
  return unique
}

function matchesSearchTerms(blob: string, terms: string[]): boolean {
  if (terms.length === 0) return true
  return terms.some((term) => containsWholeTerm(blob, term))
}

/** Fetches all jobs for the authenticated user, ordered by relevance and recency. */
export async function fetchUserJobs(userId: string): Promise<JobRow[]> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('user_id', userId)
    .order('relevance_score', { ascending: false, nullsFirst: false })
    .order('posted_at', { ascending: false, nullsFirst: false })

  if (error) throw error
  return data
}

/** Loads recurring discovery preferences from candidate_profiles.employment_preferences. */
export async function fetchDiscoverySchedule(
  userId: string
): Promise<DiscoverySchedule> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('candidate_profiles')
    .select('employment_preferences')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  if (!data || !isJsonObject(data.employment_preferences)) {
    return { ...DEFAULT_DISCOVERY_SCHEDULE }
  }

  const raw = data.employment_preferences.discovery
  if (!isJsonObject(raw)) {
    return { ...DEFAULT_DISCOVERY_SCHEDULE }
  }

  const cadenceRaw = jsonString(raw, 'cadence')
  const cadence: DiscoveryCadence =
    cadenceRaw === 'every_12h' || cadenceRaw === 'weekly' ? cadenceRaw : 'daily'

  const sources = parseStringArray(raw.sources).filter((s): s is DiscoverySource =>
    VALID_SOURCES.includes(s as DiscoverySource)
  )
  const srCompanies = parseStringArray(raw.smartRecruitersCompanies)
  const ashbyCompanies = parseStringArray(raw.ashbyCompanies)

  return {
    enabled: jsonBool(raw, 'enabled'),
    cadence,
    sources: sources.length > 0 ? sources : [...DEFAULT_DISCOVERY_SCHEDULE.sources],
    onlyEligible: raw.onlyEligible === undefined ? true : jsonBool(raw, 'onlyEligible'),
    smartRecruitersCompanies:
      srCompanies.length > 0 ? srCompanies : [...DEFAULT_SMARTRECRUITERS_COMPANIES],
    ashbyCompanies:
      ashbyCompanies.length > 0 ? ashbyCompanies : [...DEFAULT_ASHBY_COMPANIES],
    lastSyncedAt: jsonString(raw, 'lastSyncedAt') || null,
  }
}

/** Saves recurring discovery settings without overwriting role/location preferences. */
export async function saveDiscoverySchedule(
  userId: string,
  schedule: DiscoverySchedule
): Promise<DiscoverySchedule> {
  const supabase = requireSupabaseClient()
  const { data: existing, error: readErr } = await supabase
    .from('candidate_profiles')
    .select('employment_preferences')
    .eq('id', userId)
    .maybeSingle()

  if (readErr) throw readErr

  const basePrefs: Record<string, Json> =
    existing && isJsonObject(existing.employment_preferences)
      ? { ...existing.employment_preferences }
      : {}

  basePrefs.discovery = {
    enabled: schedule.enabled,
    cadence: schedule.cadence,
    sources: schedule.sources,
    onlyEligible: schedule.onlyEligible,
    smartRecruitersCompanies: schedule.smartRecruitersCompanies,
    ashbyCompanies: schedule.ashbyCompanies,
    lastSyncedAt: schedule.lastSyncedAt,
  }

  const { error } = await supabase
    .from('candidate_profiles')
    .update({ employment_preferences: basePrefs })
    .eq('id', userId)

  if (error) throw error
  return schedule
}

export function isDiscoveryDue(schedule: DiscoverySchedule): boolean {
  if (!schedule.enabled) return false
  if (!schedule.lastSyncedAt) return true
  const lastMs = Date.parse(schedule.lastSyncedAt)
  if (Number.isNaN(lastMs)) return true
  const hoursMap: Record<DiscoveryCadence, number> = {
    every_12h: 12,
    daily: 24,
    weekly: 168,
  }
  return Date.now() - lastMs >= hoursMap[schedule.cadence] * 60 * 60 * 1000
}

/** Queries SmartRecruiters India postings (?country=in) across configured employer boards. */
async function discoverFromSmartRecruiters(
  companies: string[],
  terms: string[],
  profile: CandidateProfileForm
): Promise<DiscoveredJobCandidate[]> {
  const list = companies.map((c) => c.trim()).filter(Boolean).slice(0, 8)
  if (list.length === 0) return []

  const listings = await Promise.allSettled(
    list.map(async (companySlug) => {
      const res = await fetch(
        `https://api.smartrecruiters.com/v1/companies/${encodeURIComponent(companySlug)}/postings?country=in&limit=50`
      )
      if (!res.ok) throw new Error(`${companySlug}: HTTP ${res.status}`)
      const data = (await res.json()) as {
        content?: Array<{
          id?: string
          name?: string
          releasedDate?: string
          ref?: string
          company?: { identifier?: string; name?: string }
          department?: { label?: string }
          function?: { label?: string }
          location?: {
            city?: string
            fullLocation?: string
            remote?: boolean
            hybrid?: boolean
          }
        }>
      }
      return data.content ?? []
    })
  )

  const matchedSummaries = listings
    .flatMap((res) => (res.status === 'fulfilled' ? res.value : []))
    .filter((item) => item.id && item.name)
    .filter((item) => {
      const blob = `${item.name} ${item.department?.label ?? ''} ${item.function?.label ?? ''} ${item.location?.fullLocation ?? ''}`
      return matchesSearchTerms(blob, terms)
    })
    .slice(0, 20)

  const detailed = await Promise.allSettled<DiscoveredJobCandidate>(
    matchedSummaries.map(async (item) => {
      let description = `${item.name} at ${item.company?.name ?? 'Company'} (${item.location?.fullLocation ?? 'India'}).`
      if (item.ref) {
        try {
          const detailRes = await fetch(item.ref)
          if (detailRes.ok) {
            const detailJson = (await detailRes.json()) as {
              jobAd?: {
                sections?: Record<string, { text?: string }>
              }
            }
            const sections = detailJson.jobAd?.sections ?? {}
            const joined = Object.values(sections)
              .map((sec) => stripHtml(sec?.text ?? ''))
              .filter(Boolean)
              .join('\n\n')
            if (joined) description = joined
          }
        } catch {
          // Keep summary description if detail request fails
        }
      }

      const companyIdentifier = item.company?.identifier ?? ''
      const loc =
        item.location?.fullLocation?.replace(/,\s*,/g, ',').trim() ||
        item.location?.city ||
        'India'
      const workMode: WorkMode = item.location?.remote
        ? 'remote'
        : item.location?.hybrid
          ? 'hybrid'
          : 'onsite'

      return {
        source_portal: `smartrecruiters:${companyIdentifier || 'india'}`,
        external_id: item.id!,
        source_url: `https://jobs.smartrecruiters.com/${companyIdentifier}/${item.id}`,
        title: item.name!.trim(),
        company: item.company?.name?.trim() || companyIdentifier || 'Employer',
        location: loc,
        work_mode: workMode,
        experience_range: inferExperienceRange(description),
        salary_range: null,
        skills: extractSkillsFromJobText(`${item.name} ${description}`, profile.skills),
        description: description.slice(0, 6000),
        posted_at: item.releasedDate
          ? new Date(item.releasedDate).toISOString()
          : null,
      } satisfies DiscoveredJobCandidate
    })
  )

  return detailed
    .filter(
      (res): res is PromiseFulfilledResult<DiscoveredJobCandidate> =>
        res.status === 'fulfilled'
    )
    .map((res) => res.value)
}

/** Queries Ashby public job boards for India/NCR or remote roles. */
async function discoverFromAshby(
  companies: string[],
  terms: string[],
  profile: CandidateProfileForm
): Promise<DiscoveredJobCandidate[]> {
  const list = companies.map((c) => c.trim()).filter(Boolean).slice(0, 8)
  if (list.length === 0) return []

  const results = await Promise.allSettled(
    list.map(async (slug) => {
      const res = await fetch(
        `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(slug)}`
      )
      if (!res.ok) throw new Error(`${slug}: HTTP ${res.status}`)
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
      return { slug, jobs: data.jobs ?? [] }
    })
  )

  const candidates: DiscoveredJobCandidate[] = []
  for (const res of results) {
    if (res.status !== 'fulfilled') continue
    const { slug, jobs } = res.value
    const companyName = slug.charAt(0).toUpperCase() + slug.slice(1)

    for (const item of jobs) {
      if (!item.jobUrl || !item.title) continue
      const desc = (
        item.descriptionPlain || stripHtml(item.descriptionHtml ?? '')
      ).slice(0, 6000)
      if (!matchesSearchTerms(`${item.title} ${desc.slice(0, 1200)}`, terms)) continue

      const workplace = (item.workplaceType ?? '').toLowerCase()
      const workMode: WorkMode = item.isRemote || workplace === 'remote'
        ? 'remote'
        : workplace === 'hybrid'
          ? 'hybrid'
          : 'onsite'

      candidates.push({
        source_portal: `ashby:${slug}`,
        external_id: item.id ?? null,
        source_url: item.jobUrl,
        title: item.title.trim(),
        company: companyName,
        location: item.location?.trim() || (workMode === 'remote' ? 'Remote' : null),
        work_mode: workMode,
        experience_range: inferExperienceRange(desc),
        salary_range: null,
        skills: extractSkillsFromJobText(`${item.title} ${desc}`, profile.skills),
        description: desc,
        posted_at: item.publishedAt ? new Date(item.publishedAt).toISOString() : null,
      })
    }
  }

  return candidates
}

/** Queries Remotive across top researched queries + home country query. */
async function discoverFromRemotive(
  queries: string[],
  profile: CandidateProfileForm
): Promise<DiscoveredJobCandidate[]> {
  const research = researchCandidateJobQueries(profile)
  const uniqueQueries = Array.from(
    new Set([
      ...queries.map((q) => q.trim()).filter(Boolean),
      ...(research.homeCountry === 'India' ? ['India'] : []),
    ])
  ).slice(0, 4)
  const runQueries = uniqueQueries.length > 0 ? uniqueQueries : ['']

  const responses = await Promise.all(
    runQueries.map(async (q) => {
      const params = new URLSearchParams({ limit: '25' })
      if (q) params.set('search', q)
      const res = await fetch(`https://remotive.com/api/remote-jobs?${params.toString()}`)
      if (!res.ok) throw new Error(`Remotive API returned ${res.status}`)
      return (await res.json()) as {
        jobs?: Array<{
          id?: number
          url?: string
          title?: string
          company_name?: string
          candidate_required_location?: string
          publication_date?: string
          salary?: string
          tags?: string[]
          description?: string
        }>
      }
    })
  )

  const seenUrls = new Set<string>()
  const results: DiscoveredJobCandidate[] = []

  for (const payload of responses) {
    for (const item of payload.jobs ?? []) {
      if (!item.url || !item.title || !item.company_name || seenUrls.has(item.url)) continue
      seenUrls.add(item.url)
      const desc = stripHtml(item.description ?? '')
      const tags = Array.isArray(item.tags) ? item.tags.slice(0, 12) : []
      results.push({
        source_portal: 'remotive',
        external_id: item.id !== undefined ? String(item.id) : null,
        source_url: item.url,
        title: item.title.trim(),
        company: item.company_name.trim(),
        location: item.candidate_required_location?.trim() || 'Remote',
        work_mode: 'remote',
        experience_range: inferExperienceRange(desc),
        salary_range: item.salary?.trim() || null,
        skills:
          tags.length > 0
            ? tags
            : extractSkillsFromJobText(`${item.title} ${desc}`, profile.skills),
        description: desc.slice(0, 6000),
        posted_at: item.publication_date
          ? new Date(item.publication_date).toISOString()
          : null,
      })
    }
  }

  return results
}

/** Queries Arbeitnow's official public job board API. */
async function discoverFromArbeitnow(
  terms: string[],
  profile: CandidateProfileForm
): Promise<DiscoveredJobCandidate[]> {
  const res = await fetch('https://www.arbeitnow.com/api/job-board-api')
  if (!res.ok) throw new Error(`Arbeitnow API returned ${res.status}`)

  const payload = (await res.json()) as {
    data?: Array<{
      slug?: string
      company_name?: string
      title?: string
      description?: string
      remote?: boolean
      url?: string
      tags?: string[]
      location?: string
      created_at?: number
    }>
  }

  return (payload.data ?? [])
    .filter((item) => item.url && item.title && item.company_name)
    .filter((item) => {
      const blob = `${item.title} ${(item.tags ?? []).join(' ')} ${stripHtml(item.description ?? '').slice(0, 1200)}`
      return matchesSearchTerms(blob, terms)
    })
    .map((item) => {
      const desc = stripHtml(item.description ?? '')
      const tags = Array.isArray(item.tags) ? item.tags.slice(0, 12) : []
      return {
        source_portal: 'arbeitnow',
        external_id: item.slug ?? null,
        source_url: item.url!,
        title: item.title!.trim(),
        company: item.company_name!.trim(),
        location: item.location?.trim() || (item.remote ? 'Remote' : null),
        work_mode: item.remote ? 'remote' : inferWorkMode(`${item.location ?? ''} ${desc}`),
        experience_range: inferExperienceRange(desc),
        salary_range: null,
        skills:
          tags.length > 0
            ? tags
            : extractSkillsFromJobText(`${item.title} ${desc}`, profile.skills),
        description: desc.slice(0, 6000),
        posted_at: item.created_at ? new Date(item.created_at * 1000).toISOString() : null,
      }
    })
}

/** Queries Jobicy's official public remote jobs API across India, APAC, tags, and recent feed. */
async function discoverFromJobicy(
  terms: string[],
  profile: CandidateProfileForm
): Promise<DiscoveredJobCandidate[]> {
  const tagCandidates = Array.from(
    new Set(
      [...profile.skills, ...terms]
        .map((t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
        .filter((t) => t.length >= 2)
    )
  ).slice(0, 2)

  const urls = [
    'https://jobicy.com/api/v2/remote-jobs?count=50&geo=india',
    'https://jobicy.com/api/v2/remote-jobs?count=50&geo=apac',
    'https://jobicy.com/api/v2/remote-jobs?count=50',
    ...tagCandidates.map(
      (tag) => `https://jobicy.com/api/v2/remote-jobs?count=25&tag=${encodeURIComponent(tag)}`
    ),
  ]

  const settled = await Promise.allSettled(
    urls.map(async (url) => {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Jobicy API returned ${res.status}`)
      return (await res.json()) as {
        jobs?: Array<{
          id?: number
          url?: string
          jobTitle?: string
          companyName?: string
          jobIndustry?: string[]
          jobGeo?: string
          jobLevel?: string
          jobDescription?: string
          pubDate?: string
        }>
      }
    })
  )

  const seenUrls = new Set<string>()
  const results: DiscoveredJobCandidate[] = []

  for (const res of settled) {
    if (res.status !== 'fulfilled') continue
    for (const item of res.value.jobs ?? []) {
      if (!item.url || !item.jobTitle || !item.companyName || seenUrls.has(item.url)) continue
      seenUrls.add(item.url)
      const desc = stripHtml(item.jobDescription ?? '')
      const blob = `${item.jobTitle} ${(item.jobIndustry ?? []).join(' ')} ${desc.slice(0, 1200)}`
      if (!matchesSearchTerms(blob, terms)) continue

      const geo = item.jobGeo?.trim() || 'Remote'
      results.push({
        source_portal: 'jobicy',
        external_id: item.id !== undefined ? String(item.id) : null,
        source_url: item.url,
        title: item.jobTitle.trim(),
        company: item.companyName.trim(),
        location: geo === 'Anywhere' ? 'Remote - Worldwide' : `${geo} (Remote)`,
        work_mode: 'remote',
        experience_range: item.jobLevel?.trim() || inferExperienceRange(desc),
        salary_range: null,
        skills: extractSkillsFromJobText(`${item.jobTitle} ${desc}`, profile.skills),
        description: desc.slice(0, 6000),
        posted_at: item.pubDate ? new Date(item.pubDate).toISOString() : null,
      })
    }
  }

  return results
}

/** Queries RemoteOK's official public remote jobs API. */
async function discoverFromRemoteOk(
  terms: string[],
  profile: CandidateProfileForm
): Promise<DiscoveredJobCandidate[]> {
  const res = await fetch('https://remoteok.com/api')
  if (!res.ok) throw new Error(`RemoteOK API returned ${res.status}`)

  const payload = (await res.json()) as Array<{
    id?: string
    date?: string
    company?: string
    position?: string
    tags?: string[]
    description?: string
    location?: string
    salary_min?: number
    salary_max?: number
    url?: string
  }>

  return payload
    .filter((item) => item.id && item.url && item.position && item.company)
    .filter((item) => {
      const desc = stripHtml(item.description ?? '').slice(0, 1200)
      const blob = `${item.position} ${(item.tags ?? []).join(' ')} ${desc}`
      return matchesSearchTerms(blob, terms)
    })
    .map((item) => {
      const desc = stripHtml(item.description ?? '')
      const tags = Array.isArray(item.tags) ? item.tags.slice(0, 12) : []
      const salary =
        item.salary_min && item.salary_max
          ? `$${item.salary_min.toLocaleString()} - $${item.salary_max.toLocaleString()}`
          : null

      return {
        source_portal: 'remoteok',
        external_id: String(item.id),
        source_url: item.url!,
        title: item.position!.trim(),
        company: item.company!.trim(),
        location: item.location?.trim() || 'Remote - Worldwide',
        work_mode: 'remote',
        experience_range: inferExperienceRange(desc),
        salary_range: salary,
        skills:
          tags.length > 0
            ? tags
            : extractSkillsFromJobText(`${item.position} ${desc}`, profile.skills),
        description: desc.slice(0, 6000),
        posted_at: item.date ? new Date(item.date).toISOString() : null,
      }
    })
}

/** Runs profile-researched discovery across India, Delhi NCR, and cross-border remote/relocation sources. */
export async function runJobDiscovery(params: {
  userId: string
  profile: CandidateProfileForm
  existingJobs: JobRow[]
  sources: DiscoverySource[]
  searchQuery: string
  onlyEligible: boolean
  smartRecruitersCompanies?: string[]
  ashbyCompanies?: string[]
  minMatchScore?: number
}): Promise<{
  insertedCount: number
  skippedRestrictedCount: number
  skippedLowMatchCount: number
  sourceErrors: string[]
  jobs: JobRow[]
}> {
  const research = researchCandidateJobQueries(params.profile)
  const userQueries = params.searchQuery
    .split(',')
    .map((q) => q.trim())
    .filter(Boolean)
  const queries = userQueries.length > 0 ? userQueries : research.searchQueries
  const terms = buildSearchTerms(params.searchQuery, params.profile)
  const hasProfileSignals =
    params.profile.skills.length > 0 ||
    params.profile.preferences.targetRoles.length > 0 ||
    Boolean(params.profile.headline.trim())
  const minScore = params.minMatchScore ?? DEFAULT_MIN_MATCH_SCORE

  const tasks: Array<{ label: string; promise: Promise<DiscoveredJobCandidate[]> }> = []

  if (params.sources.includes('smartrecruiters')) {
    tasks.push({
      label: 'SmartRecruiters (India)',
      promise: discoverFromSmartRecruiters(
        params.smartRecruitersCompanies ?? DEFAULT_SMARTRECRUITERS_COMPANIES,
        terms,
        params.profile
      ),
    })
  }
  if (params.sources.includes('ashby')) {
    tasks.push({
      label: 'Ashby Boards',
      promise: discoverFromAshby(
        params.ashbyCompanies ?? DEFAULT_ASHBY_COMPANIES,
        terms,
        params.profile
      ),
    })
  }
  if (params.sources.includes('remotive')) {
    tasks.push({
      label: 'Remotive',
      promise: discoverFromRemotive(queries, params.profile),
    })
  }
  if (params.sources.includes('arbeitnow')) {
    tasks.push({
      label: 'Arbeitnow',
      promise: discoverFromArbeitnow(terms, params.profile),
    })
  }
  if (params.sources.includes('jobicy')) {
    tasks.push({
      label: 'Jobicy',
      promise: discoverFromJobicy(terms, params.profile),
    })
  }
  if (params.sources.includes('remoteok')) {
    tasks.push({
      label: 'RemoteOK',
      promise: discoverFromRemoteOk(terms, params.profile),
    })
  }

  const settled = await Promise.allSettled(tasks.map((t) => t.promise))
  const sourceErrors: string[] = []
  const candidates: DiscoveredJobCandidate[] = []

  settled.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      candidates.push(...result.value)
    } else {
      const msg =
        result.reason instanceof Error ? result.reason.message : 'Request failed'
      sourceErrors.push(`${tasks[index]?.label ?? 'Source'}: ${msg}`)
    }
  })

  if (candidates.length === 0) {
    return {
      insertedCount: 0,
      skippedRestrictedCount: 0,
      skippedLowMatchCount: 0,
      sourceErrors,
      jobs: params.existingJobs,
    }
  }

  const supabase = requireSupabaseClient()
  const knownUrlKeys = new Set(
    params.existingJobs.map(
      (job) => `${job.source_portal}::${job.source_url.trim().toLowerCase()}`
    )
  )

  const poolForDupes: Pick<
    JobRow,
    'id' | 'source_url' | 'title' | 'company' | 'duplicate_of'
  >[] = [...params.existingJobs]

  const rowsToInsert: JobInsert[] = []
  let skippedRestrictedCount = 0
  let skippedLowMatchCount = 0

  for (const item of candidates) {
    const key = `${item.source_portal}::${item.source_url.trim().toLowerCase()}`
    if (knownUrlKeys.has(key)) continue
    knownUrlKeys.add(key)

    const eligibility = assessJobLocationEligibility(item, params.profile)
    if (params.onlyEligible && !eligibility.eligible) {
      skippedRestrictedCount += 1
      continue
    }

    const match = calculateJobRelevance(item, params.profile)
    const isCloseMatch =
      !hasProfileSignals ||
      (match.score >= minScore && (match.roleMatched || match.matchedSkills.length >= 2))

    if (!isCloseMatch) {
      skippedLowMatchCount += 1
      continue
    }

    const duplicateOf = findDuplicateJobId(item, poolForDupes)

    rowsToInsert.push({
      user_id: params.userId,
      source_portal: item.source_portal,
      external_id: item.external_id,
      source_url: item.source_url,
      title: item.title,
      company: item.company,
      location: item.location,
      work_mode: item.work_mode,
      experience_range: item.experience_range,
      salary_range: item.salary_range,
      skills: item.skills,
      description: item.description,
      posted_at: item.posted_at,
      duplicate_of: duplicateOf,
      relevance_score: match.score,
    })
  }

  if (rowsToInsert.length > 0) {
    const { error } = await supabase
      .from('jobs')
      .upsert(rowsToInsert, { onConflict: 'user_id,source_portal,source_url' })
    if (error) throw error
  }

  const freshJobs = await fetchUserJobs(params.userId)
  return {
    insertedCount: rowsToInsert.length,
    skippedRestrictedCount,
    skippedLowMatchCount,
    sourceErrors,
    jobs: freshJobs,
  }
}

/** Removes non-saved jobs below the minimum match score or restricted foreign jobs. */
export async function pruneWeakJobs(
  userId: string,
  jobs: JobRow[],
  profile: CandidateProfileForm,
  minScore = DEFAULT_MIN_MATCH_SCORE
): Promise<{ removedCount: number; jobs: JobRow[] }> {
  const supabase = requireSupabaseClient()
  const idsToDelete = jobs
    .filter((job) => {
      if (job.is_saved) return false
      const match = calculateJobRelevance(job, profile)
      return !match.eligibility.eligible || match.score < minScore
    })
    .map((job) => job.id)

  if (idsToDelete.length > 0) {
    const { error } = await supabase
      .from('jobs')
      .delete()
      .eq('user_id', userId)
      .in('id', idsToDelete)
    if (error) throw error
  }

  const freshJobs = await fetchUserJobs(userId)
  return { removedCount: idsToDelete.length, jobs: freshJobs }
}

/** Imports a manual job or company career page vacancy, extracts skills, checks duplicates, and scores it. */
export async function createManualJob(params: {
  userId: string
  profile: CandidateProfileForm
  existingJobs: JobRow[]
  input: {
    title: string
    company: string
    sourcePortal: string
    sourceUrl: string
    location: string
    workMode: WorkMode | ''
    experienceRange: string
    salaryRange: string
    postedAt: string
    skillsText: string
    description: string
  }
}): Promise<JobRow> {
  const supabase = requireSupabaseClient()
  const { input } = params

  const manualSkills = input.skillsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const skills =
    manualSkills.length > 0
      ? manualSkills
      : extractSkillsFromJobText(
          `${input.title}\n${input.description}`,
          params.profile.skills
        )

  const normalizedMode: WorkMode | null =
    input.workMode || inferWorkMode(`${input.location} ${input.title} ${input.description}`)

  const postedAt = input.postedAt.trim()
    ? new Date(input.postedAt).toISOString()
    : new Date().toISOString()

  const candidate = {
    source_url: input.sourceUrl.trim(),
    title: input.title.trim(),
    company: input.company.trim(),
    location: input.location.trim() || null,
    work_mode: normalizedMode,
    skills,
    description: input.description.trim(),
    posted_at: postedAt,
  }

  const duplicateOf = findDuplicateJobId(candidate, params.existingJobs)
  const match = calculateJobRelevance(candidate, params.profile)

  const { data, error } = await supabase
    .from('jobs')
    .upsert(
      {
        user_id: params.userId,
        source_portal: input.sourcePortal.trim() || 'manual',
        source_url: candidate.source_url,
        title: candidate.title,
        company: candidate.company,
        location: candidate.location,
        work_mode: candidate.work_mode,
        experience_range:
          input.experienceRange.trim() || inferExperienceRange(candidate.description),
        salary_range: input.salaryRange.trim() || null,
        skills: candidate.skills,
        description: candidate.description,
        posted_at: candidate.posted_at,
        is_saved: true,
        duplicate_of: duplicateOf,
        relevance_score: match.score,
      },
      { onConflict: 'user_id,source_portal,source_url' }
    )
    .select('*')
    .single()

  if (error) throw error
  return data
}

/** Updates is_saved or is_expired flags on an owned job row. */
export async function updateJobFlags(
  userId: string,
  jobId: string,
  patch: { is_saved?: boolean; is_expired?: boolean }
): Promise<JobRow> {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase
    .from('jobs')
    .update(patch)
    .eq('id', jobId)
    .eq('user_id', userId)
    .select('*')
    .single()

  if (error) throw error
  return data
}

/** Recalculates and saves relevance_score across all jobs after profile updates. */
export async function recalculateAllJobScores(
  userId: string,
  jobs: JobRow[],
  profile: CandidateProfileForm
): Promise<JobRow[]> {
  const supabase = requireSupabaseClient()
  const updates = jobs.map((job) => {
    const score = calculateJobRelevance(job, profile).score
    return supabase
      .from('jobs')
      .update({ relevance_score: score })
      .eq('id', job.id)
      .eq('user_id', userId)
  })
  await Promise.all(updates)
  return fetchUserJobs(userId)
}

/** Deletes a discovered or saved job owned by the user. */
export async function deleteJob(userId: string, jobId: string): Promise<void> {
  const supabase = requireSupabaseClient()
  const { error } = await supabase
    .from('jobs')
    .delete()
    .eq('id', jobId)
    .eq('user_id', userId)
  if (error) throw error
}
