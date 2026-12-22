import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface TabOption<T extends string> {
  id: T
  label: string
  badge?: string | number
}

interface TabsBarProps<T extends string> {
  tabs: TabOption<T>[]
  activeTab: T
  onChange: (tab: T) => void
  className?: string
  rightSlot?: ReactNode
}

/** Accessible horizontal tab bar for switching module sub-views. */
export function TabsBar<T extends string>({
  tabs,
  activeTab,
  onChange,
  className,
  rightSlot,
}: TabsBarProps<T>) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3',
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5" role="tablist">
        {tabs.map((tab) => {
          const active = tab.id === activeTab
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px] leading-none font-mono',
                    active
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-secondary text-muted-foreground'
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>
      {rightSlot}
    </div>
  )
}
