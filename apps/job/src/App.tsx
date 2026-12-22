import { useState } from 'react'
import { AuthProvider } from '@/contexts/AuthContext'
import { useAuth } from '@/contexts/auth-context'
import { getModuleById, type ModuleId } from '@/lib/modules'
import { AuthCard } from '@/components/auth/AuthCard'
import { AppShell } from '@/components/layout/AppShell'
import { ModulePlaceholder } from '@/components/layout/ModulePlaceholder'
import { ApplicationsPage } from '@/components/applications/ApplicationsPage'
import { InboxPage } from '@/components/inbox/InboxPage'
import { JobDiscoveryPage } from '@/components/jobs/JobDiscoveryPage'
import { CandidateProfilePage } from '@/components/profile/CandidateProfilePage'
import { ResumeStudioPage } from '@/components/resume-studio/ResumeStudioPage'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

function JobWorkspace() {
  const { user, loading, configured, signOut } = useAuth()
  const [activeModule, setActiveModule] = useState<ModuleId>('profile')
  const [studioJobId, setStudioJobId] = useState<string | null>(null)
  const [applicationJobId, setApplicationJobId] = useState<string | null>(null)

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-muted-foreground">Loading session...</p>
      </main>
    )
  }

  if (!configured) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Job — AI Career Assistant</CardTitle>
              <Badge variant="secondary">Supabase Setup Needed</Badge>
            </div>
            <CardDescription>
              Local schema, RLS policies, private storage config, and auth client are ready.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Copy <code className="text-foreground">apps/job/.env.example</code> to{' '}
              <code className="text-foreground">apps/job/.env</code> and add your Supabase
              project URL and publishable key to enable sign-in and database access.
            </p>
          </CardContent>
        </Card>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <AuthCard />
      </main>
    )
  }

  return (
    <AppShell
      activeModule={activeModule}
      onSelectModule={setActiveModule}
      userEmail={user.email}
      onSignOut={() => void signOut()}
    >
      {activeModule === 'profile' ? (
        <CandidateProfilePage key={user.id} userId={user.id} userEmail={user.email ?? ''} />
      ) : activeModule === 'jobs' ? (
        <JobDiscoveryPage
          key={user.id}
          userId={user.id}
          userEmail={user.email ?? ''}
          onTailorJob={(job) => {
            setStudioJobId(job.id)
            setActiveModule('resume-studio')
          }}
        />
      ) : activeModule === 'resume-studio' ? (
        <ResumeStudioPage
          key={`${user.id}-${studioJobId ?? 'default'}`}
          userId={user.id}
          userEmail={user.email ?? ''}
          initialJobId={studioJobId}
          onGoToProfile={() => setActiveModule('profile')}
          onGoToJobs={() => setActiveModule('jobs')}
          onPrepareApplication={(jobId) => {
            setApplicationJobId(jobId)
            setActiveModule('applications')
          }}
        />
      ) : activeModule === 'applications' ? (
        <ApplicationsPage
          key={`${user.id}-${applicationJobId ?? 'default'}`}
          userId={user.id}
          userEmail={user.email ?? ''}
          initialJobId={applicationJobId}
          onGoToJobs={() => setActiveModule('jobs')}
          onGoToStudio={(jobId) => {
            setStudioJobId(jobId)
            setActiveModule('resume-studio')
          }}
        />
      ) : activeModule === 'inbox' ? (
        <InboxPage key={user.id} userId={user.id} />
      ) : (
        <ModulePlaceholder
          module={getModuleById(activeModule)}
          onGoToProfile={() => setActiveModule('profile')}
        />
      )}
    </AppShell>
  )
}

export function App() {
  return (
    <AuthProvider>
      <JobWorkspace />
    </AuthProvider>
  )
}

export default App
