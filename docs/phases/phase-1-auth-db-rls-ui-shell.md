# Phase 1: Auth, Database, RLS, UI Shell

## Tasks
- [x] Scaffold Next.js App Router project with Tailwind.
- [x] Set up base UI primitives (Shadcn-style components, Radix packages, transitions).
- [x] Implement Supabase auth pages (`sign-in`, `sign-up`) with email/password + magic link.
- [x] Add protected dashboard layout and sign-out route.
- [x] Implement Prisma schema for org/membership/profile/business foundations.
- [x] Add Supabase RLS SQL policies and helper policy functions.
- [x] Build shell UX (sidebar, topbar, bento placeholders, focus mode page).

## Definition Of Done
- [x] `npm run lint` passes.
- [x] `npm run build` passes.
- [x] Schema contains tenant-scoped core entities.
- [x] RLS policy baseline exists in `supabase/rls.sql`.
