import { CheckCircle2 } from 'lucide-react'
import type { AppModule } from '@/lib/modules'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface ModulePlaceholderProps {
  module: AppModule
  onGoToProfile: () => void
}

/** Shared placeholder view for upcoming PRD modules before implementation. */
export function ModulePlaceholder({
  module,
  onGoToProfile,
}: ModulePlaceholderProps) {
  const Icon = module.icon

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>{module.label}</CardTitle>
              <CardDescription>{module.code} — Planned from PRD</CardDescription>
            </div>
          </div>
          <Badge variant="secondary">Next Phase</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          {module.description}
        </p>

        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Planned Capabilities
          </p>
          <ul className="space-y-2">
            {module.capabilities.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-secondary-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-1">
          <Button variant="outline" size="sm" onClick={onGoToProfile}>
            Complete Candidate Profile first
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
