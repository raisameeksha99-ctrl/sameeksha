import { requireSupabaseClient } from '@/lib/supabase'

export const RESUMES_BUCKET = 'resumes'

export type ResumeFolder = 'master' | 'tailored'

/** Builds a per-user storage object path that satisfies storage RLS policies. */
export function buildUserResumePath(
  userId: string,
  folder: ResumeFolder,
  fileName: string
): string {
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_')
  return `${userId}/${folder}/${Date.now()}-${safeName}`
}

/** Uploads a resume file into the user's private folder in the resumes bucket. */
export async function uploadPrivateResume(
  userId: string,
  folder: ResumeFolder,
  file: File
) {
  const supabase = requireSupabaseClient()
  const path = buildUserResumePath(userId, folder, file.name)

  const { data, error } = await supabase.storage
    .from(RESUMES_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'application/pdf',
    })

  if (error) throw error
  return data.path
}

/** Creates a short-lived signed URL for reading a private resume file. */
export async function getResumeSignedUrl(path: string, expiresInSeconds = 300) {
  const supabase = requireSupabaseClient()
  const { data, error } = await supabase.storage
    .from(RESUMES_BUCKET)
    .createSignedUrl(path, expiresInSeconds)

  if (error) throw error
  return data.signedUrl
}

/** Deletes a resume object owned by the authenticated user. */
export async function deletePrivateResume(path: string) {
  const supabase = requireSupabaseClient()
  const { error } = await supabase.storage.from(RESUMES_BUCKET).remove([path])
  if (error) throw error
}
