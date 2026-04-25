# VA Dashboard Architecture

## Stack
- Next.js App Router for UI + API entrypoints.
- Supabase Auth for session management.
- Prisma ORM on Postgres (Supabase) for core data.
- Retell direct API integration for agent/number/call lifecycle.
- Stripe subscriptions (2 plans: `base`, `pro`).

## Multi-Tenancy Model
- Single organization per owner in v1; teammate-ready schema.
- Every tenant model includes `organizationId`.
- API requests resolve `SessionContext` (`userId`, `organizationId`, `role`) through `requireSessionContext`.
- RLS policy baseline is defined in `supabase/rls.sql`.

## Backend Shape
- Route handlers only parse/validate inputs and call services.
- Business logic lives in service modules:
  - `services/org`
  - `services/onboarding`
  - `services/retell`
  - `services/calls`
  - `services/leads`
  - `services/analytics`
  - `services/billing`
  - `services/admin`
- Shared infra:
  - `lib/auth` for Supabase clients/session guards
  - `lib/http` for API responses/errors/retries
  - `lib/db` Prisma singleton
  - `lib/observability` structured logs

## Data Flow
1. User signs up/in via Supabase auth.
2. Dashboard/API access resolves tenant context.
3. Onboarding writes step payloads into `OnboardingSession`.
4. Provisioning calls Retell:
   - agent created -> persisted in `VoiceAgent`
   - number created -> persisted in `PhoneNumber`
5. Retell webhooks are validated + deduped via `WebhookDelivery`.
6. Calls/transcripts/recordings normalized into `Call`, `CallTranscript`, `CallRecording`.
7. Leads extracted Retell-first with fallback parser into `Lead` + `LeadEvent`.
8. Analytics and billing usage read from tenant-scoped aggregates/tables.

## Reliability Guardrails
- Retry wrapper for transient external failures (`withRetry`).
- Webhook dedupe through compound unique key `(provider,eventId)`.
- Structured error responses (`AppError`) with centralized fallback handling.
- Service boundaries to keep routing layer deterministic and testable.
- Webhook delivery state machine tracks `received/processed/failed/dead_letter`, stores payloads for replay, and supports admin replay operations.
- Alerting abstraction supports Slack failure notifications for webhook errors.
- API middleware enforces security headers, request id propagation, and route-class rate limiting.
- Operational reliability drills are documented in:
  - `docs/runbooks/backup-restore-drill.md`
  - `docs/runbooks/incident-response-drill.md`
  - `docs/runbooks/live-integration-smoke-tests.md`

## Deployment
- Deploy on Vercel.
- Configure env vars for Supabase, Prisma DB URL, Retell, and Stripe.
- Apply Prisma migrations, then apply `supabase/rls.sql`.
