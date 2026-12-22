import type { Database, Json } from '@/types/database.types'

export type WorkMode = 'remote' | 'hybrid' | 'onsite'

export interface ExperienceEntry {
  id: string
  company: string
  role: string
  location: string
  startDate: string
  endDate: string
  current: boolean
  highlights: string
}

export interface EducationEntry {
  id: string
  institution: string
  degree: string
  field: string
  startYear: string
  endYear: string
  grade: string
}

export interface ProjectEntry {
  id: string
  name: string
  role: string
  url: string
  summary: string
}

export interface CertificationEntry {
  id: string
  name: string
  issuer: string
  year: string
  url: string
}

export interface AchievementEntry {
  id: string
  title: string
  detail: string
  year: string
}

export interface EmploymentPreferences {
  targetRoles: string[]
  preferredLocations: string[]
  workModes: WorkMode[]
  employmentTypes: string[]
}

export interface CandidateProfileForm {
  fullName: string
  email: string
  phone: string
  location: string
  headline: string
  summary: string
  currentSalary: string
  expectedSalary: string
  salaryCurrency: string
  noticePeriodDays: string
  availableFrom: string
  workAuthorization: string
  skills: string[]
  preferences: EmploymentPreferences
  experience: ExperienceEntry[]
  education: EducationEntry[]
  projects: ProjectEntry[]
  certifications: CertificationEntry[]
  achievements: AchievementEntry[]
}

export type MasterResumeRow = Database['public']['Tables']['master_resumes']['Row']

export const DEFAULT_PREFERENCES: EmploymentPreferences = {
  targetRoles: [],
  preferredLocations: [],
  workModes: ['remote', 'hybrid'],
  employmentTypes: ['full-time'],
}

export function createEmptyProfile(email = '', fullName = ''): CandidateProfileForm {
  return {
    fullName,
    email,
    phone: '',
    location: '',
    headline: '',
    summary: '',
    currentSalary: '',
    expectedSalary: '',
    salaryCurrency: 'INR',
    noticePeriodDays: '',
    availableFrom: '',
    workAuthorization: '',
    skills: [],
    preferences: { ...DEFAULT_PREFERENCES },
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    achievements: [],
  }
}

export function isJsonObject(value: Json | null | undefined): value is Record<string, Json> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseJsonArray<T extends object>(
  value: Json | null | undefined,
  mapEntry: (raw: Record<string, Json>, index: number) => T
): T[] {
  if (!Array.isArray(value)) return []
  return value.filter(isJsonObject).map(mapEntry)
}

export function parseStringArray(value: Json | undefined): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
}

export function jsonString(raw: Record<string, Json>, key: string): string {
  const val = raw[key]
  return typeof val === 'string' ? val : ''
}

export function jsonBool(raw: Record<string, Json>, key: string): boolean {
  return raw[key] === true
}
