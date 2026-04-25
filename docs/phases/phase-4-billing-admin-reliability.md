# Phase 4: Billing, Admin Panel, Reliability

## Tasks
- [x] Implement Stripe checkout + billing portal service and routes.
- [x] Add usage tracking read model (`usageCounters`) and usage endpoint.
- [x] Implement internal admin APIs for organization oversight.
- [x] Add centralized structured error handling and logging.
- [x] Add generic retry utility and apply to Retell provisioning.
- [x] Build internal admin UI pages.
- [x] Add webhook replay UI/tooling workflow.
- [x] Implement alerting integration (e.g., Slack/PagerDuty) for failed webhooks.
- [x] Add rate limiting and hardened security middleware.
- [x] Add production backup/restore drill runbook with commands + success criteria.
- [x] Add incident response drill runbook with commands + success criteria.
- [x] Add safe live integration smoke test workflow for Supabase + Stripe + Retell with preflight + diagnostics.

## Definition Of Done
- [x] Billing routes exist for checkout/portal/webhook/usage.
- [x] Internal admin APIs enforce admin-only access.
- [x] Core reliability primitives are present (retry + structured logs + dedupe).
- [x] Operational hardening checklist is fully complete.
