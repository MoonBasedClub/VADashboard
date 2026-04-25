# Phase 2: Onboarding, Retell Provisioning, Webhooks

## Tasks
- [x] Build guided multi-step onboarding form with progressive save.
- [x] Implement onboarding service (`start`, `saveStep`, `complete`).
- [x] Map onboarding outputs into Retell dynamic variables.
- [x] Implement Retell agent provisioning service with retry logic.
- [x] Implement Retell phone number provisioning service with retry logic.
- [x] Persist Retell IDs (`retellAgentId`, `retellPhoneNumberId`) in DB.
- [x] Implement Retell webhook endpoint and raw payload processing.
- [x] Add webhook dedupe via `WebhookDelivery` unique event key.
- [x] Normalize and persist call/transcript/recording artifacts.

## Definition Of Done
- [x] Provisioning routes call service layer only.
- [x] Retries are implemented for Retell API calls.
- [x] Webhook dedupe path exists and prevents duplicate processing.
- [x] Calls + artifacts are tenant-scoped and persisted.
