import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CalendarClock,
  Eraser,
  ExternalLink,
  Globe2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react'
import {
  calculateJobRelevance,
  isPostedWithinHours,
  type JobRow,
} from '@/lib/job-matching'
import {
  matchesLocationFilter,
  researchCandidateJobQueries,
  type JobEligibilityType,
} from '@/lib/job-research'
import {
  DEFAULT_DISCOVERY_SCHEDULE,
  DEFAULT_MIN_MATCH_SCORE,
  deleteJob,
  fetchDiscoverySchedule,
  fetchUserJobs,
  isDiscoveryDue,
  pruneWeakJobs,
  recalculateAllJobScores,
  runJobDiscovery,
  saveDiscoverySchedule,
  updateJobFlags,
  type DiscoveryCadence,
  type DiscoverySchedule,
  type DiscoverySource,
} from '@/lib/jobs'
import { fetchCandidateProfile } from '@/lib/profile'
import {
  createEmptyProfile,
  type CandidateProfileForm,
  type WorkMode,
} from '@/types/profile.types'
import { cn } from '@/lib/utils'
import { AddJobCard } from '@/components/jobs/AddJobCard'
import { JobCard } from '@/components/jobs/JobCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { TabsBar } from '@/components/ui/tabs'

type JobTab = 'all' | 'saved' | 'issues'
type SortOrder = 'relevance' | 'recent'
type EligibilityFilter = 'eligible' | JobEligibilityType | 'all'

interface JobDiscoveryPageProps {
  userId: string
  userEmail: string
  onTailorJob: (job: JobRow) => void
}

const SOURCE_OPTIONS: { id: DiscoverySource; label: string }[] = [
  { id: 'smartrecruiters', label: 'SmartRecruiters (India)' },
  { id: 'ashby', label: 'Ashby Boards' },
  { id: 'remotive', label: 'Remotive' },
  { id: 'jobicy', label: 'Jobicy (India/Global)' },
  { id: 'arbeitnow', label: 'Arbeitnow' },
  { id: 'remoteok', label: 'RemoteOK' },
]

const QUICK_LOCATIONS = [
  { label: 'All locations', value: '' },
  { label: 'Delhi NCR', value: 'Delhi NCR' },
  { label: 'India (All)', value: 'India' },
  { label: 'Bengaluru', value: 'Bengaluru' },
  { label: 'Mumbai', value: 'Mumbai' },
  { label: 'Hyderabad', value: 'Hyderabad' },
  { label: 'Pune', value: 'Pune' },
  { label: 'Remote', value: 'Remote' },
]

/** Module B workspace: profile-researched discovery, home/cross-border eligibility filtering, and match scoring. */
export function JobDiscoveryPage({
  userId,
  userEmail,
  onTailorJob,
}: JobDiscoveryPageProps) {
  const [profile, setProfile] = useState<CandidateProfileForm>(() =>
    createEmptyProfile(userEmail)
  )
  const [jobs, setJobs] = useState<JobRow[]>([])
  const [schedule, setSchedule] = useState<DiscoverySchedule>(
    DEFAULT_DISCOVERY_SCHEDULE
  )
  const [searchTerm, setSearchTerm] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [experienceFilter, setExperienceFilter] = useState('')
  const [workModeFilter, setWorkModeFilter] = useState<WorkMode | 'all'>('all')
  const [eligibilityFilter, setEligibilityFilter] =
    useState<EligibilityFilter>('eligible')
  const [minMatchScore, setMinMatchScore] = useState<number>(DEFAULT_MIN_MATCH_SCORE)
  const [onlyLast48h, setOnlyLast48h] = useState(false)
  const [hideIssues, setHideIssues] = useState(true)
  const [sortBy, setSortBy] = useState<SortOrder>('relevance')
  const [activeTab, setActiveTab] = useState<JobTab>('all')
  const [discoveryQuery, setDiscoveryQuery] = useState('')
  const [srCompaniesInput, setSrCompaniesInput] = useState('')
  const [ashbyCompaniesInput, setAshbyCompaniesInput] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [discovering, setDiscovering] = useState(false)
  const [busyJobId, setBusyJobId] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const autoSyncedRef = useRef(false)

  const research = useMemo(() => researchCandidateJobQueries(profile), [profile])

  const executeDiscovery = useCallback(
    async (
      currentProfile: CandidateProfileForm,
      currentJobs: JobRow[],
      currentSchedule: DiscoverySchedule,
      queryText: string
    ) => {
      setDiscovering(true)
      setNotice(null)
      try {
        const result = await runJobDiscovery({
          userId,
          profile: currentProfile,
          existingJobs: currentJobs,
          sources: currentSchedule.sources,
          searchQuery: queryText,
          onlyEligible: currentSchedule.onlyEligible,
          smartRecruitersCompanies: currentSchedule.smartRecruitersCompanies,
          ashbyCompanies: currentSchedule.ashbyCompanies,
        })
        setJobs(result.jobs)

        const updatedSchedule: DiscoverySchedule = {
          ...currentSchedule,
          lastSyncedAt: new Date().toISOString(),
        }
        await saveDiscoverySchedule(userId, updatedSchedule).catch(() => undefined)
        setSchedule(updatedSchedule)

        const skippedParts: string[] = []
        if (result.skippedLowMatchCount > 0) {
          skippedParts.push(`${result.skippedLowMatchCount} off-topic`)
        }
        if (result.skippedRestrictedCount > 0) {
          skippedParts.push(`${result.skippedRestrictedCount} restricted foreign`)
        }
        const skippedText =
          skippedParts.length > 0 ? ` (${skippedParts.join(', ')} skipped)` : ''
        const warningPart =
          result.sourceErrors.length > 0
            ? ` — Warnings: ${result.sourceErrors.join('; ')}`
            : ''
        setNotice({
          kind:
            result.insertedCount > 0 || result.sourceErrors.length === 0 ? 'ok' : 'err',
          text: `Discovery complete: ${result.insertedCount} close-match listing${result.insertedCount === 1 ? '' : 's'} added${skippedText}.${warningPart}`,
        })
      } catch (err) {
        setNotice({
          kind: 'err',
          text: err instanceof Error ? err.message : 'Job discovery failed',
        })
      } finally {
        setDiscovering(false)
      }
    },
    [userId]
  )

  useEffect(() => {
    let active = true

    Promise.all([
      fetchCandidateProfile(userId, userEmail),
      fetchUserJobs(userId),
      fetchDiscoverySchedule(userId),
    ])
      .then(([loadedProfile, loadedJobs, loadedSchedule]) => {
        if (!active) return
        setProfile(loadedProfile)
        setJobs(loadedJobs)
        setSchedule(loadedSchedule)
        setSrCompaniesInput(loadedSchedule.smartRecruitersCompanies.join(', '))
        setAshbyCompaniesInput(loadedSchedule.ashbyCompanies.join(', '))

        const researched = researchCandidateJobQueries(loadedProfile)
        const defaultQuery = researched.searchQueries.slice(0, 3).join(', ')
        setDiscoveryQuery(defaultQuery)

        if (!autoSyncedRef.current && isDiscoveryDue(loadedSchedule)) {
          autoSyncedRef.current = true
          void executeDiscovery(loadedProfile, loadedJobs, loadedSchedule, defaultQuery)
        }
      })
      .catch((err) => {
        if (!active) return
        setNotice({
          kind: 'err',
          text: err instanceof Error ? err.message : 'Failed to load jobs',
        })
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId, userEmail, executeDiscovery])

  async function handleSaveSchedule(next: DiscoverySchedule) {
    setSchedule(next)
    try {
      await saveDiscoverySchedule(userId, next)
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to save schedule',
      })
    }
  }

  function toggleSource(source: DiscoverySource) {
    const exists = schedule.sources.includes(source)
    const nextSources = exists
      ? schedule.sources.filter((s) => s !== source)
      : [...schedule.sources, source]
    if (nextSources.length === 0) return
    void handleSaveSchedule({ ...schedule, sources: nextSources })
  }

  function appendQueryTerm(term: string) {
    const current = discoveryQuery
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (current.some((item) => item.toLowerCase() === term.toLowerCase())) return
    setDiscoveryQuery([...current, term].join(', '))
  }

  async function handleRecalculateScores() {
    setDiscovering(true)
    setNotice(null)
    try {
      const updated = await recalculateAllJobScores(userId, jobs, profile)
      setJobs(updated)
      setNotice({
        kind: 'ok',
        text: 'Recalculated suitability and eligibility scores from your latest profile.',
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to recalculate scores',
      })
    } finally {
      setDiscovering(false)
    }
  }

  async function handlePruneWeakJobs() {
    setDiscovering(true)
    setNotice(null)
    try {
      const result = await pruneWeakJobs(userId, jobs, profile, DEFAULT_MIN_MATCH_SCORE)
      setJobs(result.jobs)
      setNotice({
        kind: 'ok',
        text: `Removed ${result.removedCount} unsaved low-match or restricted foreign listing${result.removedCount === 1 ? '' : 's'}.`,
      })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to clean up jobs',
      })
    } finally {
      setDiscovering(false)
    }
  }

  async function handleToggleSaved(job: JobRow) {
    setBusyJobId(job.id)
    try {
      const updated = await updateJobFlags(userId, job.id, { is_saved: !job.is_saved })
      setJobs((prev) => prev.map((item) => (item.id === job.id ? updated : item)))
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to update saved state',
      })
    } finally {
      setBusyJobId(null)
    }
  }

  async function handleToggleExpired(job: JobRow) {
    setBusyJobId(job.id)
    try {
      const updated = await updateJobFlags(userId, job.id, { is_expired: !job.is_expired })
      setJobs((prev) => prev.map((item) => (item.id === job.id ? updated : item)))
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to update listing status',
      })
    } finally {
      setBusyJobId(null)
    }
  }

  async function handleDelete(job: JobRow) {
    setBusyJobId(job.id)
    try {
      await deleteJob(userId, job.id)
      setJobs((prev) => prev.filter((item) => item.id !== job.id))
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete job',
      })
    } finally {
      setBusyJobId(null)
    }
  }

  const jobsWithMatch = useMemo(
    () =>
      jobs.map((job) => ({
        job,
        breakdown: calculateJobRelevance(job, profile),
      })),
    [jobs, profile]
  )

  const stats = useMemo(() => {
    const fresh48h = jobsWithMatch.filter(({ job }) =>
      isPostedWithinHours(job.posted_at, 48)
    ).length
    const saved = jobsWithMatch.filter(({ job }) => job.is_saved).length
    const issues = jobsWithMatch.filter(
      ({ job }) => job.duplicate_of || job.is_expired
    ).length
    const eligible = jobsWithMatch.filter(({ breakdown }) => breakdown.eligibility.eligible).length
    return { total: jobs.length, fresh48h, saved, issues, eligible }
  }, [jobs.length, jobsWithMatch])

  const filteredJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    const loc = locationFilter.trim().toLowerCase()
    const exp = experienceFilter.trim().toLowerCase()

    const list = jobsWithMatch.filter(({ job, breakdown }) => {
      if (activeTab === 'saved' && !job.is_saved) return false
      if (activeTab === 'issues' && !job.duplicate_of && !job.is_expired) return false
      if (activeTab === 'all' && hideIssues && (job.duplicate_of || job.is_expired)) {
        return false
      }
      if (eligibilityFilter === 'eligible' && !breakdown.eligibility.eligible) return false
      if (
        eligibilityFilter !== 'eligible' &&
        eligibilityFilter !== 'all' &&
        breakdown.eligibility.type !== eligibilityFilter
      ) {
        return false
      }
      if (
        activeTab === 'all' &&
        minMatchScore > 0 &&
        breakdown.score < minMatchScore
      ) {
        return false
      }
      if (onlyLast48h && !isPostedWithinHours(job.posted_at, 48)) return false
      if (workModeFilter !== 'all' && job.work_mode !== workModeFilter) return false
      if (loc && !matchesLocationFilter(job.location, loc)) return false
      if (
        exp &&
        !(job.experience_range ?? '').toLowerCase().includes(exp) &&
        !job.description.toLowerCase().includes(exp)
      ) {
        return false
      }
      if (query) {
        const blob = `${job.title} ${job.company} ${job.skills.join(' ')} ${job.description}`.toLowerCase()
        if (!blob.includes(query)) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'relevance') {
        return (
          (b.job.relevance_score ?? b.breakdown.score) -
          (a.job.relevance_score ?? a.breakdown.score)
        )
      }
      const timeA = Date.parse(a.job.posted_at ?? a.job.created_at) || 0
      const timeB = Date.parse(b.job.posted_at ?? b.job.created_at) || 0
      return timeB - timeA
    })
  }, [
    jobsWithMatch,
    activeTab,
    hideIssues,
    eligibilityFilter,
    minMatchScore,
    onlyLast48h,
    workModeFilter,
    locationFilter,
    experienceFilter,
    searchTerm,
    sortBy,
  ])

  const primaryRoleQuery = useMemo(() => {
    const first = discoveryQuery.split(',')[0]?.trim()
    return first || research.researchedTitles[0] || 'Product Designer'
  }, [discoveryQuery, research.researchedTitles])

  const indiaPortalLinks = useMemo(() => {
    const roleSlug = primaryRoleQuery
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    const encodedRole = encodeURIComponent(primaryRoleQuery)
    return [
      {
        label: 'Naukri (Delhi NCR)',
        url: `https://www.naukri.com/${roleSlug}-jobs-in-delhi-ncr`,
      },
      {
        label: 'LinkedIn (Delhi NCR)',
        url: `https://www.linkedin.com/jobs/search/?keywords=${encodedRole}&location=${encodeURIComponent('Delhi NCR, India')}`,
      },
      {
        label: 'LinkedIn (India Remote)',
        url: `https://www.linkedin.com/jobs/search/?keywords=${encodedRole}&location=India&f_WT=2`,
      },
      {
        label: 'Wellfound (India)',
        url: `https://wellfound.com/jobs?query=${encodedRole}&location=India`,
      },
      {
        label: 'Instahyre',
        url: `https://www.instahyre.com/search-jobs/?search=${encodedRole}`,
      },
    ]
  }, [primaryRoleQuery])

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Loading discovered vacancies...
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Listings</p>
            <p className="mt-1 font-mono text-2xl font-semibold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Eligible Roles</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-success">
              {stats.eligible}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Posted &le; 48h</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-primary">
              {stats.fresh48h}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Saved</p>
            <p className="mt-1 font-mono text-2xl font-semibold">{stats.saved}</p>
          </CardContent>
        </Card>
      </div>

      {/* Profile Keyword Research & Discovery Runner */}
      <Card>
        <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-primary" />
              <span>Profile-Researched Job Discovery</span>
            </CardTitle>
            <CardDescription>
              Researches job titles and keywords from your skills & experience, keeping only{' '}
              <strong>{research.homeCountry}</strong> jobs, cross-border{' '}
              <strong>remote</strong> roles, or foreign jobs covering{' '}
              <strong>relocation / travel &amp; living expenses</strong>.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={discovering || jobs.length === 0}
              onClick={() => void handleRecalculateScores()}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Recalculate match</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={discovering || jobs.length === 0}
              onClick={() => void handlePruneWeakJobs()}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Clean up off-topic</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowAddForm((prev) => !prev)}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add job / Paste JD</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Researched profile signals */}
          <div className="space-y-2 rounded-lg border border-border bg-background/60 p-3.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">Home: {research.homeCountry}</Badge>
              <Badge variant="outline">
                Experience: ~{research.estimatedYears} yrs ({research.seniorityLabel})
              </Badge>
              <span className="text-muted-foreground">
                Click any researched role title to add it to your search:
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {research.researchedTitles.map((title) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => appendQueryTerm(title)}
                  className="rounded-md border border-border bg-card px-2 py-0.5 text-[11px] text-secondary-foreground hover:border-primary hover:text-foreground cursor-pointer"
                >
                  + {title}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="discovery-query">
                Researched role &amp; skill queries (comma-separated)
              </Label>
              <Input
                id="discovery-query"
                value={discoveryQuery}
                onChange={(e) => setDiscoveryQuery(e.target.value)}
                placeholder="Frontend Engineer, React Developer, TypeScript"
              />
            </div>

            <Button
              type="button"
              disabled={discovering}
              onClick={() =>
                void executeDiscovery(profile, jobs, schedule, discoveryQuery)
              }
            >
              <RefreshCw className={cn('h-4 w-4', discovering && 'animate-spin')} />
              <span>{discovering ? 'Discovering...' : 'Discover Suitable Jobs'}</span>
            </Button>
          </div>

          {(schedule.sources.includes('smartrecruiters') ||
            schedule.sources.includes('ashby')) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {schedule.sources.includes('smartrecruiters') && (
                <div className="space-y-1.5">
                  <Label htmlFor="sr-companies">
                    SmartRecruiters India company boards
                  </Label>
                  <Input
                    id="sr-companies"
                    value={srCompaniesInput}
                    onChange={(e) => setSrCompaniesInput(e.target.value)}
                    onBlur={() =>
                      void handleSaveSchedule({
                        ...schedule,
                        smartRecruitersCompanies: srCompaniesInput
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="BoschGroup, Eurofins, Experian, Sutherland, AveryDennison"
                  />
                </div>
              )}

              {schedule.sources.includes('ashby') && (
                <div className="space-y-1.5">
                  <Label htmlFor="ashby-companies">Ashby company boards</Label>
                  <Input
                    id="ashby-companies"
                    value={ashbyCompaniesInput}
                    onChange={(e) => setAshbyCompaniesInput(e.target.value)}
                    onBlur={() =>
                      void handleSaveSchedule({
                        ...schedule,
                        ashbyCompanies: ashbyCompaniesInput
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="replit, notion, linear, deel"
                  />
                </div>
              )}
            </div>
          )}

          {/* Direct India & Delhi NCR portal links (human-in-the-loop, zero scraping) */}
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/60 p-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              <span>India &amp; Delhi NCR portals ({primaryRoleQuery}):</span>
            </span>
            {indiaPortalLinks.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-[11px] text-secondary-foreground hover:border-primary hover:text-foreground"
              >
                <span>{link.label}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">Sources:</span>
              {SOURCE_OPTIONS.map((opt) => {
                const active = schedule.sources.includes(opt.id)
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleSource(opt.id)}
                    className={cn(
                      'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                      active
                        ? 'border-primary bg-primary/15 text-foreground'
                        : 'border-border text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-1.5 text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={schedule.onlyEligible}
                  onChange={(e) =>
                    void handleSaveSchedule({
                      ...schedule,
                      onlyEligible: e.target.checked,
                    })
                  }
                />
                <span>Skip ineligible foreign jobs</span>
              </label>

              <label className="flex items-center gap-1.5 text-muted-foreground cursor-pointer">
                <CalendarClock className="h-3.5 w-3.5 text-primary" />
                <input
                  type="checkbox"
                  checked={schedule.enabled}
                  onChange={(e) =>
                    void handleSaveSchedule({ ...schedule, enabled: e.target.checked })
                  }
                />
                <span>Recurring</span>
              </label>

              <Select
                aria-label="Discovery cadence"
                className="h-7 w-28 text-xs"
                value={schedule.cadence}
                onChange={(e) =>
                  void handleSaveSchedule({
                    ...schedule,
                    cadence: e.target.value as DiscoveryCadence,
                  })
                }
              >
                <option value="every_12h">Every 12h</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {showAddForm && (
        <AddJobCard
          userId={userId}
          profile={profile}
          existingJobs={jobs}
          onCreated={(created) => {
            setJobs((prev) => [created, ...prev.filter((j) => j.id !== created.id)])
            setNotice({
              kind: 'ok',
              text: created.duplicate_of
                ? `Saved "${created.title}" (flagged as duplicate of an existing listing).`
                : `Saved and scored "${created.title}" (${created.relevance_score ?? 0}% match).`,
            })
          }}
          onClose={() => setShowAddForm(false)}
        />
      )}

      {notice && (
        <p
          className={
            notice.kind === 'ok' ? 'text-sm text-success' : 'text-sm text-destructive'
          }
        >
          {notice.text}
        </p>
      )}

      {/* Search & Filter Toolbar */}
      <Card>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search designation, company, or skill..."
            />
          </div>

          <Input
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Location (e.g. Delhi NCR, India)..."
          />

          <Input
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            placeholder="Experience (e.g. 3 years)..."
          />

          <Select
            aria-label="Filter eligibility"
            value={eligibilityFilter}
            onChange={(e) => setEligibilityFilter(e.target.value as EligibilityFilter)}
          >
            <option value="eligible">Eligible (Home / Remote / Relocation)</option>
            <option value="home_country">Home country only</option>
            <option value="foreign_remote">Cross-border remote</option>
            <option value="foreign_relocation">Relocation / Travel &amp; Living</option>
            <option value="all">Show all (incl. restricted)</option>
          </Select>

          <div className="flex gap-2">
            <Select
              aria-label="Filter work mode"
              value={workModeFilter}
              onChange={(e) => setWorkModeFilter(e.target.value as WorkMode | 'all')}
            >
              <option value="all">All modes</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </Select>
            <Select
              aria-label="Sort jobs"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOrder)}
            >
              <option value="relevance">Best match</option>
              <option value="recent">Newest</option>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2 lg:col-span-6">
            <span className="text-xs text-muted-foreground">Quick locations:</span>
            {QUICK_LOCATIONS.map((preset) => {
              const active =
                locationFilter.trim().toLowerCase() === preset.value.toLowerCase()
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setLocationFilter(preset.value)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-primary bg-primary/15 text-foreground'
                      : 'border-border text-muted-foreground hover:text-foreground'
                  )}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-muted-foreground sm:col-span-2 lg:col-span-6">
            <label className="flex items-center gap-2">
              <span>Min match:</span>
              <Select
                aria-label="Minimum match score"
                className="h-7 w-36 text-xs"
                value={String(minMatchScore)}
                onChange={(e) => setMinMatchScore(Number(e.target.value))}
              >
                <option value="60">&ge; 60% (Strong)</option>
                <option value="45">&ge; 45% (Close match)</option>
                <option value="25">&ge; 25% (Broad)</option>
                <option value="0">0% (Show all)</option>
              </Select>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyLast48h}
                onChange={(e) => setOnlyLast48h(e.target.checked)}
              />
              <span>Posted in last 48 hours only</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hideIssues}
                onChange={(e) => setHideIssues(e.target.checked)}
              />
              <span>Hide duplicates &amp; expired in All tab</span>
            </label>
          </div>
        </CardContent>
      </Card>

      <TabsBar
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'all', label: 'All Jobs', badge: stats.total },
          { id: 'saved', label: 'Saved', badge: stats.saved },
          { id: 'issues', label: 'Duplicates & Expired', badge: stats.issues },
        ]}
      />

      {filteredJobs.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            {jobs.length === 0
              ? 'No jobs discovered yet. Click "Discover Suitable Jobs" or "Add job / Paste JD" above to get started.'
              : 'No jobs match your current filters.'}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredJobs.map(({ job }) => (
            <JobCard
              key={job.id}
              job={job}
              profile={profile}
              busy={busyJobId === job.id}
              onToggleSaved={(target) => void handleToggleSaved(target)}
              onToggleExpired={(target) => void handleToggleExpired(target)}
              onTailorResume={onTailorJob}
              onDelete={(target) => void handleDelete(target)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
