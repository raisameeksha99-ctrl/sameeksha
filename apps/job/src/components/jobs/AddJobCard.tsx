import { useState, type FormEvent } from 'react'
import { Link2, Loader2, Plus, X } from 'lucide-react'
import type { JobRow } from '@/lib/job-matching'
import { detectPortalFromUrl, fetchJobDetailsFromUrl } from '@/lib/job-url-fetcher'
import { createManualJob } from '@/lib/jobs'
import type { CandidateProfileForm, WorkMode } from '@/types/profile.types'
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
import { Textarea } from '@/components/ui/textarea'

interface AddJobCardProps {
  userId: string
  profile: CandidateProfileForm
  existingJobs: JobRow[]
  onCreated: (job: JobRow) => void
  onClose: () => void
}

/** Manual job / company career page importer for Module B. */
export function AddJobCard({
  userId,
  profile,
  existingJobs,
  onCreated,
  onClose,
}: AddJobCardProps) {
  const [title, setTitle] = useState('')
  const [company, setCompany] = useState('')
  const [sourcePortal, setSourcePortal] = useState('company-career')
  const [sourceUrl, setSourceUrl] = useState('')
  const [location, setLocation] = useState('')
  const [workMode, setWorkMode] = useState<WorkMode | ''>('')
  const [experienceRange, setExperienceRange] = useState('')
  const [salaryRange, setSalaryRange] = useState('')
  const [postedAt, setPostedAt] = useState('')
  const [skillsText, setSkillsText] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [fetchStatus, setFetchStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function handleUrlChange(nextUrl: string) {
    setSourceUrl(nextUrl)
    if (/^https?:\/\//i.test(nextUrl.trim())) {
      setSourcePortal(detectPortalFromUrl(nextUrl.trim()))
    }
  }

  async function handleFetchUrl() {
    if (!sourceUrl.trim()) return
    setFetching(true)
    setError(null)
    setFetchStatus(null)
    try {
      const details = await fetchJobDetailsFromUrl(sourceUrl, profile.skills)
      if (details.title) setTitle(details.title)
      if (details.company) setCompany(details.company)
      if (details.sourcePortal) setSourcePortal(details.sourcePortal)
      if (details.location) setLocation(details.location)
      if (details.workMode) setWorkMode(details.workMode)
      if (details.experienceRange) setExperienceRange(details.experienceRange)
      if (details.salaryRange) setSalaryRange(details.salaryRange)
      if (details.postedAt) setPostedAt(details.postedAt)
      if (details.skillsText) setSkillsText(details.skillsText)
      if (details.description) setDescription(details.description)

      setFetchStatus(
        details.description
          ? `Fetched job details via ${details.fetchedVia}. Review fields below before saving.`
          : `Loaded partial metadata via ${details.fetchedVia}. Paste the full JD below if needed.`
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not fetch details from this URL. Please paste the JD text below.'
      )
    } finally {
      setFetching(false)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const created = await createManualJob({
        userId,
        profile,
        existingJobs,
        input: {
          title,
          company,
          sourcePortal,
          sourceUrl,
          location,
          workMode,
          experienceRange,
          salaryRange,
          postedAt,
          skillsText,
          description,
        },
      })
      onCreated(created)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save job listing')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="border-primary/30">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Add Job or Company Career Listing</CardTitle>
          <CardDescription>
            Paste any job URL to auto-fetch details from supported career pages/ATS boards,
            or paste the description manually. Duplicate check and match scoring run
            automatically.
          </CardDescription>
        </div>
        <button
          type="button"
          aria-label="Close add job form"
          onClick={onClose}
          className="rounded-md p-1 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="job-url">Listing URL</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="job-url"
                type="url"
                value={sourceUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://jobs.smartrecruiters.com/... or https://company.com/careers/123"
                required
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleFetchUrl}
                disabled={fetching || !sourceUrl.trim()}
                className="shrink-0"
              >
                {fetching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Link2 className="h-4 w-4" />
                )}
                <span>{fetching ? 'Fetching JD...' : 'Fetch Job Details'}</span>
              </Button>
            </div>
            {fetchStatus && (
              <p className="text-xs text-emerald-700 dark:text-emerald-400">
                {fetchStatus}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-title">Job title</Label>
            <Input
              id="job-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Senior Frontend Engineer"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-company">Company</Label>
            <Input
              id="job-company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Stripe"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-portal">Source portal</Label>
            <Select
              id="job-portal"
              value={sourcePortal}
              onChange={(e) => setSourcePortal(e.target.value)}
            >
              <option value="company-career">Company Career Page</option>
              <option value="smartrecruiters">SmartRecruiters</option>
              <option value="ashby">Ashby</option>
              <option value="greenhouse">Greenhouse</option>
              <option value="lever">Lever</option>
              <option value="linkedin">LinkedIn</option>
              <option value="naukri">Naukri</option>
              <option value="wellfound">Wellfound</option>
              <option value="indeed">Indeed</option>
              <option value="other">Other</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-location">Location</Label>
            <Input
              id="job-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Bengaluru, India"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-work-mode">Work mode</Label>
            <Select
              id="job-work-mode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value as WorkMode | '')}
            >
              <option value="">Auto-detect from description</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-exp">Experience range</Label>
            <Input
              id="job-exp"
              value={experienceRange}
              onChange={(e) => setExperienceRange(e.target.value)}
              placeholder="3-6 years"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-salary">Salary range (optional)</Label>
            <Input
              id="job-salary"
              value={salaryRange}
              onChange={(e) => setSalaryRange(e.target.value)}
              placeholder="₹25L - ₹35L"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-posted">Posted date (optional)</Label>
            <Input
              id="job-posted"
              type="date"
              value={postedAt}
              onChange={(e) => setPostedAt(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="job-skills">Skills (comma-separated, optional)</Label>
            <Input
              id="job-skills"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Leave blank to auto-extract from JD"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="job-description">Job description</Label>
            <Textarea
              id="job-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste the full JD text here for relevance scoring and future resume tailoring..."
              rows={5}
            />
          </div>

          {error && <p className="text-sm text-destructive sm:col-span-2">{error}</p>}

          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              <Plus className="h-4 w-4" />
              <span>{submitting ? 'Saving...' : 'Save & Score Job'}</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
