import { useState } from 'react'
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react'
import {
  deleteMasterResume,
  setDefaultMasterResume,
  setMasterResumeVerified,
} from '@/lib/profile'
import { jsonToParsedResume, type ParsedResumeData } from '@/lib/resume-parser'
import { getResumeSignedUrl } from '@/lib/storage'
import type { MasterResumeRow } from '@/types/profile.types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface MasterResumesSectionProps {
  userId: string
  resumes: MasterResumeRow[]
  onRefresh: () => Promise<void>
  onLoadParsedFromResume: (fileName: string, data: ParsedResumeData) => void
}

function formatBytes(bytes: number | null): string {
  if (!bytes) return 'Unknown size'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Private master resume version list and verification controls for Module A. */
export function MasterResumesSection({
  userId,
  resumes,
  onRefresh,
  onLoadParsedFromResume,
}: MasterResumesSectionProps) {
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handlePreview(path: string, id: string) {
    setBusyId(id)
    setError(null)
    try {
      const signedUrl = await getResumeSignedUrl(path, 300)
      window.open(signedUrl, '_blank', 'noopener,noreferrer')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open signed resume URL')
    } finally {
      setBusyId(null)
    }
  }

  async function handleSetDefault(id: string) {
    setBusyId(id)
    setError(null)
    try {
      await setDefaultMasterResume(userId, id)
      await onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update default resume')
    } finally {
      setBusyId(null)
    }
  }

  async function handleToggleVerified(resume: MasterResumeRow) {
    setBusyId(resume.id)
    setError(null)
    try {
      await setMasterResumeVerified(userId, resume.id, !resume.verified)
      await onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update verification status')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(resume: MasterResumeRow) {
    setBusyId(resume.id)
    setError(null)
    try {
      await deleteMasterResume(userId, resume)
      await onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete resume')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Master Resume Versions ({resumes.length})</CardTitle>
        <CardDescription>
          Every tailored resume in Module C references one verified master resume. Upload
          above to add a new version or re-apply previously parsed fields.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {error && <p className="text-sm text-destructive">{error}</p>}

        {resumes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No master resumes uploaded yet. Use Upload & Parse Resume above to add your base
            CV.
          </p>
        ) : (
          resumes.map((resume) => {
            const isBusy = busyId === resume.id
            const parsed = jsonToParsedResume(resume.parsed_content)

            return (
              <div
                key={resume.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-background/60 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium">{resume.title}</p>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        v{resume.version}
                      </Badge>
                      {resume.is_default && <Badge>Default</Badge>}
                      <Badge
                        variant={resume.verified ? 'secondary' : 'outline'}
                        className={resume.verified ? 'text-success' : 'text-muted-foreground'}
                      >
                        {resume.verified ? 'Verified' : 'Needs verification'}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {resume.file_name} · {formatBytes(resume.file_size_bytes)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {parsed && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => onLoadParsedFromResume(resume.file_name, parsed)}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Review parsed</span>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isBusy}
                    onClick={() => void handlePreview(resume.storage_path, resume.id)}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open</span>
                  </Button>
                  {!resume.is_default && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => void handleSetDefault(resume.id)}
                    >
                      <Star className="h-3.5 w-3.5" />
                      <span>Set default</span>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isBusy}
                    onClick={() => void handleToggleVerified(resume)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{resume.verified ? 'Unverify' : 'Mark verified'}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${resume.title}`}
                    disabled={isBusy}
                    onClick={() => void handleDelete(resume)}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
