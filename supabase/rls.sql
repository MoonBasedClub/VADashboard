-- Multi-tenant RLS baseline for VA Dashboard
-- Apply after Prisma migrations in Supabase SQL editor.

create extension if not exists pgcrypto;

create or replace function public.is_org_member(target_org_id text)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public."OrganizationMember" om
    where om."organizationId" = target_org_id
      and om."userId" = auth.uid()::text
  );
$$;

create or replace function public.is_org_admin(target_org_id text)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public."OrganizationMember" om
    where om."organizationId" = target_org_id
      and om."userId" = auth.uid()::text
      and om.role in ('owner', 'admin')
  );
$$;

alter table public."Organization" enable row level security;
alter table public."OrganizationMember" enable row level security;
alter table public."BusinessProfile" enable row level security;
alter table public."OnboardingSession" enable row level security;
alter table public."VoiceAgent" enable row level security;
alter table public."PhoneNumber" enable row level security;
alter table public."Call" enable row level security;
alter table public."CallTranscript" enable row level security;
alter table public."CallRecording" enable row level security;
alter table public."Lead" enable row level security;
alter table public."LeadEvent" enable row level security;
alter table public."AnalyticsDaily" enable row level security;
alter table public."Subscription" enable row level security;
alter table public."UsageCounter" enable row level security;
alter table public."WebhookDelivery" enable row level security;
alter table public."AuditLog" enable row level security;

create policy org_select on public."Organization"
for select using (public.is_org_member(id));

create policy org_member_select on public."OrganizationMember"
for select using (public.is_org_member("organizationId"));

create policy org_member_mutate on public."OrganizationMember"
for all using (public.is_org_admin("organizationId"))
with check (public.is_org_admin("organizationId"));

create policy business_profile_access on public."BusinessProfile"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_admin("organizationId"));

create policy onboarding_session_access on public."OnboardingSession"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_member("organizationId"));

create policy voice_agent_access on public."VoiceAgent"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_admin("organizationId"));

create policy phone_number_access on public."PhoneNumber"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_admin("organizationId"));

create policy calls_access on public."Call"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_member("organizationId"));

create policy call_transcripts_access on public."CallTranscript"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_member("organizationId"));

create policy call_recordings_access on public."CallRecording"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_member("organizationId"));

create policy leads_access on public."Lead"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_member("organizationId"));

create policy lead_events_access on public."LeadEvent"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_member("organizationId"));

create policy analytics_access on public."AnalyticsDaily"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_admin("organizationId"));

create policy subscriptions_access on public."Subscription"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_admin("organizationId"));

create policy usage_access on public."UsageCounter"
for all using (public.is_org_member("organizationId"))
with check (public.is_org_admin("organizationId"));

create policy webhooks_access on public."WebhookDelivery"
for select using (public.is_org_admin("organizationId"));

create policy audit_access on public."AuditLog"
for select using (public.is_org_admin("organizationId"));
