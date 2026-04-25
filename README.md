# VA Dashboard

Production-oriented multi-tenant Voice Agent SaaS scaffold for service businesses.

## Tech
- Next.js App Router
- Supabase Auth + Postgres
- Prisma ORM
- Retell API
- Stripe subscriptions

## Quick Start
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env file and fill credentials:
   ```bash
   cp .env.example .env
   ```
3. Generate Prisma client:
   ```bash
   npx prisma generate
   ```
4. Run app:
   ```bash
   npm run dev
   ```

## Quality Gates
- Lint: `npm run lint`
- Build: `npm run build`

## Key Docs
- Architecture: `docs/architecture.md`
- API contracts: `docs/api-contracts.md`
- Phase runbooks: `docs/phases/*.md`
