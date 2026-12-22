import { useState, type KeyboardEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface TagInputProps {
  id: string
  label: string
  placeholder: string
  values: string[]
  onChange: (next: string[]) => void
}

/** Reusable tag input for skills, target roles, and preferred locations. */
export function TagInput({
  id,
  label,
  placeholder,
  values,
  onChange,
}: TagInputProps) {
  const [draft, setDraft] = useState('')

  function commitDraft() {
    const parts = draft
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
    if (parts.length === 0) return

    const next = [...values]
    for (const part of parts) {
      if (!next.some((existing) => existing.toLowerCase() === part.toLowerCase())) {
        next.push(part)
      }
    }
    onChange(next)
    setDraft('')
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      commitDraft()
    }
  }

  function removeTag(target: string) {
    onChange(values.filter((item) => item !== target))
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
        />
        <Button type="button" variant="secondary" size="sm" onClick={commitDraft}>
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {values.map((item) => (
            <Badge key={item} variant="secondary" className="gap-1.5 pr-1.5">
              <span>{item}</span>
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => removeTag(item)}
                className="rounded-sm p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
