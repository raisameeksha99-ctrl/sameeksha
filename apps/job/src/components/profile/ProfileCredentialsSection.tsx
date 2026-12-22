import type { ReactNode } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type {
  AchievementEntry,
  CandidateProfileForm,
  CertificationEntry,
  EducationEntry,
  ExperienceEntry,
  ProjectEntry,
} from '@/types/profile.types'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface ProfileCredentialsSectionProps {
  profile: CandidateProfileForm
  onChange: (updater: (prev: CandidateProfileForm) => CandidateProfileForm) => void
}

interface EditableCollectionProps<T extends { id: string }> {
  title: string
  description: string
  items: T[]
  emptyText: string
  onAdd: () => void
  onRemove: (id: string) => void
  renderItem: (item: T) => ReactNode
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

/** Shared card wrapper for repeatable experience, education, project, and cert lists. */
function EditableCollection<T extends { id: string }>({
  title,
  description,
  items,
  emptyText,
  onAdd,
  onRemove,
  renderItem,
}: EditableCollectionProps<T>) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="relative rounded-lg border border-border bg-background/60 p-4"
            >
              <button
                type="button"
                aria-label={`Remove ${title} item`}
                onClick={() => onRemove(item.id)}
                className="absolute right-3 top-3 rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-destructive cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              {renderItem(item)}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}

/** Experience, education, projects, certifications, and achievements editor. */
export function ProfileCredentialsSection({
  profile,
  onChange,
}: ProfileCredentialsSectionProps) {
  function updateCollectionItem<
    K extends 'experience' | 'education' | 'projects' | 'certifications' | 'achievements',
  >(key: K, id: string, patch: Partial<CandidateProfileForm[K][number]>) {
    onChange((prev) => ({
      ...prev,
      [key]: prev[key].map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)),
    }))
  }

  function removeCollectionItem<
    K extends 'experience' | 'education' | 'projects' | 'certifications' | 'achievements',
  >(key: K, id: string) {
    onChange((prev) => ({
      ...prev,
      [key]: prev[key].filter((entry) => entry.id !== id),
    }))
  }

  function addExperience() {
    const entry: ExperienceEntry = {
      id: makeId('exp'),
      company: '',
      role: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      highlights: '',
    }
    onChange((prev) => ({ ...prev, experience: [entry, ...prev.experience] }))
  }

  function addEducation() {
    const entry: EducationEntry = {
      id: makeId('edu'),
      institution: '',
      degree: '',
      field: '',
      startYear: '',
      endYear: '',
      grade: '',
    }
    onChange((prev) => ({ ...prev, education: [entry, ...prev.education] }))
  }

  function addProject() {
    const entry: ProjectEntry = {
      id: makeId('proj'),
      name: '',
      role: '',
      url: '',
      summary: '',
    }
    onChange((prev) => ({ ...prev, projects: [entry, ...prev.projects] }))
  }

  function addCertification() {
    const entry: CertificationEntry = {
      id: makeId('cert'),
      name: '',
      issuer: '',
      year: '',
      url: '',
    }
    onChange((prev) => ({
      ...prev,
      certifications: [entry, ...prev.certifications],
    }))
  }

  function addAchievement() {
    const entry: AchievementEntry = {
      id: makeId('ach'),
      title: '',
      detail: '',
      year: '',
    }
    onChange((prev) => ({ ...prev, achievements: [entry, ...prev.achievements] }))
  }

  return (
    <div className="space-y-6">
      <EditableCollection
        title="Employment History"
        description="Verified roles and measurable achievements used for tailored resumes."
        items={profile.experience}
        emptyText="No employment history added yet."
        onAdd={addExperience}
        onRemove={(id) => removeCollectionItem('experience', id)}
        renderItem={(item) => (
          <div className="grid gap-3 pr-8 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Role / Title</Label>
              <Input
                value={item.role}
                onChange={(e) =>
                  updateCollectionItem('experience', item.id, { role: e.target.value })
                }
                placeholder="Software Engineer"
              />
            </div>
            <div className="space-y-1">
              <Label>Company</Label>
              <Input
                value={item.company}
                onChange={(e) =>
                  updateCollectionItem('experience', item.id, { company: e.target.value })
                }
                placeholder="Acme Corp"
              />
            </div>
            <div className="space-y-1">
              <Label>Start date</Label>
              <Input
                value={item.startDate}
                onChange={(e) =>
                  updateCollectionItem('experience', item.id, { startDate: e.target.value })
                }
                placeholder="2023-06"
              />
            </div>
            <div className="space-y-1">
              <Label>End date</Label>
              <Input
                value={item.current ? 'Present' : item.endDate}
                disabled={item.current}
                onChange={(e) =>
                  updateCollectionItem('experience', item.id, { endDate: e.target.value })
                }
                placeholder="2025-11"
              />
              <label className="flex items-center gap-2 pt-1 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.current}
                  onChange={(e) =>
                    updateCollectionItem('experience', item.id, {
                      current: e.target.checked,
                      endDate: e.target.checked ? '' : item.endDate,
                    })
                  }
                />
                <span>Currently working here</span>
              </label>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>Key impact & responsibilities</Label>
              <Textarea
                value={item.highlights}
                onChange={(e) =>
                  updateCollectionItem('experience', item.id, {
                    highlights: e.target.value,
                  })
                }
                placeholder="Built and shipped..."
              />
            </div>
          </div>
        )}
      />

      <EditableCollection
        title="Education"
        description="Degrees, institutions, and graduation years."
        items={profile.education}
        emptyText="No education records added yet."
        onAdd={addEducation}
        onRemove={(id) => removeCollectionItem('education', id)}
        renderItem={(item) => (
          <div className="grid gap-3 pr-8 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Institution</Label>
              <Input
                value={item.institution}
                onChange={(e) =>
                  updateCollectionItem('education', item.id, {
                    institution: e.target.value,
                  })
                }
                placeholder="University / Institute"
              />
            </div>
            <div className="space-y-1">
              <Label>Degree</Label>
              <Input
                value={item.degree}
                onChange={(e) =>
                  updateCollectionItem('education', item.id, { degree: e.target.value })
                }
                placeholder="B.Tech"
              />
            </div>
            <div className="space-y-1">
              <Label>Field of study</Label>
              <Input
                value={item.field}
                onChange={(e) =>
                  updateCollectionItem('education', item.id, { field: e.target.value })
                }
                placeholder="Computer Science"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>Start year</Label>
                <Input
                  value={item.startYear}
                  onChange={(e) =>
                    updateCollectionItem('education', item.id, {
                      startYear: e.target.value,
                    })
                  }
                  placeholder="2019"
                />
              </div>
              <div className="space-y-1">
                <Label>End year</Label>
                <Input
                  value={item.endYear}
                  onChange={(e) =>
                    updateCollectionItem('education', item.id, { endYear: e.target.value })
                  }
                  placeholder="2023"
                />
              </div>
            </div>
          </div>
        )}
      />

      <EditableCollection
        title="Projects"
        description="Notable technical or product projects to highlight in tailored applications."
        items={profile.projects}
        emptyText="No projects added yet."
        onAdd={addProject}
        onRemove={(id) => removeCollectionItem('projects', id)}
        renderItem={(item) => (
          <div className="grid gap-3 pr-8 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Project name</Label>
              <Input
                value={item.name}
                onChange={(e) =>
                  updateCollectionItem('projects', item.id, { name: e.target.value })
                }
                placeholder="FinFlow"
              />
            </div>
            <div className="space-y-1">
              <Label>Link</Label>
              <Input
                value={item.url}
                onChange={(e) =>
                  updateCollectionItem('projects', item.id, { url: e.target.value })
                }
                placeholder="https://github.com/..."
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>Summary</Label>
              <Textarea
                value={item.summary}
                onChange={(e) =>
                  updateCollectionItem('projects', item.id, { summary: e.target.value })
                }
                placeholder="What you built, stack used, and measurable outcome..."
              />
            </div>
          </div>
        )}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <EditableCollection
          title="Certifications"
          description="Verified credentials and licenses."
          items={profile.certifications}
          emptyText="No certifications added yet."
          onAdd={addCertification}
          onRemove={(id) => removeCollectionItem('certifications', id)}
          renderItem={(item) => (
            <div className="space-y-2 pr-8">
              <Input
                value={item.name}
                onChange={(e) =>
                  updateCollectionItem('certifications', item.id, { name: e.target.value })
                }
                placeholder="Certification name"
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={item.issuer}
                  onChange={(e) =>
                    updateCollectionItem('certifications', item.id, {
                      issuer: e.target.value,
                    })
                  }
                  placeholder="Issuer"
                />
                <Input
                  value={item.year}
                  onChange={(e) =>
                    updateCollectionItem('certifications', item.id, { year: e.target.value })
                  }
                  placeholder="Year"
                />
              </div>
            </div>
          )}
        />

        <EditableCollection
          title="Achievements"
          description="Awards, publications, or measurable milestones."
          items={profile.achievements}
          emptyText="No achievements added yet."
          onAdd={addAchievement}
          onRemove={(id) => removeCollectionItem('achievements', id)}
          renderItem={(item) => (
            <div className="space-y-2 pr-8">
              <div className="grid grid-cols-3 gap-2">
                <Input
                  className="col-span-2"
                  value={item.title}
                  onChange={(e) =>
                    updateCollectionItem('achievements', item.id, { title: e.target.value })
                  }
                  placeholder="Achievement title"
                />
                <Input
                  value={item.year}
                  onChange={(e) =>
                    updateCollectionItem('achievements', item.id, { year: e.target.value })
                  }
                  placeholder="Year"
                />
              </div>
              <Input
                value={item.detail}
                onChange={(e) =>
                  updateCollectionItem('achievements', item.id, { detail: e.target.value })
                }
                placeholder="Context or impact"
              />
            </div>
          )}
        />
      </div>
    </div>
  )
}
