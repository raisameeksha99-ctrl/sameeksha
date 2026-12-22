import type { CandidateProfileForm, WorkMode } from '@/types/profile.types'
import { cn } from '@/lib/utils'
import { TagInput } from '@/components/profile/TagInput'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

interface ProfileOverviewSectionProps {
  profile: CandidateProfileForm
  onChange: (updater: (prev: CandidateProfileForm) => CandidateProfileForm) => void
}

const WORK_MODES: { id: WorkMode; label: string }[] = [
  { id: 'remote', label: 'Remote' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'onsite', label: 'Onsite' },
]

const EMPLOYMENT_TYPES = ['full-time', 'contract', 'part-time', 'internship']

/** Personal details, compensation, notice period, skills, and job preferences. */
export function ProfileOverviewSection({
  profile,
  onChange,
}: ProfileOverviewSectionProps) {
  function setField<K extends keyof CandidateProfileForm>(
    key: K,
    value: CandidateProfileForm[K]
  ) {
    onChange((prev) => ({ ...prev, [key]: value }))
  }

  function toggleArrayOption<T extends string>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>
            Verified candidate identity reused across portals and tailored resumes.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="full-name">Full name</Label>
            <Input
              id="full-name"
              value={profile.fullName}
              onChange={(e) => setField('fullName', e.target.value)}
              placeholder="Sameeksha Rai"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={profile.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={profile.phone}
              onChange={(e) => setField('phone', e.target.value)}
              placeholder="+91 98765 43210"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location">Current location</Label>
            <Input
              id="location"
              value={profile.location}
              onChange={(e) => setField('location', e.target.value)}
              placeholder="Bengaluru, India"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="headline">Professional headline</Label>
            <Input
              id="headline"
              value={profile.headline}
              onChange={(e) => setField('headline', e.target.value)}
              placeholder="Senior Frontend Engineer — React, TypeScript & Design Systems"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="summary">Professional summary</Label>
            <Textarea
              id="summary"
              value={profile.summary}
              onChange={(e) => setField('summary', e.target.value)}
              placeholder="Concise summary of your core expertise, impact, and target roles..."
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Compensation, Notice Period & Authorization</CardTitle>
          <CardDescription>
            Used for eligibility checks and standard application form autofill.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="currency">Currency</Label>
            <Select
              id="currency"
              value={profile.salaryCurrency}
              onChange={(e) => setField('salaryCurrency', e.target.value)}
            >
              <option value="INR">INR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="current-salary">Current compensation (annual)</Label>
            <Input
              id="current-salary"
              type="number"
              min={0}
              value={profile.currentSalary}
              onChange={(e) => setField('currentSalary', e.target.value)}
              placeholder="1800000"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expected-salary">Expected compensation (annual)</Label>
            <Input
              id="expected-salary"
              type="number"
              min={0}
              value={profile.expectedSalary}
              onChange={(e) => setField('expectedSalary', e.target.value)}
              placeholder="2400000"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notice-period">Notice period (days)</Label>
            <Input
              id="notice-period"
              type="number"
              min={0}
              value={profile.noticePeriodDays}
              onChange={(e) => setField('noticePeriodDays', e.target.value)}
              placeholder="30"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="available-from">Available from</Label>
            <Input
              id="available-from"
              type="date"
              value={profile.availableFrom}
              onChange={(e) => setField('availableFrom', e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="work-auth">Work authorization</Label>
            <Input
              id="work-auth"
              value={profile.workAuthorization}
              onChange={(e) => setField('workAuthorization', e.target.value)}
              placeholder="Authorized to work in India"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills & Role Preferences</CardTitle>
          <CardDescription>
            Drives job discovery filtering and candidate-to-JD relevance matching.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <TagInput
            id="skills"
            label="Core skills"
            placeholder="TypeScript, React, Tailwind CSS (press Enter)"
            values={profile.skills}
            onChange={(skills) => setField('skills', skills)}
          />

          <TagInput
            id="target-roles"
            label="Target job titles"
            placeholder="Frontend Engineer, Full Stack Developer"
            values={profile.preferences.targetRoles}
            onChange={(targetRoles) =>
              onChange((prev) => ({
                ...prev,
                preferences: { ...prev.preferences, targetRoles },
              }))
            }
          />

          <TagInput
            id="preferred-locations"
            label="Preferred locations"
            placeholder="Bengaluru, Remote, London"
            values={profile.preferences.preferredLocations}
            onChange={(preferredLocations) =>
              onChange((prev) => ({
                ...prev,
                preferences: { ...prev.preferences, preferredLocations },
              }))
            }
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Preferred work modes</Label>
              <div className="flex flex-wrap gap-2">
                {WORK_MODES.map((mode) => {
                  const selected = profile.preferences.workModes.includes(mode.id)
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          preferences: {
                            ...prev.preferences,
                            workModes: toggleArrayOption(prev.preferences.workModes, mode.id),
                          },
                        }))
                      }
                      className={cn(
                        'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                        selected
                          ? 'border-primary bg-primary/15 text-foreground'
                          : 'border-border text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {mode.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Employment types</Label>
              <div className="flex flex-wrap gap-2">
                {EMPLOYMENT_TYPES.map((type) => {
                  const selected = profile.preferences.employmentTypes.includes(type)
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          preferences: {
                            ...prev.preferences,
                            employmentTypes: toggleArrayOption(
                              prev.preferences.employmentTypes,
                              type
                            ),
                          },
                        }))
                      }
                      className={cn(
                        'rounded-md border px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer',
                        selected
                          ? 'border-primary bg-primary/15 text-foreground'
                          : 'border-border text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {type}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
