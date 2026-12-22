import type { ReactNode } from 'react'
import { LogOut, ShieldCheck } from 'lucide-react'
import { APP_MODULES, getModuleById, type ModuleId } from '@/lib/modules'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface AppShellProps {
  activeModule: ModuleId
  onSelectModule: (id: ModuleId) => void
  userEmail: string | undefined
  onSignOut: () => void
  children: ReactNode
}

/** Main SaaS workspace shell with module sidebar, mobile nav, and session header. */
export function AppShell({
  activeModule,
  onSelectModule,
  userEmail,
  onSignOut,
  children,
}: AppShellProps) {
  const current = getModuleById(activeModule)

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            J
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight">Job Copilot</p>
            <p className="truncate text-[11px] text-muted-foreground">AI Career Assistant</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Primary modules">
          {APP_MODULES.map((mod) => {
            const Icon = mod.icon
            const active = mod.id === activeModule
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod.id)}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer',
                  active
                    ? 'bg-primary/15 text-foreground font-medium border border-primary/30'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground border border-transparent'
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      active ? 'text-primary' : 'text-muted-foreground'
                    )}
                  />
                  <span className="truncate">{mod.label}</span>
                </span>
                {mod.status === 'planned' && (
                  <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                    Soon
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-border p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 shrink-0 text-success" />
            <span className="truncate">Human-in-the-loop & RLS active</span>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Badge variant="outline" className="hidden font-mono sm:inline-flex">
              {current.code}
            </Badge>
            <h1 className="truncate text-lg font-semibold tracking-tight sm:text-xl">
              {current.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {userEmail && (
              <span className="hidden max-w-52 truncate text-xs text-muted-foreground md:inline">
                {userEmail}
              </span>
            )}
            <Button variant="outline" size="sm" onClick={onSignOut}>
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </Button>
          </div>
        </header>

        {/* Mobile Module Switcher */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-border bg-card px-4 py-2 lg:hidden">
          {APP_MODULES.map((mod) => {
            const active = mod.id === activeModule
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod.id)}
                className={cn(
                  'shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                )}
              >
                {mod.label}
              </button>
            )
          })}
        </div>

        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
