/**
 * User data isolation (RLS + private Storage) verification script.
 *
 * Run against a connected Supabase instance (hosted dev project or local `supabase start`):
 *   node --env-file=apps/job/.env apps/job/tests/rls-isolation.test.ts
 */
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '../src/types/database.types.ts'

const url = process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey =
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  console.error(
    'Set VITE_SUPABASE_URL/NEXT_PUBLIC_SUPABASE_URL and VITE_SUPABASE_ANON_KEY/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY before running RLS isolation test.'
  )
  process.exit(1)
}

function makeClient() {
  return createClient<Database>(url!, anonKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

async function getAuthenticatedClient(email: string, password: string) {
  const client = makeClient()
  const signIn = await client.auth.signInWithPassword({ email, password })
  if (!signIn.error && signIn.data.user && signIn.data.session) {
    return { client, userId: signIn.data.user.id }
  }

  const signUp = await client.auth.signUp({ email, password })
  assert.ifError(signUp.error)
  assert.ok(signUp.data.user, `User ${email} must be created`)
  assert.ok(
    signUp.data.session,
    'Email confirmation is enabled on this Supabase project (mailer_autoconfirm=false). Either disable Confirm Email in dev or pass TEST_USER_A_EMAIL/PASSWORD and TEST_USER_B_EMAIL/PASSWORD.'
  )
  return { client, userId: signUp.data.user.id }
}

async function main() {
  const suffix = Date.now()
  const password = `TestPass!${suffix}`
  const emailA = process.env.TEST_USER_A_EMAIL || `rls.user.a.${suffix}@gmail.com`
  const passA = process.env.TEST_USER_A_PASSWORD || password
  const emailB = process.env.TEST_USER_B_EMAIL || `rls.user.b.${suffix}@gmail.com`
  const passB = process.env.TEST_USER_B_PASSWORD || password

  const { client: clientA, userId: userAId } = await getAuthenticatedClient(emailA, passA)
  const { client: clientB } = await getAuthenticatedClient(emailB, passB)

  // 1. User A inserts a job record
  const insertJob = await clientA
    .from('jobs')
    .insert({
      user_id: userAId,
      source_portal: 'linkedin',
      source_url: `https://example.com/jobs/${suffix}`,
      title: 'Senior Frontend Engineer',
      company: 'Example Corp',
    })
    .select('id')
    .single()
  assert.ifError(insertJob.error)

  // 2. User B must NOT see User A's job or candidate profile
  const bReadsJobs = await clientB.from('jobs').select('id').eq('id', insertJob.data.id)
  assert.ifError(bReadsJobs.error)
  assert.equal(bReadsJobs.data.length, 0, 'User B must not read User A jobs')

  const bReadsProfile = await clientB
    .from('candidate_profiles')
    .select('id')
    .eq('id', userAId)
  assert.ifError(bReadsProfile.error)
  assert.equal(bReadsProfile.data.length, 0, 'User B must not read User A profile')

  // 3. User B must NOT be able to upload into User A's private resume folder
  const badUpload = await clientB.storage
    .from('resumes')
    .upload(`${userAId}/master/unauthorized.pdf`, new Blob(['%PDF-1.4']), {
      contentType: 'application/pdf',
    })
  assert.ok(badUpload.error, 'User B upload to User A folder must be rejected by storage RLS')

  console.log('RLS and Storage isolation checks passed.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
