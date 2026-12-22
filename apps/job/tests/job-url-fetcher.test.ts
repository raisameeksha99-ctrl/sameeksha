import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  detectPortalFromUrl,
  extractJobDetailsFromHtml,
} from '../src/lib/job-url-parser.ts'

describe('detectPortalFromUrl', () => {
  it('identifies known ATS and job portals', () => {
    assert.equal(
      detectPortalFromUrl('https://jobs.smartrecruiters.com/Acme/123-product-designer'),
      'smartrecruiters'
    )
    assert.equal(
      detectPortalFromUrl('https://jobs.ashbyhq.com/notion/abc-123'),
      'ashby'
    )
    assert.equal(
      detectPortalFromUrl('https://boards.greenhouse.io/figma/jobs/456'),
      'greenhouse'
    )
    assert.equal(
      detectPortalFromUrl('https://jobs.lever.co/stripe/xyz-789'),
      'lever'
    )
    assert.equal(
      detectPortalFromUrl('https://www.linkedin.com/jobs/view/999'),
      'linkedin'
    )
    assert.equal(
      detectPortalFromUrl('https://www.naukri.com/job-listings-ui-ux-123'),
      'naukri'
    )
    assert.equal(
      detectPortalFromUrl('https://careers.example.com/roles/designer'),
      'company-career'
    )
  })
})

describe('extractJobDetailsFromHtml', () => {
  it('extracts JSON-LD JobPosting fields including TELECOMMUTE and baseSalary', () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <script type="application/ld+json">
            {
              "@context": "https://schema.org",
              "@type": "JobPosting",
              "title": "Senior Product Designer",
              "datePosted": "2026-12-15T10:00:00Z",
              "jobLocationType": "TELECOMMUTE",
              "hiringOrganization": { "name": "Acme Health" },
              "jobLocation": {
                "address": {
                  "addressLocality": "Gurugram",
                  "addressRegion": "Haryana",
                  "addressCountry": "IN"
                }
              },
              "baseSalary": {
                "currency": "INR",
                "value": { "minValue": 2400000, "maxValue": 3200000 }
              },
              "description": "<p>Design B2B SaaS workflows with 3-5 years of Figma, Design Systems, and Prototyping experience.</p>"
            }
          </script>
        </head>
        <body></body>
      </html>
    `

    const parsed = extractJobDetailsFromHtml(
      html,
      'https://careers.acmehealth.com/jobs/1',
      ['Figma', 'Design Systems']
    )

    assert.equal(parsed.title, 'Senior Product Designer')
    assert.equal(parsed.company, 'Acme Health')
    assert.equal(parsed.sourcePortal, 'company-career')
    assert.equal(parsed.location, 'Gurugram, Haryana, IN')
    assert.equal(parsed.workMode, 'remote')
    assert.equal(parsed.salaryRange, 'INR 2400000 - 3200000')
    assert.equal(parsed.postedAt, '2026-12-15')
    assert.equal(parsed.experienceRange, '3-5 years')
    assert.ok(parsed.skillsText.includes('Figma'))
    assert.ok(parsed.description.includes('B2B SaaS workflows'))
    assert.equal(parsed.fetchedVia, 'JSON-LD JobPosting')
  })

  it('falls back to OpenGraph and article HTML when JSON-LD is absent', () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <meta property="og:title" content="Lead UX Designer | PixelWorks" />
          <meta property="og:site_name" content="PixelWorks" />
          <meta property="og:description" content="Lead enterprise UX design." />
        </head>
        <body>
          <article>
            <h1>Lead UX Designer</h1>
            <p>Hybrid role in Bengaluru requiring 4-6 years experience in Figma, User Research, and Wireframing.</p>
          </article>
        </body>
      </html>
    `

    const parsed = extractJobDetailsFromHtml(
      html,
      'https://pixelworks.io/careers/lead-ux',
      ['Figma', 'User Research']
    )

    assert.equal(parsed.title, 'Lead UX Designer')
    assert.equal(parsed.company, 'PixelWorks')
    assert.equal(parsed.workMode, 'hybrid')
    assert.equal(parsed.experienceRange, '4-6 years')
    assert.ok(parsed.skillsText.includes('Figma'))
    assert.ok(parsed.description.includes('Hybrid role in Bengaluru'))
    assert.equal(parsed.fetchedVia, 'HTML page parser')
  })
})
