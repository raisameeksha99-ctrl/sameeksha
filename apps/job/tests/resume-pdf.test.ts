import assert from 'node:assert/strict'
import {
  buildTailoredResumePdfFile,
  groupSkillsForDisplay,
  sanitizeForPdf,
} from '../src/lib/resume-pdf.ts'
import { normalizeBulletLines } from '../src/lib/resume-parser.ts'
import type { TailoredResumeContent } from '../src/lib/resume-tailor.ts'

// 1. Sanitization removes PUA bullet glyphs and non-WinAnsi symbols
const sanitized = sanitizeForPdf('Proven background: \uF0B7 Simplified workflows \u2192 22% faster ₹10L')
assert.equal(sanitized.includes('\uF0B7'), false)
assert.equal(sanitized.includes('INR 10L'), true)
assert.equal(sanitized.includes('->'), true)
assert.equal(sanitized.startsWith('Proven background: Simplified'), true)

// 2. Wrapped PDF lines merge back into single bullets cleanly
const merged = normalizeBulletLines(
  '\uF0B7 Simplified complex radiology workflows for\nhospital administrators and doctors.\n\uF0B7 Built design system patterns'
)
assert.equal(merged.length, 2)
assert.equal(
  merged[0],
  'Simplified complex radiology workflows for hospital administrators and doctors.'
)
assert.equal(merged[1], 'Built design system patterns')

// 3. Heavy multi-section resume must fit cleanly onto exactly 1 A4 page
const heavyContent: TailoredResumeContent = {
  fullName: 'Sameeksha Rai',
  email: 'rai.sameeksha99@gmail.com',
  phone: '9654603671',
  location: 'Bengaluru, India',
  headline: 'Product Designer',
  summary:
    'Product Designer with 4+ years of experience specializing in Figma, Prototyping, B2B SaaS, Design Systems, aligned for the Product Designer - Cloud role at Mendix. Proven background: \uF0B7 Simplified complex radiology and laboratory workflows across enterprise hospital applications.',
  skills: [
    'Prototyping', 'B2B SaaS', 'Figma', 'UX Design', 'Interaction Design',
    'Information Architecture', 'User Flows', 'Wireframing', 'Design Systems',
    'Usability Testing', 'Enterprise UX', 'Complex Workflows', 'Data-heavy Interfaces',
    'Healthcare UX', 'Dashboard', 'AI-assisted Prototyping', 'Design-to-Code',
    'Prompt Design', 'Cursor', 'ChatGPT', 'Claude', 'Adobe Illustrator', 'Canva',
  ],
  experience: [
    {
      id: 'exp-1',
      company: 'IQ Line',
      role: 'Associate Product Designer',
      location: 'Bengaluru',
      startDate: 'May 2025',
      endDate: '',
      current: true,
      highlights: [
        '\uF0B7 Simplified complex radiology and laboratory workflows by restructuring information architecture and navigation for\nhospital administrators, doctors, nurses, and lab technicians — reducing navigation time by 22%.',
        '\uF0B7 Mapped and restructured sample operations, administration, inventory, and exception-aware task flows.',
        '\uF0B7 Simplified PACS and medical imaging workflows by improving hierarchy between patient, study, series, and instance data.',
        '\uF0B7 Designed analytics and data-intensive dashboard patterns to support monitoring across role-based enterprise products.',
        '\uF0B7 Collaborated with Product Managers and Engineers throughout discovery to establish reusable design-system patterns.',
      ].join('\n'),
    },
    {
      id: 'exp-2',
      company: 'Studio 24',
      role: 'Graphic Designer',
      location: 'Remote',
      startDate: 'Feb 2025',
      endDate: 'Apr 2025',
      current: false,
      highlights: [
        '\uF0B7 Designed brand identity assets, web UI mockups, and interactive campaign collateral.',
        '\uF0B7 Delivered responsive landing pages and modular Figma component libraries.',
      ].join('\n'),
    },
    {
      id: 'exp-3',
      company: 'Previous Tech',
      role: 'UI/UX Designer',
      location: 'Delhi',
      startDate: 'Jan 2022',
      endDate: 'Jan 2025',
      current: false,
      highlights: [
        '\uF0B7 Conducted user interviews and usability tests across 12 B2B SaaS enterprise workflows.',
        '\uF0B7 Built multi-brand Figma token system adopted by 4 engineering squads.',
      ].join('\n'),
    },
  ],
  education: [
    {
      id: 'edu-1',
      institution: 'National Institute of Design',
      degree: 'B.Des',
      field: 'Interaction Design',
      startYear: '2018',
      endYear: '2022',
      grade: '8.7 CGPA',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'FinFlow Analytics',
      role: 'Lead Designer',
      url: 'https://github.com/example/finflow',
      summary: 'Designed cashflow intelligence dashboards and reusable Tailwind design tokens.',
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'Google UX Design Professional Certificate',
      issuer: 'Coursera',
      year: '2023',
      url: '',
    },
  ],
  analysis: {
    requiredKeywords: ['Figma', 'Design Systems'],
    matchedKeywords: ['Figma', 'Design Systems'],
    gapKeywords: [],
    matchScore: 90,
    provenanceNotes: [],
  },
  masterResumeTitle: 'Product Designer CV (v1)',
}

const pdfFile = await buildTailoredResumePdfFile(
  heavyContent,
  'Product Designer - Cloud',
  'Mendix',
  1
)
assert.equal(pdfFile.type, 'application/pdf')
assert.ok(pdfFile.size > 1000)

const rawBytes = Buffer.from(await pdfFile.arrayBuffer()).toString('latin1')
assert.equal(
  rawBytes.includes('( S i m p l i f i e d'),
  false,
  'PDF stream must not contain UTF-16BE spaced characters'
)
assert.equal(rawBytes.includes('Simplified complex radiology'), true)

// Count PDF /Page objects (excluding /Pages catalog)
const pageMatches = rawBytes.match(/\/Type\s*\/Page\b(?!s)/g) ?? []
assert.equal(pageMatches.length, 1, `Expected 1-page PDF, got ${pageMatches.length} pages`)

// Verify ATS standard headings & structured skill grouping
assert.equal(rawBytes.includes('PROFESSIONAL SUMMARY'), true)
assert.equal(rawBytes.includes('SKILLS'), true)
assert.equal(rawBytes.includes('WORK EXPERIENCE'), true)
assert.equal(rawBytes.includes('EDUCATION'), true)

const grouped = groupSkillsForDisplay(heavyContent.skills)
assert.ok(grouped.some((g) => g.label === 'Core Competencies'))
assert.ok(grouped.some((g) => g.label === 'Tools & Technologies'))

console.log('1-page PDF layout and WinAnsi sanitization checks passed.')
