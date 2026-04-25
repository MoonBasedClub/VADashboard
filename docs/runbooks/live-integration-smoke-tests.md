# Live Integration Smoke Tests

## Goal
Run a low-risk post-deploy smoke test in staging or production for the Supabase session path plus Stripe/Retell webhook integration paths.

## Safety Model
- No hardcoded secrets.
- No Retell agent or number provisioning.
- No Stripe customer/subscription writes from smoke payloads.
- Retell probe uses malformed JSON to validate signature/parsing path without creating call records.

## Script
- Entry point: `scripts/smoke-live.mjs`
- NPM command: `npm run smoke:live`

## Preflight Checks
- [ ] `SMOKE_BASE_URL` points to target environment (staging or production).
- [ ] Environment is deployed and reachable over HTTPS.
- [ ] Optional: `SMOKE_SESSION_COOKIE` available if you want authenticated Supabase session validation.
- [ ] Optional: `RETELL_WEBHOOK_SECRET` available if you want signed Retell validation + signature guard probe.

## Environment Variables
```bash
export SMOKE_BASE_URL='https://staging.example.com'

# Optional (stronger Supabase check)
export SMOKE_SESSION_COOKIE='sb-access-token=...; sb-refresh-token=...'

# Optional (stronger Retell check)
export RETELL_WEBHOOK_SECRET='...'

# Optional timeout override (milliseconds)
export SMOKE_TIMEOUT_MS=15000
```

## Commands

### Staging
```bash
SMOKE_BASE_URL='https://staging.example.com' \
npm run smoke:live
```

### Production
```bash
SMOKE_BASE_URL='https://app.example.com' \
npm run smoke:live
```

### Authenticated + signed run (recommended)
```bash
SMOKE_BASE_URL='https://staging.example.com' \
SMOKE_SESSION_COOKIE='sb-access-token=...; sb-refresh-token=...' \
RETELL_WEBHOOK_SECRET='...' \
npm run smoke:live
```

## What The Script Validates
1. Supabase session path (`GET /api/auth/session`)
   - Expects `401` + `UNAUTHORIZED` when no session cookie is supplied.
   - Expects `200` + `organizationId` when `SMOKE_SESSION_COOKIE` is supplied.
2. Stripe webhook path (`POST /api/billing/webhook`)
   - Sends safe synthetic `checkout.session.completed` payload with empty `organizationId` metadata.
   - Expects `202` + `{ data: { received: true } }`.
3. Retell webhook path (`POST /api/retell/webhook`)
   - Sends malformed JSON payload.
   - If `RETELL_WEBHOOK_SECRET` is provided, includes computed valid signature for malformed payload.
   - Expects `400` + `INVALID_WEBHOOK_PAYLOAD`.
4. Retell signature guard (only when `RETELL_WEBHOOK_SECRET` is present)
   - Sends intentionally invalid signature.
   - Expects `401` + `INVALID_WEBHOOK_SIGNATURE`.

## Failure Diagnostics
The script prints for each step:
- HTTP method/path
- status code
- elapsed time
- `x-request-id`
- rate-limit headers
- security header presence
- structured error code/message when available

Use `x-request-id` to correlate with server logs for root cause analysis.

## Success Criteria
- Script exits with code `0`.
- All step assertions pass.
- Every checked endpoint returns `x-request-id`.
- Expected status/error contracts match API behavior.

## Operational Notes
- Run after each staging deploy and before/after production rollout.
- If a smoke check fails in production, pause further rollout and begin incident triage using `docs/runbooks/incident-response-drill.md`.
