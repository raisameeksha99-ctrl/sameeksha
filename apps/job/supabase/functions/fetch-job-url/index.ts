import { createClient } from '@supabase/supabase-js'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/(p|div|li|h\d|br)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

function isSafePublicUrl(url: URL): boolean {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false
  const host = url.hostname.toLowerCase()
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.startsWith('169.254.') ||
    host.endsWith('.local')
  ) {
    return false
  }
  return true
}

async function tryGreenhouseApi(url: URL) {
  if (!url.hostname.toLowerCase().includes('greenhouse.io')) return null
  const parts = url.pathname.split('/').filter(Boolean)
  const jobsIdx = parts.indexOf('jobs')
  if (jobsIdx <= 0 || !parts[jobsIdx + 1]) return null

  const board = parts[jobsIdx - 1]
  const jobId = parts[jobsIdx + 1]
  const res = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board)}/jobs/${encodeURIComponent(jobId)}`
  )
  if (!res.ok) return null
  const data = (await res.json()) as {
    title?: string
    location?: { name?: string }
    updated_at?: string
    content?: string
  }
  return {
    title: data.title ?? '',
    company: board.charAt(0).toUpperCase() + board.slice(1),
    location: data.location?.name ?? '',
    postedAt: data.updated_at ?? '',
    description: stripHtml(data.content ?? '').slice(0, 6000),
  }
}

async function tryLeverApi(url: URL) {
  if (!url.hostname.toLowerCase().includes('lever.co')) return null
  const parts = url.pathname.split('/').filter(Boolean)
  if (parts.length < 2) return null

  const [company, postingId] = parts
  const res = await fetch(
    `https://api.lever.co/v0/postings/${encodeURIComponent(company)}/${encodeURIComponent(postingId)}`
  )
  if (!res.ok) return null
  const data = (await res.json()) as {
    text?: string
    createdAt?: number
    descriptionPlain?: string
    categories?: { location?: string; commitment?: string }
    lists?: Array<{ text?: string; content?: string }>
  }

  const sections = (data.lists ?? [])
    .map((l) => `${l.text ?? ''}\n${stripHtml(l.content ?? '')}`)
    .join('\n\n')
  const description = [data.descriptionPlain ?? '', sections]
    .filter(Boolean)
    .join('\n\n')
    .slice(0, 6000)

  return {
    title: data.text ?? '',
    company: company.charAt(0).toUpperCase() + company.slice(1),
    location: data.categories?.location ?? '',
    postedAt: data.createdAt ? new Date(data.createdAt).toISOString() : '',
    description,
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')
    const authHeader = req.headers.get('Authorization')
    if (!supabaseUrl || !supabaseAnonKey || !authHeader) {
      return jsonResponse({ error: 'Unauthorized' }, 401)
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser()
    if (userError || !user) {
      return jsonResponse({ error: 'Unauthorized' }, 401)
    }

    const body = (await req.json()) as { url?: string }
    const rawUrl = body.url?.trim()
    if (!rawUrl) {
      return jsonResponse({ error: 'Missing url' }, 400)
    }

    const parsedUrl = new URL(rawUrl)
    if (!isSafePublicUrl(parsedUrl)) {
      return jsonResponse({ error: 'Invalid or non-public URL' }, 400)
    }

    const gh = await tryGreenhouseApi(parsedUrl)
    if (gh) return jsonResponse(gh)

    const lever = await tryLeverApi(parsedUrl)
    if (lever) return jsonResponse(lever)

    const pageRes = await fetch(parsedUrl.toString(), {
      headers: {
        'User-Agent': 'JobCopilotBot/1.0 (+https://sameeksha.dev)',
        Accept: 'text/html,application/xhtml+xml',
      },
    })

    if (!pageRes.ok) {
      return jsonResponse(
        {
          error: `Portal returned HTTP ${pageRes.status} (site may require login or block automated access). Please paste the JD text manually.`,
        },
        422
      )
    }

    const html = await pageRes.text()
    return jsonResponse({ html: html.slice(0, 250_000) })
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Failed to fetch URL' },
      500
    )
  }
})
