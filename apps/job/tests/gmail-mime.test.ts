import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  buildApplicationEmailDraft,
  buildMailtoHref,
  encodeGmailRawMessage,
  extractEmailAddress,
  formatReplySubject,
} from '../src/lib/gmail-mime.ts'

function decodeBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/')
  return Buffer.from(padded, 'base64').toString('utf8')
}

describe('extractEmailAddress', () => {
  it('extracts clean addresses from display-name headers and plain emails', () => {
    assert.equal(
      extractEmailAddress('Acme Recruiting <talent@acme.com>'),
      'talent@acme.com'
    )
    assert.equal(extractEmailAddress('hr@company.co.in'), 'hr@company.co.in')
    assert.equal(extractEmailAddress('Sent to unknown'), '')
  })
})

describe('formatReplySubject', () => {
  it('prefixes Re: only when absent', () => {
    assert.equal(formatReplySubject('Interview Invite'), 'Re: Interview Invite')
    assert.equal(formatReplySubject('Re: Interview Invite'), 'Re: Interview Invite')
    assert.equal(formatReplySubject('re: interview'), 're: interview')
  })
})

describe('encodeGmailRawMessage', () => {
  it('creates a valid base64url RFC 2822 UTF-8 MIME payload', () => {
    const raw = encodeGmailRawMessage({
      from: 'candidate@gmail.com',
      to: 'Talent Team <recruiter@company.com>',
      subject: 'Application Follow-up — Product Designer',
      body: 'Hi team,\nThank you for reviewing my application!\nBest,\nSameeksha',
    })

    assert.ok(!/[+/=]/.test(raw), 'should use URL-safe base64 without padding')

    const decoded = decodeBase64Url(raw)
    assert.match(decoded, /^From: candidate@gmail\.com\r\n/)
    assert.match(decoded, /\r\nTo: recruiter@company\.com\r\n/)
    assert.match(decoded, /\r\nSubject: =\?UTF-8\?B\?/)
    assert.match(decoded, /\r\nMIME-Version: 1\.0\r\n/)
    assert.match(decoded, /\r\n\r\nHi team,\r\nThank you for reviewing my application!/)
  })

  it('rejects invalid recipient or header injection attempts', () => {
    assert.throws(
      () =>
        encodeGmailRawMessage({
          to: 'not-an-email',
          subject: 'Hello',
          body: 'Test',
        }),
      /valid recipient/i
    )
    assert.throws(
      () =>
        encodeGmailRawMessage({
          to: 'recruiter@company.com',
          subject: 'Hello\r\nBcc: evil@attacker.com',
          body: 'Test',
        }),
      /single-line/i
    )
  })
})

describe('buildApplicationEmailDraft & buildMailtoHref', () => {
  it('prefers the tailored cover letter when provided and builds a safe mailto URL', () => {
    const draft = buildApplicationEmailDraft({
      candidateName: 'Sameeksha Rai',
      candidateEmail: 'rai.sameeksha99@gmail.com',
      jobTitle: 'Product Designer- Cloud',
      company: 'Mendix',
      coverLetter: 'Dear Mendix Hiring Team,\n\nTailored letter here.',
    })
    assert.equal(
      draft.subject,
      'Application for Product Designer- Cloud at Mendix — Sameeksha Rai'
    )
    assert.equal(draft.body, 'Dear Mendix Hiring Team,\n\nTailored letter here.')

    const href = buildMailtoHref({
      to: 'raisameeksha93@gmail.com',
      subject: draft.subject,
      body: draft.body,
    })
    assert.ok(href.startsWith('mailto:raisameeksha93%40gmail.com?'))
    assert.ok(href.includes('subject=Application'))
  })
})
