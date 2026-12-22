export const GMAIL_READONLY_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly'
export const GMAIL_SEND_SCOPE = 'https://www.googleapis.com/auth/gmail.send'
export const GMAIL_SCOPES = [GMAIL_READONLY_SCOPE, GMAIL_SEND_SCOPE] as const

const EMAIL_REGEX = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/

function hasCrlf(value: string): boolean {
  return /[\r\n]/.test(value)
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function toBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function encodeHeaderSubject(subject: string): string {
  const clean = subject.replace(/[\r\n]+/g, ' ').trim()
  if (/^[\x20-\x7E]*$/.test(clean)) {
    return clean
  }
  const utf8Bytes = new TextEncoder().encode(clean)
  return `=?UTF-8?B?${bytesToBase64(utf8Bytes)}?=`
}

/** Extracts a bare email address from headers like "Talent Team <jobs@acme.com>". */
export function extractEmailAddress(rawHeader: string): string {
  const trimmed = rawHeader.trim()
  if (!trimmed) return ''

  const bracketMatch = trimmed.match(/<([^<>\s]+@[^<>\s]+)>/)
  if (bracketMatch?.[1] && EMAIL_REGEX.test(bracketMatch[1])) {
    return bracketMatch[1]
  }

  const inlineMatch = trimmed.match(/[^\s<>,"']+@[^\s<>,"']+\.[^\s<>,"']+/)
  if (inlineMatch?.[0] && EMAIL_REGEX.test(inlineMatch[0])) {
    return inlineMatch[0]
  }

  return EMAIL_REGEX.test(trimmed) ? trimmed : ''
}

/** Prepends "Re: " to a subject unless it is already a reply subject. */
export function formatReplySubject(subject: string): string {
  const clean = subject.trim()
  if (!clean) return 'Re: Application Follow-up'
  return /^re:/i.test(clean) ? clean : `Re: ${clean}`
}

/** Builds a clean application outreach subject and body from verified profile, job, and cover letter data. */
export function buildApplicationEmailDraft(params: {
  candidateName: string
  candidateEmail: string
  candidatePhone?: string
  candidateLocation?: string
  headline?: string
  jobTitle: string
  company: string
  coverLetter?: string | null
  topSkills?: string[]
}): { subject: string; body: string } {
  const name = params.candidateName.trim() || 'Candidate'
  const subject = `Application for ${params.jobTitle} at ${params.company} — ${name}`

  const existingCover = params.coverLetter?.trim()
  if (existingCover) {
    return { subject, body: existingCover }
  }

  const contactParts = [
    params.candidateEmail.trim(),
    params.candidatePhone?.trim(),
    params.candidateLocation?.trim(),
  ].filter(Boolean)
  const skillsLine =
    params.topSkills && params.topSkills.length > 0
      ? `Core skills: ${params.topSkills.slice(0, 6).join(', ')}.\n\n`
      : ''

  const body = [
    `Dear ${params.company} Hiring Team,`,
    '',
    `Please find my application for the ${params.jobTitle} role at ${params.company}${params.headline ? ` as a ${params.headline}` : ''}.`,
    '',
    `${skillsLine}Thank you for your time and consideration.`,
    '',
    'Best regards,',
    name,
    contactParts.join(' · '),
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n')

  return { subject, body }
}

/** Builds a mailto: link as an immediate local fallback when Gmail OAuth is not configured. */
export function buildMailtoHref(params: {
  to: string
  subject: string
  body: string
}): string {
  const recipient = extractEmailAddress(params.to) || params.to.trim()
  const qs = new URLSearchParams()
  if (params.subject.trim()) qs.set('subject', params.subject.trim())
  if (params.body.trim()) qs.set('body', params.body.trim())
  return `mailto:${encodeURIComponent(recipient)}?${qs.toString()}`
}

/** Builds and base64url-encodes a UTF-8 RFC 2822 email payload for Gmail API messages.send. */
export function encodeGmailRawMessage(params: {
  to: string
  subject: string
  body: string
  from?: string
}): string {
  const toAddress = extractEmailAddress(params.to) || params.to.trim()
  if (!toAddress || !EMAIL_REGEX.test(toAddress) || hasCrlf(params.to)) {
    throw new Error('Please enter a valid recipient email address.')
  }

  const cleanSubject = params.subject.trim()
  if (!cleanSubject || hasCrlf(params.subject)) {
    throw new Error('Please enter a valid single-line email subject.')
  }

  const cleanBody = params.body.trim()
  if (!cleanBody) {
    throw new Error('Email body cannot be empty.')
  }

  const headers: string[] = []
  if (params.from?.trim()) {
    const cleanFrom = extractEmailAddress(params.from)
    if (cleanFrom && !hasCrlf(params.from)) {
      headers.push(`From: ${cleanFrom}`)
    }
  }
  headers.push(`To: ${toAddress}`)
  headers.push(`Subject: ${encodeHeaderSubject(cleanSubject)}`)
  headers.push('MIME-Version: 1.0')
  headers.push('Content-Type: text/plain; charset="UTF-8"')
  headers.push('Content-Transfer-Encoding: 8bit')

  const rawMime = `${headers.join('\r\n')}\r\n\r\n${cleanBody.replace(/\r?\n/g, '\r\n')}`
  const bytes = new TextEncoder().encode(rawMime)
  return toBase64Url(bytes)
}
