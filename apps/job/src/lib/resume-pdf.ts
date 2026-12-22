import {
  cleanResumeLineText,
  normalizeBulletLines,
} from './resume-parser.ts'
import type { TailoredResumeContent } from './resume-tailor.ts'

interface LayoutPreset {
  name: string
  marginX: number
  marginY: number
  nameSize: number
  headlineSize: number
  contactSize: number
  sectionTitleSize: number
  bodySize: number
  lineHeightRatio: number
  sectionGapBefore: number
  sectionGapAfter: number
  itemGap: number
  lineGap: number
}

const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    name: 'comfortable',
    marginX: 38,
    marginY: 34,
    nameSize: 21,
    headlineSize: 10.5,
    contactSize: 8.8,
    sectionTitleSize: 9.5,
    bodySize: 9.4,
    lineHeightRatio: 1.32,
    sectionGapBefore: 8.5,
    sectionGapAfter: 10.5,
    itemGap: 4.5,
    lineGap: 2.2,
  },
  {
    name: 'balanced',
    marginX: 34,
    marginY: 30,
    nameSize: 19,
    headlineSize: 10,
    contactSize: 8.5,
    sectionTitleSize: 9,
    bodySize: 8.9,
    lineHeightRatio: 1.26,
    sectionGapBefore: 7,
    sectionGapAfter: 9,
    itemGap: 3.5,
    lineGap: 1.6,
  },
  {
    name: 'compact',
    marginX: 30,
    marginY: 26,
    nameSize: 17.5,
    headlineSize: 9.4,
    contactSize: 8.2,
    sectionTitleSize: 8.6,
    bodySize: 8.3,
    lineHeightRatio: 1.2,
    sectionGapBefore: 5.5,
    sectionGapAfter: 7.5,
    itemGap: 2.5,
    lineGap: 1.1,
  },
  {
    name: 'dense',
    marginX: 26,
    marginY: 22,
    nameSize: 16,
    headlineSize: 8.8,
    contactSize: 7.8,
    sectionTitleSize: 8.2,
    bodySize: 7.7,
    lineHeightRatio: 1.15,
    sectionGapBefore: 4.2,
    sectionGapAfter: 6,
    itemGap: 1.8,
    lineGap: 0.7,
  },
]

const TOOL_TECH_KEYWORDS = [
  'figma',
  'cursor',
  'chatgpt',
  'claude',
  'google ai studio',
  'adobe',
  'illustrator',
  'photoshop',
  'canva',
  'sketch',
  'framer',
  'webflow',
  'notion',
  'jira',
  'react',
  'next.js',
  'typescript',
  'javascript',
  'tailwind',
  'html',
  'css',
  'node.js',
  'python',
  'java',
  'sql',
  'postgresql',
  'supabase',
  'firebase',
  'docker',
  'kubernetes',
  'aws',
  'gcp',
  'azure',
  'git',
  'vite',
  'graphql',
]

const DOMAIN_PRACTICE_KEYWORDS = [
  'ux',
  'ui',
  'prototyping',
  'wireframing',
  'design system',
  'interaction',
  'information architecture',
  'usability',
  'user flow',
  'workflow',
  'saas',
  'enterprise',
  'healthcare',
  'dashboard',
  'data-heavy',
  'prompt',
  'product',
  'research',
  'accessibility',
  'agile',
  'scrum',
  'testing',
  'analytics',
  'architecture',
  'cloud',
]

export interface SkillGroup {
  label: string
  items: string[]
}

/**
 * Normalizes text to jsPDF's WinAnsi (single-byte Helvetica) character set
 * and cleans punctuation spacing (e.g. "time ." -> "time.").
 */
export function sanitizeForPdf(input: string): string {
  const cleaned = cleanResumeLineText(input)
    .replace(/₹/g, 'INR ')
    .replace(/€/g, 'EUR ')
    .replace(/£/g, 'GBP ')
    .replace(/[→➔➜]/g, '->')
    .replace(/[←]/g, '<-')
    .replace(/\u2026/g, '...')
    .replace(/:\s*[•\-*]+\s+/g, ': ')
    .replace(/\s+([.,;:!?])/g, '$1')

  let safe = ''
  for (const ch of cleaned) {
    const code = ch.charCodeAt(0)
    if (
      (code >= 0x20 && code <= 0x7e) ||
      (code >= 0xa1 && code <= 0xff) ||
      code === 0x2013 ||
      code === 0x2014 ||
      code === 0x2018 ||
      code === 0x2019 ||
      code === 0x201c ||
      code === 0x201d ||
      code === 0x2022
    ) {
      safe += ch
    }
  }
  return safe.replace(/\s{2,}/g, ' ').trim()
}

/** Groups skills into recruiter-scannable, ATS-friendly categories while preserving priority order. */
export function groupSkillsForDisplay(skills: string[]): SkillGroup[] {
  const cleanSkills = skills.map((s) => sanitizeForPdf(s)).filter(Boolean)
  if (cleanSkills.length <= 8) {
    return cleanSkills.length > 0
      ? [{ label: 'Core Skills', items: cleanSkills }]
      : []
  }

  const tools: string[] = []
  const core: string[] = []
  const other: string[] = []

  for (const skill of cleanSkills) {
    const lower = skill.toLowerCase()
    if (TOOL_TECH_KEYWORDS.some((kw) => lower.includes(kw))) {
      tools.push(skill)
    } else if (DOMAIN_PRACTICE_KEYWORDS.some((kw) => lower.includes(kw))) {
      core.push(skill)
    } else {
      other.push(skill)
    }
  }

  const groups: SkillGroup[] = []
  if (core.length > 0) groups.push({ label: 'Core Competencies', items: core })
  if (tools.length > 0) groups.push({ label: 'Tools & Technologies', items: tools })
  if (other.length > 0) {
    groups.push({
      label: groups.length > 0 ? 'Additional Skills' : 'Core Skills',
      items: other,
    })
  }
  return groups
}

function compactContentIfNeeded(
  content: TailoredResumeContent,
  maxBulletsPerRole: number,
  maxSkills: number
): TailoredResumeContent {
  return {
    ...content,
    skills: content.skills.slice(0, maxSkills),
    experience: content.experience.map((exp, idx) => {
      const bullets = normalizeBulletLines(exp.highlights)
      const cap = idx === 0 ? maxBulletsPerRole : Math.max(2, maxBulletsPerRole - 1)
      return {
        ...exp,
        highlights: bullets.slice(0, cap).join('\n'),
      }
    }),
    projects: content.projects.slice(0, 2),
  }
}

interface PdfContext {
  doc: InstanceType<(typeof import('jspdf'))['jsPDF']>
  preset: LayoutPreset
  dryRun: boolean
}

function renderResumePass(ctx: PdfContext, content: TailoredResumeContent): number {
  const { doc, preset, dryRun } = ctx
  const pageWidth = doc.internal.pageSize.getWidth()
  const maxWidth = pageWidth - preset.marginX * 2
  const centerX = pageWidth / 2
  let y = preset.marginY

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    align?: 'left' | 'right' | 'center'
  ) => {
    if (dryRun) return
    if (align === 'right' || align === 'center') {
      doc.text(text, x, yPos, { align })
    } else {
      doc.text(text, x, yPos)
    }
  }

  const writeSectionHeading = (title: string) => {
    y += preset.sectionGapBefore
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(preset.sectionTitleSize)
    if (!dryRun) {
      doc.setTextColor(15, 23, 42)
      doc.text(sanitizeForPdf(title.toUpperCase()), preset.marginX, y, {
        charSpace: 0.45,
      })
      doc.setDrawColor(51, 65, 85)
      doc.setLineWidth(0.65)
      doc.line(preset.marginX, y + 2.8, pageWidth - preset.marginX, y + 2.8)
    }
    y += preset.sectionGapAfter
  }

  const writeWrapped = (
    text: string,
    options: {
      font?: 'normal' | 'bold' | 'italic'
      size?: number
      color?: [number, number, number]
      gap?: number
      indent?: number
      bulletPrefix?: boolean
    } = {}
  ) => {
    const safeText = sanitizeForPdf(text)
    if (!safeText) return

    const size = options.size ?? preset.bodySize
    const lineHeight = size * preset.lineHeightRatio
    const indent = options.indent ?? 0
    const xStart = preset.marginX + indent
    const wrapWidth = maxWidth - indent

    doc.setFont('helvetica', options.font ?? 'normal')
    doc.setFontSize(size)
    if (!dryRun) {
      const [r, g, b] = options.color ?? [30, 41, 59]
      doc.setTextColor(r, g, b)
    }

    const lines = doc.splitTextToSize(safeText, wrapWidth) as string[]
    lines.forEach((line, index) => {
      if (index === 0 && options.bulletPrefix) {
        drawText('\u2022', preset.marginX + 3, y)
      }
      drawText(line, xStart, y)
      y += lineHeight
    })
    y += options.gap ?? preset.lineGap
  }

  const writeTwoColumnLine = (
    leftText: string,
    rightText: string,
    options: {
      leftFont: 'bold' | 'italic' | 'normal'
      rightFont: 'bold' | 'italic' | 'normal'
      size: number
      leftColor: [number, number, number]
      rightColor: [number, number, number]
    }
  ) => {
    const leftSafe = sanitizeForPdf(leftText)
    const rightSafe = sanitizeForPdf(rightText)
    if (!leftSafe && !rightSafe) return

    const lineHeight = options.size * preset.lineHeightRatio
    doc.setFont('helvetica', options.rightFont)
    doc.setFontSize(options.size)
    const rightWidth = rightSafe ? doc.getTextWidth(rightSafe) + 12 : 0

    doc.setFont('helvetica', options.leftFont)
    doc.setFontSize(options.size)
    if (!dryRun) doc.setTextColor(...options.leftColor)

    const leftLines = leftSafe
      ? (doc.splitTextToSize(leftSafe, Math.max(120, maxWidth - rightWidth)) as string[])
      : ['']

    leftLines.forEach((line, idx) => {
      if (line) drawText(line, preset.marginX, y)
      if (idx === 0 && rightSafe) {
        doc.setFont('helvetica', options.rightFont)
        if (!dryRun) doc.setTextColor(...options.rightColor)
        drawText(rightSafe, pageWidth - preset.marginX, y, 'right')
        doc.setFont('helvetica', options.leftFont)
        if (!dryRun) doc.setTextColor(...options.leftColor)
      }
      y += lineHeight
    })
  }

  // 1. Centered Classic Open-Source ATS Header (Jake's Resume / RenderCV style)
  const nameText = sanitizeForPdf(content.fullName)
  if (nameText) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(preset.nameSize)
    if (!dryRun) doc.setTextColor(15, 23, 42)
    drawText(nameText, centerX, y, 'center')
    y += preset.nameSize * 1.1
  }

  if (content.headline) {
    const headlineText = sanitizeForPdf(content.headline)
    if (headlineText) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(preset.headlineSize)
      if (!dryRun) doc.setTextColor(30, 58, 138)
      drawText(headlineText, centerX, y, 'center')
      y += preset.headlineSize * 1.25
    }
  }

  const contactLine = [content.email, content.phone, content.location]
    .map((part) => sanitizeForPdf(part))
    .filter(Boolean)
    .join('   |   ')
  if (contactLine) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(preset.contactSize)
    if (!dryRun) doc.setTextColor(71, 85, 105)
    drawText(contactLine, centerX, y, 'center')
    y += preset.contactSize * 1.2
  }

  if (!dryRun) {
    doc.setDrawColor(203, 213, 225)
    doc.setLineWidth(0.75)
    doc.line(preset.marginX, y, pageWidth - preset.marginX, y)
  }
  y += 4

  // 2. Professional Summary
  if (content.summary.trim()) {
    writeSectionHeading('Professional Summary')
    writeWrapped(content.summary, { size: preset.bodySize, gap: preset.lineGap })
  }

  // 3. Skills (exact word-level line wrapping so bold labels & commas align cleanly)
  const skillGroups = groupSkillsForDisplay(content.skills)
  if (skillGroups.length > 0) {
    writeSectionHeading('Skills')
    const lineHeight = preset.bodySize * preset.lineHeightRatio

    for (const group of skillGroups) {
      const labelPrefix = `${group.label}: `
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(preset.bodySize)
      const labelWidth = doc.getTextWidth(labelPrefix)

      doc.setFont('helvetica', 'normal')
      const firstLineMax = Math.max(110, maxWidth - labelWidth)
      const tokens = group.items.map((item, idx) =>
        idx < group.items.length - 1 ? `${item},` : item
      )

      const firstLineTokens: string[] = []
      let runningWidth = 0
      const spaceWidth = doc.getTextWidth(' ')

      for (const tok of tokens) {
        const tokWidth = doc.getTextWidth(tok)
        const nextWidth =
          firstLineTokens.length === 0 ? tokWidth : runningWidth + spaceWidth + tokWidth
        if (nextWidth <= firstLineMax || firstLineTokens.length === 0) {
          firstLineTokens.push(tok)
          runningWidth = nextWidth
        } else {
          break
        }
      }

      const remainingTokens = tokens.slice(firstLineTokens.length)

      doc.setFont('helvetica', 'bold')
      if (!dryRun) doc.setTextColor(15, 23, 42)
      drawText(labelPrefix, preset.marginX, y)

      doc.setFont('helvetica', 'normal')
      if (!dryRun) doc.setTextColor(30, 41, 59)
      drawText(firstLineTokens.join(' '), preset.marginX + labelWidth, y)
      y += lineHeight

      if (remainingTokens.length > 0) {
        const wrappedExtra = doc.splitTextToSize(
          remainingTokens.join(' '),
          maxWidth
        ) as string[]
        for (const extraLine of wrappedExtra) {
          drawText(extraLine, preset.marginX, y)
          y += lineHeight
        }
      }
      y += preset.lineGap * 0.5
    }
  }

  // 4. Work Experience (Jake's Resume 2-row subheader: Role + Dates | Italic Company + Location)
  if (content.experience.length > 0) {
    writeSectionHeading('Work Experience')
    for (const exp of content.experience) {
      const period = exp.current
        ? `${exp.startDate} \u2013 Present`
        : [exp.startDate, exp.endDate].filter(Boolean).join(' \u2013 ')

      writeTwoColumnLine(exp.role || exp.company, period, {
        leftFont: 'bold',
        rightFont: 'bold',
        size: preset.bodySize + 0.2,
        leftColor: [15, 23, 42],
        rightColor: [51, 65, 85],
      })

      if (exp.role && (exp.company || exp.location)) {
        writeTwoColumnLine(exp.company, exp.location, {
          leftFont: 'italic',
          rightFont: 'italic',
          size: preset.bodySize - 0.3,
          leftColor: [30, 58, 138],
          rightColor: [71, 85, 105],
        })
      }

      y += 1
      const bullets = normalizeBulletLines(exp.highlights)
      for (const bullet of bullets) {
        writeWrapped(bullet, {
          size: preset.bodySize,
          gap: preset.lineGap * 0.55,
          indent: 11,
          bulletPrefix: true,
        })
      }
      y += preset.itemGap
    }
  }

  // 5. Projects
  if (content.projects.length > 0) {
    writeSectionHeading('Projects')
    for (const proj of content.projects) {
      writeTwoColumnLine(proj.name, proj.url, {
        leftFont: 'bold',
        rightFont: 'italic',
        size: preset.bodySize,
        leftColor: [15, 23, 42],
        rightColor: [30, 58, 138],
      })
      if (proj.summary.trim()) {
        writeWrapped(proj.summary, {
          size: preset.bodySize,
          gap: preset.itemGap,
          indent: 11,
          bulletPrefix: true,
        })
      }
    }
  }

  // 6. Education (2-row subheader: Institution + Years | Italic Degree + Grade)
  if (content.education.length > 0) {
    writeSectionHeading('Education')
    for (const edu of content.education) {
      const years = [edu.startYear, edu.endYear].filter(Boolean).join(' \u2013 ')
      const degree = [edu.degree, edu.field].filter(Boolean).join(' in ')
      writeTwoColumnLine(edu.institution || degree, years, {
        leftFont: 'bold',
        rightFont: 'normal',
        size: preset.bodySize,
        leftColor: [15, 23, 42],
        rightColor: [51, 65, 85],
      })
      if (edu.institution && (degree || edu.grade)) {
        writeTwoColumnLine(degree, edu.grade ? `Grade: ${edu.grade}` : '', {
          leftFont: 'italic',
          rightFont: 'italic',
          size: preset.bodySize - 0.3,
          leftColor: [51, 65, 85],
          rightColor: [71, 85, 105],
        })
      }
      y += preset.lineGap
    }
  }

  // 7. Certifications
  if (content.certifications.length > 0) {
    writeSectionHeading('Certifications')
    for (const cert of content.certifications) {
      const left = [cert.name, cert.issuer].filter(Boolean).join(' \u2014 ')
      writeTwoColumnLine(`\u2022 ${left}`, cert.year, {
        leftFont: 'normal',
        rightFont: 'normal',
        size: preset.bodySize,
        leftColor: [30, 41, 59],
        rightColor: [71, 85, 105],
      })
    }
  }

  return y + preset.marginY
}

export interface GeneratedPdfResult {
  file: File
  pageCount: number
  presetName: string
}

/**
 * Generates an open-source inspired (Jake's Resume / RenderCV) single-page A4 ATS PDF File
 * along with layout metadata for live previewing.
 */
export async function buildTailoredResumePdfWithMeta(
  content: TailoredResumeContent,
  jobTitle: string,
  company: string,
  version: number
): Promise<GeneratedPdfResult> {
  const { jsPDF } = await import('jspdf')
  const probeDoc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageHeight = probeDoc.internal.pageSize.getHeight()

  let chosenPreset = LAYOUT_PRESETS[LAYOUT_PRESETS.length - 1]
  let chosenContent = content

  let fitted = false
  for (const preset of LAYOUT_PRESETS) {
    const neededHeight = renderResumePass(
      { doc: probeDoc, preset, dryRun: true },
      content
    )
    if (neededHeight <= pageHeight) {
      chosenPreset = preset
      fitted = true
      break
    }
  }

  if (!fitted) {
    const fallbackCaps: Array<[number, number]> = [
      [4, 22],
      [3, 18],
      [2, 14],
      [2, 10],
    ]
    for (const [maxBullets, maxSkills] of fallbackCaps) {
      const trimmed = compactContentIfNeeded(content, maxBullets, maxSkills)
      const neededHeight = renderResumePass(
        { doc: probeDoc, preset: chosenPreset, dryRun: true },
        trimmed
      )
      chosenContent = trimmed
      if (neededHeight <= pageHeight) break
    }
  }

  const finalDoc = new jsPDF({ unit: 'pt', format: 'a4' })
  renderResumePass({ doc: finalDoc, preset: chosenPreset, dryRun: false }, chosenContent)

  const slug = `${content.fullName}_${company}_${jobTitle}_v${version}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 72)

  const blob = finalDoc.output('blob')
  const file = new File([blob], `${slug || 'tailored_resume'}.pdf`, {
    type: 'application/pdf',
  })

  return {
    file,
    pageCount: finalDoc.getNumberOfPages(),
    presetName: chosenPreset.name,
  }
}

/** Generates the 1-page A4 PDF File. */
export async function buildTailoredResumePdfFile(
  content: TailoredResumeContent,
  jobTitle: string,
  company: string,
  version: number
): Promise<File> {
  const { file } = await buildTailoredResumePdfWithMeta(
    content,
    jobTitle,
    company,
    version
  )
  return file
}

/** Triggers browser download for a generated PDF File. */
export function downloadPdfFile(file: File): void {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
