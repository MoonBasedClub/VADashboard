# Incident Response Drill Runbook

## Goal
Practice detection, triage, mitigation, and recovery for webhook-processing incidents with clear ownership and timing targets.

## Scenario
Simulated production incident: Retell webhook processing starts failing and queue backlog grows.

## Drill Roles
- Incident Commander (IC)
- Ops Lead (runtime + deploy)
- API Lead (application diagnosis/fix)
- Communications Lead (status updates)
- Observer/Scribe (timeline + metrics)

## Preconditions
- Internal admin access enabled (`INTERNAL_ADMIN_EMAILS`).
- At least one environment with realistic webhook traffic (staging preferred, production drill optional).
- Alerting provider configured (Slack recommended).
- Access to app logs and database read access.

## Variables
```bash
export APP_BASE_URL='https://staging.example.com'
export ADMIN_COOKIE='sb-access-token=...; sb-refresh-token=...'
export RETELL_WEBHOOK_SECRET='...'
export DRILL_INCIDENT_ID="webhook-drill-$(date +%Y%m%d-%H%M%S)"
```

## Drill Checklist
- [ ] Roles assigned and acknowledged.
- [ ] Start timestamp captured.
- [ ] Comms channel opened (Slack/incident channel).
- [ ] Runbook link posted in channel.
- [ ] Success criteria confirmed.

## Drill Procedure

### 1) Trigger a controlled failure signal
Use a bad signature to force explicit webhook auth failure (safe, no tenant writes expected):
```bash
curl -i -X POST "$APP_BASE_URL/api/retell/webhook" \
  -H 'content-type: application/json' \
  -H 'x-retell-signature: invalid-signature' \
  --data '{"event":"call_ended","data":{"call_id":"drill-signature-failure"}}'
```

Expected: `401` with error code `INVALID_WEBHOOK_SIGNATURE`.

### 2) Confirm alerting and detectability
- Verify alert appears in Slack alert channel (or configured provider).
- Verify `x-request-id` is present in API response/logs.
- Capture first-seen timestamp.

### 3) Validate admin visibility
List failed/dead-letter deliveries:
```bash
curl -s "$APP_BASE_URL/api/admin/webhooks?provider=retell&status=failed&page=1&pageSize=20" \
  -H "cookie: $ADMIN_COOKIE"
```

If no failures appear (signature failed before persistence), run a second controlled test with valid signature and unresolved org to exercise failure persistence:
```bash
export SAFE_BODY='{"event":"call_ended","data":{"call_id":"drill-org-miss-001","agent_id":"nonexistent-agent"}}'
export SAFE_SIG="$(printf '%s%s' "$SAFE_BODY" "$RETELL_WEBHOOK_SECRET" | base64)"

curl -i -X POST "$APP_BASE_URL/api/retell/webhook" \
  -H 'content-type: application/json' \
  -H "x-retell-signature: $SAFE_SIG" \
  --data "$SAFE_BODY"
```

Expected: `404` (`ORG_NOT_FOUND`) and a failed webhook delivery row for admin replay workflow.

### 4) Triage and classify
- Confirm blast radius (single org vs multi-org).
- Confirm current failure mode (`INVALID_WEBHOOK_SIGNATURE`, `ORG_NOT_FOUND`, or external dependency failure).
- Assign mitigation owner and ETA in incident channel.

### 5) Mitigate and recover
- Apply mitigation (config fix, deploy rollback, dependency failover, or replay-ready patch).
- For persisted failed webhook deliveries, perform replay from admin API/UI:
```bash
# Example using known delivery id
curl -i -X POST "$APP_BASE_URL/api/admin/webhooks/<DELIVERY_ID>/replay" \
  -H "cookie: $ADMIN_COOKIE"
```

Expected: replay returns success response and delivery transitions to `processed`.

### 6) Verify recovery
```bash
curl -s "$APP_BASE_URL/api/admin/webhooks?provider=retell&status=failed&page=1&pageSize=20" \
  -H "cookie: $ADMIN_COOKIE"
```

Expected: failed count trending to zero for drill-triggered events.

### 7) Close drill
- Post final timeline summary.
- Document root cause class, mitigation, and follow-up tasks.
- Create action items with owners/dates.

## Success Criteria
- Detection time (trigger -> alert acknowledged): `<= 5 minutes`.
- Triage time (acknowledged -> failure mode identified): `<= 10 minutes`.
- Mitigation time (identified -> recovery action applied): `<= 20 minutes`.
- Replay validation confirms failed drill deliveries can be processed after mitigation.
- Incident timeline captured with request IDs and owner handoffs.

## Failure Diagnostics
- If alert does not fire:
  - Check `ALERTING_PROVIDER` and destination webhook/token config.
  - Verify app log contains webhook failure event.
- If admin API is inaccessible:
  - Verify requester is included in `INTERNAL_ADMIN_EMAILS`.
  - Confirm auth cookie/session is valid and not expired.
- If replay fails repeatedly:
  - Fetch delivery details to inspect `lastError` and `attemptCount`.
  - Confirm provider-specific prerequisites (agent/org linkage) before replaying again.

## Evidence To Capture
- Trigger command output (status, body, request-id).
- Alert screenshot/message permalink.
- Admin webhook list before/after mitigation.
- Replay command output and final status.
- Retro notes with concrete follow-up tasks.
