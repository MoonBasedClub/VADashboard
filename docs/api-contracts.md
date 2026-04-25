# API Contracts

All non-webhook endpoints require an authenticated Supabase session and resolve `organizationId` server-side.

## Auth
- `POST /api/auth/sign-out`
  - Action: revoke session and redirect to `/sign-in`.
- `GET /api/auth/session`
  - Response: `{ userId, organizationId, role }`.

## Onboarding
- `POST /api/onboarding/start`
  - Response: current in-progress session (or newly created).
- `POST /api/onboarding/step`
  - Body: `{ step: number (1..5), payload: object }`
  - Response: updated session.
- `POST /api/onboarding/complete`
  - Response: completed session.

## Retell
- `POST /api/retell/provision-agent`
  - Body: `{ templateVersion: string, dynamicVariables: object }`
  - Response: created `voiceAgent` row.
- `POST /api/retell/provision-number`
  - Body: `{ retellAgentId: string, areaCode?: string }`
  - Response: created `phoneNumber` row.
- `POST /api/retell/webhook`
  - Header: `x-retell-signature`
  - Body: raw Retell webhook payload
  - Response: processing status.

## Calls
- `GET /api/calls`
- `GET /api/calls/:id`
- `GET /api/calls/:id/transcript`
- `GET /api/calls/:id/recording`

## Leads
- `GET /api/leads`
- `GET /api/leads/:id`
- `PATCH /api/leads/:id/status`
  - Body: `{ status: "new"|"qualified"|"contacted"|"won"|"lost", note?: string }`

## Analytics
- `GET /api/analytics/overview`
- `GET /api/analytics/funnel`
- `GET /api/analytics/revenue`

## Billing
- `POST /api/billing/checkout`
  - Body: `{ planCode: "base"|"pro" }`
- `POST /api/billing/portal`
- `POST /api/billing/webhook`
- `GET /api/billing/usage`

## Admin (internal)
- `GET /api/admin/organizations`
- `GET /api/admin/organizations/:id`
- `PATCH /api/admin/organizations/:id`
  - Body: `{ name?: string }`
- `GET /api/admin/webhooks`
  - Query: `provider?`, `status?`, `from?`, `to?`, `page?`, `pageSize?`
- `GET /api/admin/webhooks/:id`
- `POST /api/admin/webhooks/:id/replay`

## Error Shape
- Standardized JSON error response:
```json
{
  "error": {
    "code": "SOME_ERROR_CODE",
    "message": "Human-readable message",
    "details": {}
  }
}
```
