import { useEffect, useState } from 'react'
import { ExternalLink, FileText, Eye } from 'lucide-react'
import { normalizeBulletLines } from '@/lib/resume-parser'
import {
  buildTailoredResumePdfWithMeta,
  groupSkillsForDisplay,
  sanitizeForPdf,
} from '@/lib/resume-pdf'
import type { TailoredResumeContent } from '@/lib/resume-tailor'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface ResumePreviewPaneProps {
  content: TailoredResumeContent
  coverLetter: string
  jobTitle: string
  company: string
  version: number
}

type PreviewMode = 'pdf' | 'html'

/** Live embedded PDF preview + structured ATS HTML & Cover Letter view before export/download. */
export function ResumePreviewPane({
  content,
  coverLetter,
  jobTitle,
  company,
  version,
}: ResumePreviewPaneProps) {
  const [mode, setMode] = useState<PreviewMode>('pdf')
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [pdfMeta, setPdfMeta] = useState<{ pageCount: number; presetName: string } | null>(
    null
  )
  const [pdfError, setPdfError] = useState<string | null>(null)

  const skillGroups = groupSkillsForDisplay(content.skills)

  useEffect(() => {
    let active = true
    let createdUrl: string | null = null

    buildTailoredResumePdfWithMeta(content, jobTitle, company, version)
      .then((result) => {
        if (!active) return
        createdUrl = URL.createObjectURL(result.file)
        setPdfUrl(createdUrl)
        setPdfMeta({ pageCount: result.pageCount, presetName: result.presetName })
        setPdfError(null)
      })
      .catch((err) => {
        if (!active) return
        setPdfError(err instanceof Error ? err.message : 'Failed to render PDF preview')
      })

    return () => {
      active = false
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl)
      }
    }
  }, [content, jobTitle, company, version])

  return (
    <div className="space-y-4">
      <div className="mx-auto flex max-w-[820px] flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={mode === 'pdf' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode('pdf')}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>PDF Preview</span>
          </Button>
          <Button
            type="button"
            variant={mode === 'html' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode('html')}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>HTML &amp; Cover Letter</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pdfMeta && (
            <Badge variant="outline" className="font-mono text-[11px]">
              {pdfMeta.pageCount} Page · A4 · {pdfMeta.presetName}
            </Badge>
          )}
          {pdfUrl && (
            <Button type="button" variant="outline" size="sm" asChild>
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open PDF in tab</span>
              </a>
            </Button>
          )}
        </div>
      </div>

      {mode === 'pdf' && (
        <div className="mx-auto max-w-[820px]">
          {pdfError ? (
            <Card>
              <CardContent className="p-6 text-sm text-destructive">
                {pdfError}
              </CardContent>
            </Card>
          ) : !pdfUrl ? (
            <Card>
              <CardContent className="p-10 text-center text-sm text-muted-foreground">
                Rendering 1-page PDF preview...
              </CardContent>
            </Card>
          ) : (
            <iframe
              title="Tailored Resume PDF Preview"
              src={`${pdfUrl}#view=FitH`}
              className="h-[880px] w-full rounded-xl border border-border bg-white shadow-lg"
            />
          )}
        </div>
      )}

      {mode === 'html' && (
        <div className="space-y-6">
          <div className="mx-auto max-w-[794px]">
            <article className="rounded-xl border border-border bg-white p-7 text-slate-800 shadow-lg sm:p-10">
              <header className="border-b border-slate-300 pb-3 text-center">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  {sanitizeForPdf(content.fullName)}
                </h2>
                {content.headline && (
                  <p className="mt-0.5 text-sm font-semibold text-blue-900">
                    {sanitizeForPdf(content.headline)}
                  </p>
                )}
                <p className="mt-1.5 text-xs text-slate-600">
                  {[content.email, content.phone, content.location]
                    .map((p) => sanitizeForPdf(p))
                    .filter(Boolean)
                    .join('   |   ')}
                </p>
              </header>

              {content.summary.trim() && (
                <section className="mt-4">
                  <h3 className="border-b border-slate-700 pb-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-900">
                    Professional Summary
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-800">
                    {sanitizeForPdf(content.summary)}
                  </p>
                </section>
              )}

              {skillGroups.length > 0 && (
                <section className="mt-4">
                  <h3 className="border-b border-slate-700 pb-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-900">
                    Skills
                  </h3>
                  <div className="mt-2 space-y-1 text-xs leading-relaxed text-slate-800">
                    {skillGroups.map((group) => (
                      <p key={group.label}>
                        <span className="font-bold text-slate-900">{group.label}: </span>
                        <span>{group.items.join(', ')}</span>
                      </p>
                    ))}
                  </div>
                </section>
              )}

              {content.experience.length > 0 && (
                <section className="mt-4 space-y-3">
                  <h3 className="border-b border-slate-700 pb-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-900">
                    Work Experience
                  </h3>
                  {content.experience.map((exp) => {
                    const period = sanitizeForPdf(
                      exp.current
                        ? `${exp.startDate} – Present`
                        : [exp.startDate, exp.endDate].filter(Boolean).join(' – ')
                    )
                    const roleTitle = sanitizeForPdf(exp.role || exp.company)
                    const bullets = normalizeBulletLines(exp.highlights)

                    return (
                      <div key={exp.id} className="space-y-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                          <p className="font-bold text-slate-900">{roleTitle}</p>
                          {period && (
                            <span className="shrink-0 font-bold text-slate-700">
                              {period}
                            </span>
                          )}
                        </div>
                        {exp.role && (exp.company || exp.location) && (
                          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs italic">
                            <span className="text-blue-900">
                              {sanitizeForPdf(exp.company)}
                            </span>
                            {exp.location && (
                              <span className="shrink-0 text-slate-600">
                                {sanitizeForPdf(exp.location)}
                              </span>
                            )}
                          </div>
                        )}
                        {bullets.length > 0 && (
                          <ul className="list-disc space-y-0.5 pl-4 text-xs leading-relaxed text-slate-800">
                            {bullets.map((bullet, idx) => (
                              <li key={idx}>{sanitizeForPdf(bullet)}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )
                  })}
                </section>
              )}

              {content.projects.length > 0 && (
                <section className="mt-4 space-y-2">
                  <h3 className="border-b border-slate-700 pb-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-900">
                    Projects
                  </h3>
                  {content.projects.map((proj) => (
                    <div key={proj.id} className="space-y-0.5 text-xs">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-bold text-slate-900">
                          {sanitizeForPdf(proj.name)}
                        </p>
                        {proj.url && (
                          <span className="italic text-blue-900">
                            {sanitizeForPdf(proj.url)}
                          </span>
                        )}
                      </div>
                      {proj.summary.trim() && (
                        <ul className="list-disc pl-4 leading-relaxed text-slate-800">
                          <li>{sanitizeForPdf(proj.summary)}</li>
                        </ul>
                      )}
                    </div>
                  ))}
                </section>
              )}

              {content.education.length > 0 && (
                <section className="mt-4 space-y-1.5">
                  <h3 className="border-b border-slate-700 pb-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-900">
                    Education
                  </h3>
                  {content.education.map((edu) => {
                    const years = sanitizeForPdf(
                      [edu.startYear, edu.endYear].filter(Boolean).join(' – ')
                    )
                    const degree = sanitizeForPdf(
                      [edu.degree, edu.field].filter(Boolean).join(' in ')
                    )
                    return (
                      <div key={edu.id} className="text-xs text-slate-800">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="font-bold text-slate-900">
                            {sanitizeForPdf(edu.institution || degree)}
                          </p>
                          {years && (
                            <span className="shrink-0 text-slate-700">{years}</span>
                          )}
                        </div>
                        {edu.institution && (degree || edu.grade) && (
                          <div className="flex flex-wrap items-baseline justify-between gap-2 italic text-slate-700">
                            <span>{degree}</span>
                            {edu.grade && (
                              <span className="shrink-0 text-slate-600">
                                Grade: {sanitizeForPdf(edu.grade)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </section>
              )}

              {content.certifications.length > 0 && (
                <section className="mt-4 space-y-1">
                  <h3 className="border-b border-slate-700 pb-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-900">
                    Certifications
                  </h3>
                  <ul className="list-disc space-y-0.5 pl-4 text-xs text-slate-800">
                    {content.certifications.map((cert) => (
                      <li
                        key={cert.id}
                        className="flex items-baseline justify-between gap-2"
                      >
                        <span>
                          {sanitizeForPdf(
                            [cert.name, cert.issuer].filter(Boolean).join(' — ')
                          )}
                        </span>
                        {cert.year && (
                          <span className="shrink-0 text-slate-600">
                            {sanitizeForPdf(cert.year)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </article>
          </div>

          {coverLetter.trim() && (
            <div className="mx-auto max-w-[794px]">
              <article className="rounded-xl border border-border bg-white p-7 text-slate-800 shadow-lg sm:p-10">
                <h3 className="border-b border-slate-700 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-900">
                  Tailored Cover Letter
                </h3>
                <p className="mt-4 whitespace-pre-line text-xs leading-relaxed text-slate-800">
                  {coverLetter}
                </p>
              </article>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
