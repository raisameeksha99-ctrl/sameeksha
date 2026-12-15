# Job — AI Career Assistant

Web application workspace for the **AI Career Assistant** SaaS platform inside `sameeksha-monorepo`.

## Documentation

- [Product Requirements Document (PRD)](./docs/PRD.md)

## Setup (Supabase & Vercel)

1. **Environment variables**  
   Copy `.env.example` to `.env` (or `.env.local`) inside `apps/job/` and fill in your Supabase project credentials:
   ```bash
   cp apps/job/.env.example apps/job/.env
   ```
   Configure separate Supabase projects (Development & Production) and map their `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` values in Vercel's Preview and Production environments.

2. **Database migrations, RLS & private Storage**  
   Link your Supabase project and push the migrations in `apps/job/supabase/migrations/`:
   - `0001_initial_schema.sql`: Tables for Modules A–G (`candidate_profiles`, `master_resumes`, `jobs`, `tailored_resumes`, `applications`, `application_events`, `oauth_connections`, `email_messages`, `networking_contacts`, `networking_posts`) plus `private.oauth_tokens`.
   - `0002_rls_and_storage.sql`: Row-Level Security policies (`auth.uid() = user_id`) and the private `resumes` Storage bucket.

3. **Verify user data isolation**  
   With a connected dev/local Supabase project, run:
   ```bash
   node --env-file=apps/job/.env apps/job/tests/rls-isolation.test.ts
   ```

4. **Vercel deployment**  
   Set the Vercel Project Root Directory to `apps/job` (or use `--workspace=job` build command `npm run build:job` and output `apps/job/dist`). `vercel.json` is configured for SPA routing.

## Development

Run commands from the monorepo root:

```bash
npm run dev:job
npm run build:job
npm run lint --workspace=job
```
