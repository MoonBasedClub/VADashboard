# Phase 3: Dashboard, Calls, Leads, Analytics

## Tasks
- [x] Build dashboard, calls, leads, analytics, and settings pages.
- [x] Add skeleton service layer for calls listing/detail/transcript/recording.
- [x] Implement lead extraction pipeline (Retell-first + fallback parser).
- [x] Implement lead status updates with audit events.
- [x] Implement analytics overview/funnel/revenue service endpoints.
- [x] Add API routes for calls/leads/analytics mapped to services.
- [x] Keep route handlers thin and validation-based.

## Definition Of Done
- [x] Calls, leads, analytics APIs return tenant-scoped data.
- [x] Lead status changes write `LeadEvent` history.
- [x] Analytics endpoints return ROI-relevant metrics.
- [x] UX includes loading-friendly and structured page states.
