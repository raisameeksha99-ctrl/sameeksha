import { useRef, useState, type ChangeEvent } from 'react'
import { FileSearch, Sparkles, Upload, X } from 'lucide-react'
import { uploadMasterResume } from '@/lib/profile'
import {
  extractTextFromResumeFile,
  parseResumeText,
  parsedResumeToJson,
  type ParsedResumeData,
} from '@/lib/resume-parser'
import type { Json } from '@/types/database.types'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface ResumeUploadParserCardProps {
  userId: string
  resumes: MasterResumeRow[]
  parsedPreview: { fileName: string; data: ParsedResumeData } | null
  onParsedPreviewChange: (
    next: { fileName: string; data: ParsedResumeData } | null
  ) => void
  onApplyParsed: (parsed: ParsedResumeData, mode: 'fill-empty' | 'replace') => void
  onUploaded: () => Promise<void>
}

/** Shared resume uploader + in-browser parser with human-in-the-loop review. */
export function ResumeUploadParserCard({
  userId,
  resumes,
  parsedPreview,
  onParsedPreviewChange,
  onApplyParsed,
  onUploaded,
}: ResumeUploadParserCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setBusy(true)
    setError(null)
    setStatusMsg(null)

    try {
      let parsed: ParsedResumeData | null = null
      let parseWarning: string | null = null

      try {
        const rawText = await extractTextFromResumeFile(file)
        if (rawText.trim().length > 0) {
          parsed = parseResumeText(rawText)
        } else {
          parseWarning =
            'Resume uploaded, but no selectable text was found (it may be a scanned PDF).'
        }
      } catch (parseErr) {
        parseWarning =
          parseErr instanceof Error
            ? parseErr.message
            : 'Uploaded resume, but automatic parsing was skipped.'
      }

      const parsedJson: Json = parsed ? parsedResumeToJson(parsed) : {}
      await uploadMasterResume(userId, file, title, resumes, parsedJson)
      setTitle('')
      await onUploaded()

      if (parsed) {
        onParsedPreviewChange({ fileName: file.name, data: parsed })
        setStatusMsg(
          `Uploaded "${file.name}" and extracted details. Review below before applying to your profile.`
        )
      } else if (parseWarning) {
        setStatusMsg(parseWarning)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload resume')
    } finally {
      setBusy(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileSearch className="h-4 w-4 text-primary" />
              <span>Upload & Parse Resume</span>
            </CardTitle>
            <CardDescription>
              Upload a PDF, DOCX, or TXT resume to save it privately and extract profile
              details for review.
            </CardDescription>
          </div>
          <Badge variant="outline" className="font-mono text-[11px]">
            PDF · DOCX · TXT
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="profile-resume-label">Version label (optional)</Label>
            <Input
              id="profile-resume-label"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Frontend Master CV — Dec 2026"
            />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt,.md,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            className="hidden"
            onChange={handleFileSelect}
          />
          <Button
            type="button"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            <span>{busy ? 'Uploading & parsing...' : 'Upload & Parse Resume'}</span>
          </Button>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {statusMsg && <p className="text-sm text-muted-foreground">{statusMsg}</p>}

        {parsedPreview && (
          <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <p className="flex items-center gap-1.5 text-sm font-medium">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span>Extracted from {parsedPreview.fileName}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Unverified extracted suggestions — choose how to apply them, then save your
                  profile.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close parsed preview"
                onClick={() => onParsedPreviewChange(null)}
                className="rounded-md p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-2 text-xs sm:grid-cols-2">
              <p>
                <span className="text-muted-foreground">Name:</span>{' '}
                {parsedPreview.data.fullName || 'Not detected'}
              </p>
              <p>
                <span className="text-muted-foreground">Email:</span>{' '}
                {parsedPreview.data.email || 'Not detected'}
              </p>
              <p>
                <span className="text-muted-foreground">Phone:</span>{' '}
                {parsedPreview.data.phone || 'Not detected'}
              </p>
              <p>
                <span className="text-muted-foreground">Location:</span>{' '}
                {parsedPreview.data.location || 'Not detected'}
              </p>
              <p className="sm:col-span-2">
                <span className="text-muted-foreground">Headline:</span>{' '}
                {parsedPreview.data.headline || 'Not detected'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="secondary">
                {parsedPreview.data.skills.length} skills
              </Badge>
              <Badge variant="secondary">
                {parsedPreview.data.experience.length} experience
              </Badge>
              <Badge variant="secondary">
                {parsedPreview.data.education.length} education
              </Badge>
              <Badge variant="secondary">
                {parsedPreview.data.projects.length} projects
              </Badge>
              <Badge variant="secondary">
                {parsedPreview.data.certifications.length} certifications
              </Badge>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                type="button"
                size="sm"
                onClick={() => onApplyParsed(parsedPreview.data, 'fill-empty')}
              >
                Fill empty fields
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onApplyParsed(parsedPreview.data, 'replace')}
              >
                Replace matching fields
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
