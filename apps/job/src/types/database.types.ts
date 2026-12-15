export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      candidate_profiles: {
        Row: {
          id: string
          full_name: string
          email: string
          phone: string | null
          location: string | null
          headline: string | null
          summary: string | null
          current_salary: number | null
          expected_salary: number | null
          salary_currency: string
          notice_period_days: number | null
          available_from: string | null
          work_authorization: string | null
          employment_preferences: Json
          education: Json
          experience: Json
          skills: string[]
          certifications: Json
          achievements: Json
          projects: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string
          email?: string
          phone?: string | null
          location?: string | null
          headline?: string | null
          summary?: string | null
          current_salary?: number | null
          expected_salary?: number | null
          salary_currency?: string
          notice_period_days?: number | null
          available_from?: string | null
          work_authorization?: string | null
          employment_preferences?: Json
          education?: Json
          experience?: Json
          skills?: string[]
          certifications?: Json
          achievements?: Json
          projects?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          full_name?: string
          email?: string
          phone?: string | null
          location?: string | null
          headline?: string | null
          summary?: string | null
          current_salary?: number | null
          expected_salary?: number | null
          salary_currency?: string
          notice_period_days?: number | null
          available_from?: string | null
          work_authorization?: string | null
          employment_preferences?: Json
          education?: Json
          experience?: Json
          skills?: string[]
          certifications?: Json
          achievements?: Json
          projects?: Json
          updated_at?: string
        }
        Relationships: []
      }
      master_resumes: {
        Row: {
          id: string
          user_id: string
          title: string
          version: number
          is_default: boolean
          storage_path: string
          file_name: string
          mime_type: string
          file_size_bytes: number | null
          parsed_content: Json
          verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          version?: number
          is_default?: boolean
          storage_path: string
          file_name: string
          mime_type: string
          file_size_bytes?: number | null
          parsed_content?: Json
          verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          version?: number
          is_default?: boolean
          storage_path?: string
          file_name?: string
          mime_type?: string
          file_size_bytes?: number | null
          parsed_content?: Json
          verified?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      jobs: {
        Row: {
          id: string
          user_id: string
          source_portal: string
          external_id: string | null
          source_url: string
          title: string
          company: string
          location: string | null
          work_mode: 'remote' | 'hybrid' | 'onsite' | null
          experience_range: string | null
          salary_range: string | null
          skills: string[]
          description: string
          posted_at: string | null
          is_saved: boolean
          is_expired: boolean
          duplicate_of: string | null
          relevance_score: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          source_portal: string
          external_id?: string | null
          source_url: string
          title: string
          company: string
          location?: string | null
          work_mode?: 'remote' | 'hybrid' | 'onsite' | null
          experience_range?: string | null
          salary_range?: string | null
          skills?: string[]
          description?: string
          posted_at?: string | null
          is_saved?: boolean
          is_expired?: boolean
          duplicate_of?: string | null
          relevance_score?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          source_portal?: string
          external_id?: string | null
          source_url?: string
          title?: string
          company?: string
          location?: string | null
          work_mode?: 'remote' | 'hybrid' | 'onsite' | null
          experience_range?: string | null
          salary_range?: string | null
          skills?: string[]
          description?: string
          posted_at?: string | null
          is_saved?: boolean
          is_expired?: boolean
          duplicate_of?: string | null
          relevance_score?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      tailored_resumes: {
        Row: {
          id: string
          user_id: string
          master_resume_id: string
          job_id: string
          version: number
          tailored_summary: string | null
          tailored_content: Json
          cover_letter: string | null
          keyword_matches: string[]
          is_approved: boolean
          approved_at: string | null
          pdf_storage_path: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          master_resume_id: string
          job_id: string
          version?: number
          tailored_summary?: string | null
          tailored_content?: Json
          cover_letter?: string | null
          keyword_matches?: string[]
          is_approved?: boolean
          approved_at?: string | null
          pdf_storage_path?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          version?: number
          tailored_summary?: string | null
          tailored_content?: Json
          cover_letter?: string | null
          keyword_matches?: string[]
          is_approved?: boolean
          approved_at?: string | null
          pdf_storage_path?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      applications: {
        Row: {
          id: string
          user_id: string
          job_id: string
          tailored_resume_id: string | null
          status:
            | 'draft'
            | 'ready_for_review'
            | 'submitted'
            | 'assessment'
            | 'interviewing'
            | 'offer'
            | 'rejected'
            | 'withdrawn'
          portal_url: string | null
          screening_answers: Json
          autofill_metadata: Json
          user_confirmed_at: string | null
          submitted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          job_id: string
          tailored_resume_id?: string | null
          status?:
            | 'draft'
            | 'ready_for_review'
            | 'submitted'
            | 'assessment'
            | 'interviewing'
            | 'offer'
            | 'rejected'
            | 'withdrawn'
          portal_url?: string | null
          screening_answers?: Json
          autofill_metadata?: Json
          user_confirmed_at?: string | null
          submitted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          tailored_resume_id?: string | null
          status?:
            | 'draft'
            | 'ready_for_review'
            | 'submitted'
            | 'assessment'
            | 'interviewing'
            | 'offer'
            | 'rejected'
            | 'withdrawn'
          portal_url?: string | null
          screening_answers?: Json
          autofill_metadata?: Json
          user_confirmed_at?: string | null
          submitted_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      application_events: {
        Row: {
          id: string
          user_id: string
          application_id: string
          event_type: string
          source: string
          summary: string
          metadata: Json
          occurred_at: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          application_id: string
          event_type: string
          source?: string
          summary: string
          metadata?: Json
          occurred_at?: string
          created_at?: string
        }
        Update: {
          event_type?: string
          source?: string
          summary?: string
          metadata?: Json
          occurred_at?: string
        }
        Relationships: []
      }
      oauth_connections: {
        Row: {
          id: string
          user_id: string
          provider: 'gmail' | 'linkedin'
          account_email: string | null
          scopes: string[]
          status: 'connected' | 'expired' | 'revoked'
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          provider: 'gmail' | 'linkedin'
          account_email?: string | null
          scopes?: string[]
          status?: 'connected' | 'expired' | 'revoked'
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          account_email?: string | null
          scopes?: string[]
          status?: 'connected' | 'expired' | 'revoked'
          expires_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      email_messages: {
        Row: {
          id: string
          user_id: string
          application_id: string | null
          provider_message_id: string
          sender: string
          subject: string
          snippet: string | null
          classification:
            | 'confirmation'
            | 'interview'
            | 'assessment'
            | 'rejection'
            | 'recruiter_reply'
            | 'other'
            | null
          received_at: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          application_id?: string | null
          provider_message_id: string
          sender: string
          subject: string
          snippet?: string | null
          classification?:
            | 'confirmation'
            | 'interview'
            | 'assessment'
            | 'rejection'
            | 'recruiter_reply'
            | 'other'
            | null
          received_at: string
          created_at?: string
        }
        Update: {
          application_id?: string | null
          classification?:
            | 'confirmation'
            | 'interview'
            | 'assessment'
            | 'rejection'
            | 'recruiter_reply'
            | 'other'
            | null
        }
        Relationships: []
      }
      networking_contacts: {
        Row: {
          id: string
          user_id: string
          full_name: string
          role_title: string | null
          company: string | null
          email: string | null
          profile_url: string | null
          relationship_stage: string
          notes: string | null
          last_contacted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          full_name: string
          role_title?: string | null
          company?: string | null
          email?: string | null
          profile_url?: string | null
          relationship_stage?: string
          notes?: string | null
          last_contacted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          full_name?: string
          role_title?: string | null
          company?: string | null
          email?: string | null
          profile_url?: string | null
          relationship_stage?: string
          notes?: string | null
          last_contacted_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      networking_posts: {
        Row: {
          id: string
          user_id: string
          platform: string
          title: string | null
          content: string
          status: 'draft' | 'scheduled' | 'published'
          scheduled_for: string | null
          published_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          platform?: string
          title?: string | null
          content: string
          status?: 'draft' | 'scheduled' | 'published'
          scheduled_for?: string | null
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          platform?: string
          title?: string | null
          content?: string
          status?: 'draft' | 'scheduled' | 'published'
          scheduled_for?: string | null
          published_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
