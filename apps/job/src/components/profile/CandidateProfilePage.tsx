import { useCallback, useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import {
  calculateProfileCompleteness,
  fetchCandidateProfile,
  fetchMasterResumes,
  saveCandidateProfile,
} from '@/lib/profile'
import {
  mergeParsedIntoProfile,
  type ParsedResumeData,
} from '@/lib/resume-parser'
import {
  createEmptyProfile,
  type CandidateProfileForm,
  type MasterResumeRow,
} from '@/types/profile.types'
import { MasterResumesSection } from '@/components/profile/MasterResumesSection'
import { ProfileCredentialsSection } from '@/components/profile/ProfileCredentialsSection'
import { ProfileOverviewSection } from '@/components/profile/ProfileOverviewSection'
import { ResumeUploadParserCard } from '@/components/profile/ResumeUploadParserCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { TabsBar } from '@/components/ui/tabs'

type ProfileTab = 'overview' | 'credentials' | 'resumes'

interface CandidateProfilePageProps {
  userId: string
  userEmail: string
}

/** Module A workspace: candidate profile editor, resume parser, and master resume manager. */
export function CandidateProfilePage({
  userId,
  userEmail,
}: CandidateProfilePageProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview')
  const [profile, setProfile] = useState<CandidateProfileForm>(() =>
    createEmptyProfile(userEmail)
  )
  const [resumes, setResumes] = useState<MasterResumeRow[]>([])
  const [parsedPreview, setParsedPreview] = useState<{
    fileName: string
    data: ParsedResumeData
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  const refreshResumes = useCallback(async () => {
    const list = await fetchMasterResumes(userId)
    setResumes(list)
  }, [userId])

  useEffect(() => {
    let active = true

    Promise.all([
      fetchCandidateProfile(userId, userEmail),
      fetchMasterResumes(userId),
    ])
      .then(([loadedProfile, loadedResumes]) => {
        if (!active) return
        setProfile(loadedProfile)
        setResumes(loadedResumes)
        setNotice(null)
      })
      .catch((err) => {
        if (!active) return
        setNotice({
          kind: 'err',
          text: err instanceof Error ? err.message : 'Failed to load candidate profile',
        })
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId, userEmail])

  async function handleSaveProfile() {
    setSaving(true)
    setNotice(null)
    try {
      const updated = await saveCandidateProfile(userId, profile)
      setProfile(updated)
      setNotice({ kind: 'ok', text: 'Candidate profile saved to Supabase.' })
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to save profile',
      })
    } finally {
      setSaving(false)
    }
  }

  function handleApplyParsed(
    parsed: ParsedResumeData,
    mode: 'fill-empty' | 'replace'
  ) {
    setProfile((prev) => mergeParsedIntoProfile(prev, parsed, mode))
    setParsedPreview(null)
    setNotice({
      kind: 'ok',
      text: 'Parsed resume details applied to the form. Review your fields and click "Save profile" to persist.',
    })
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Loading candidate profile...
        </CardContent>
      </Card>
    )
  }

  const completeness = calculateProfileCompleteness(profile, resumes)

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <p className="text-sm font-medium">Profile Readiness</p>
              <Badge variant="secondary" className="font-mono">
                {completeness}%
              </Badge>
            </div>
            <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${completeness}%` }}
              />
            </div>
          </div>

          <Button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveProfile()}
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save profile'}</span>
          </Button>
        </CardContent>
      </Card>

      <ResumeUploadParserCard
        userId={userId}
        resumes={resumes}
        parsedPreview={parsedPreview}
        onParsedPreviewChange={setParsedPreview}
        onApplyParsed={handleApplyParsed}
        onUploaded={refreshResumes}
      />

      {notice && (
        <p
          className={
            notice.kind === 'ok' ? 'text-sm text-success' : 'text-sm text-destructive'
          }
        >
          {notice.text}
        </p>
      )}

      <TabsBar
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'overview', label: 'Overview & Preferences' },
          {
            id: 'credentials',
            label: 'Experience & Credentials',
            badge:
              profile.experience.length +
              profile.education.length +
              profile.projects.length,
          },
          { id: 'resumes', label: 'Master Resumes', badge: resumes.length },
        ]}
      />

      {activeTab === 'overview' && (
        <ProfileOverviewSection profile={profile} onChange={setProfile} />
      )}
      {activeTab === 'credentials' && (
        <ProfileCredentialsSection profile={profile} onChange={setProfile} />
      )}
      {activeTab === 'resumes' && (
        <MasterResumesSection
          userId={userId}
          resumes={resumes}
          onRefresh={refreshResumes}
          onLoadParsedFromResume={(fileName, data) => {
            setParsedPreview({ fileName, data })
          }}
        />
      )}
    </div>
  )
}
