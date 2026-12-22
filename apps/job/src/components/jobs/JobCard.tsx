import { useState } from 'react'
import {
  AlertTriangle,
  Bookmark,
  Building2,
  Clock,
  ExternalLink,
  FileText,
  MapPin,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import {
  calculateJobRelevance,
  isPostedWithinHours,
  type JobRow,
} from '@/lib/job-matching'
import type { CandidateProfileForm } from '@/types/profile.types'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface JobCardProps {
  job: JobRow
  profile: CandidateProfileForm
  busy: boolean
  onToggleSaved: (job: JobRow) => void
  onToggleExpired: (job: JobRow) => void
  onTailorResume: (job: JobRow) => void
  onDelete: (job: JobRow) => void
}

function formatPostedAgo(postedAt: string | null): string {
  if (!postedAt) return 'Date unknown'
  const diffMs = Date.now() - Date.parse(postedAt)
  if (Number.isNaN(diffMs) || diffMs < 0) return 'Recently'
  const hours = Math.floor(diffMs / (1000 * 60 * 60))
  if (hours < 1) return 'Just now'
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

/** Individual discovered vacancy card with relevance, freshness, and status controls. */
export function JobCard({
  job,
  profile,
  busy,
  onToggleSaved,
  onToggleExpired,
  onTailorResume,
  onDelete,
}: JobCardProps) {
  const [expanded, setExpanded] = useState(false)
  const breakdown = calculateJobRelevance(job, profile)
  const displayScore = job.relevance_score ?? breakdown.score
  const isFresh48h = isPostedWithinHours(job.posted_at, 48)

  return (
    <Card
      className={cn(
        'transition-colors',
        job.is_expired && 'opacity-65',
        job.duplicate_of && 'border-border/70'
      )}
    >
      <CardContent className="space-y-3 p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold tracking-tight">{job.title}</h3>
              <Badge
                variant={displayScore >= 70 ? 'default' : 'secondary'}
                className={cn(
                  'font-mono text-xs',
                  displayScore >= 70 && 'bg-success text-background'
                )}
              >
                {displayScore}% match
              </Badge>
              {isFresh48h && (
                <Badge variant="outline" className="border-primary/40 text-primary">
                  &le; 48h
                </Badge>
              )}
              <Badge
                variant="outline"
                title={breakdown.eligibility.reason}
                className={cn(
                  breakdown.eligibility.eligible
                    ? 'border-success/40 text-success'
                    : 'border-destructive/40 text-destructive'
                )}
              >
                {breakdown.eligibility.label}
              </Badge>
              {job.duplicate_of && (
                <Badge variant="outline" className="text-muted-foreground">
                  Duplicate
                </Badge>
              )}
              {job.is_expired && (
                <Badge variant="outline" className="border-destructive/40 text-destructive">
                  Expired
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 text-foreground">
                <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                {job.company}
              </span>
              {job.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {job.location}
                </span>
              )}
              {job.work_mode && (
                <span className="capitalize">{job.work_mode}</span>
              )}
              {job.experience_range && <span>{job.experience_range}</span>}
              {job.salary_range && <span>{job.salary_range}</span>}
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatPostedAgo(job.posted_at)}
              </span>
              <span className="font-mono text-[11px] uppercase">{job.source_portal}</span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={busy || job.is_expired}
              onClick={() => onTailorResume(job)}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Tailor Resume</span>
            </Button>

            <Button
              type="button"
              variant={job.is_saved ? 'default' : 'outline'}
              size="sm"
              disabled={busy}
              onClick={() => onToggleSaved(job)}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{job.is_saved ? 'Saved' : 'Save'}</span>
            </Button>

            <Button type="button" variant="outline" size="sm" asChild>
              <a href={job.source_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open</span>
              </a>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => onToggleExpired(job)}
              title={job.is_expired ? 'Restore active status' : 'Mark listing expired'}
            >
              {job.is_expired ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restore</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Expired</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete ${job.title}`}
              disabled={busy}
              onClick={() => onDelete(job)}
            >
              <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
            </Button>
          </div>
        </div>

        {(job.skills.length > 0 || breakdown.reasons.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {job.skills.slice(0, 10).map((skill) => {
              const matched = breakdown.matchedSkills.some(
                (m) => m.toLowerCase() === skill.toLowerCase()
              )
              return (
                <Badge
                  key={skill}
                  variant={matched ? 'secondary' : 'outline'}
                  className={cn(
                    'text-[11px]',
                    matched && 'border border-success/40 text-success'
                  )}
                >
                  {skill}
                </Badge>
              )
            })}
            {breakdown.reasons.map((reason) => (
              <span key={reason} className="text-[11px] text-muted-foreground">
                · {reason}
              </span>
            ))}
          </div>
        )}

        {job.description && (
          <div className="space-y-1.5">
            <p
              className={cn(
                'text-xs leading-relaxed text-muted-foreground whitespace-pre-line',
                !expanded && 'line-clamp-3'
              )}
            >
              {job.description}
            </p>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="text-xs font-medium text-primary hover:underline cursor-pointer"
            >
              {expanded ? 'Show less' : 'Read full description'}
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
