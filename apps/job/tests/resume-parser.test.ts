import assert from 'node:assert/strict'
import {
  mergeParsedIntoProfile,
  parseResumeText,
} from '../src/lib/resume-parser.ts'
import { createEmptyProfile } from '../src/types/profile.types.ts'

const SAMPLE_RESUME = `
Sameeksha Rai
Senior Frontend Engineer | Bengaluru, India
sameeksha@example.com | +91 98765 43210

Summary
Product-focused engineer with 5 years of experience building React and TypeScript applications.

Skills
TypeScript, React, Next.js, Tailwind CSS, Supabase, PostgreSQL

Experience
Senior Frontend Engineer | FinFlow Labs Jan 2023 - Present
• Built cashflow analytics dashboards in React and TypeScript
• Reduced bundle size by 35%

Frontend Developer | PixelCraft May 2020 - Dec 2022
• Shipped accessible component library with Tailwind CSS

Education
B.Tech in Computer Science — NIT Karnataka 2016 - 2020

Projects
Job Copilot — https://github.com/example/job-copilot
• AI career management workspace with Supabase RLS

Certifications
AWS Certified Cloud Practitioner — Amazon 2024
`

const parsed = parseResumeText(SAMPLE_RESUME)

assert.equal(parsed.fullName, 'Sameeksha Rai')
assert.equal(parsed.headline, 'Senior Frontend Engineer')
assert.equal(parsed.location, 'Bengaluru, India')
assert.equal(parsed.email, 'sameeksha@example.com')
assert.ok(parsed.phone.includes('98765'))
assert.ok(parsed.summary.includes('React and TypeScript'))
assert.ok(parsed.skills.includes('TypeScript'))
assert.ok(parsed.skills.includes('Supabase'))
assert.equal(parsed.experience.length, 2)
assert.equal(parsed.experience[0].role, 'Senior Frontend Engineer')
assert.equal(parsed.experience[0].company, 'FinFlow Labs')
assert.equal(parsed.experience[0].current, true)
assert.equal(parsed.education.length, 1)
assert.equal(parsed.education[0].startYear, '2016')
assert.equal(parsed.education[0].endYear, '2020')
assert.equal(parsed.projects.length, 1)
assert.equal(parsed.certifications.length, 1)

const existing = {
  ...createEmptyProfile('existing@example.com', 'Custom Name'),
  skills: ['GraphQL'],
}

const filledEmpty = mergeParsedIntoProfile(existing, parsed, 'fill-empty')
assert.equal(filledEmpty.fullName, 'Custom Name')
assert.equal(filledEmpty.email, 'existing@example.com')
assert.equal(filledEmpty.location, 'Bengaluru, India')
assert.ok(filledEmpty.skills.includes('GraphQL'))
assert.ok(filledEmpty.skills.includes('TypeScript'))

const replaced = mergeParsedIntoProfile(existing, parsed, 'replace')
assert.equal(replaced.fullName, 'Sameeksha Rai')
assert.equal(replaced.email, 'sameeksha@example.com')

console.log('Resume parser unit checks passed.')
