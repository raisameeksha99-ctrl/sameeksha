import { AuthProvider } from '@/contexts/AuthContext'
import { useAuth } from '@/contexts/auth-context'
import { AuthCard } from '@/components/auth/AuthCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

function JobWorkspace() {
  const { user, loading, configured, signOut } = useAuth()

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
              <code className="text-foreground">apps/job/.env.local</code> and add your
              Supabase project URL and anon key to enable sign-in and database access.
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
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 p-6">
      <header className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Job — AI Career Assistant</h1>
          <p className="text-sm text-muted-foreground">Signed in as {user.email}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void signOut()}>
          Sign out
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Workspace Ready</CardTitle>
          <CardDescription>
            Authenticated session active with RLS-isolated tables and private resume storage.
          </CardDescription>
        </CardHeader>
      </Card>
    </main>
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
