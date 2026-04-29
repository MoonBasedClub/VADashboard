"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

type OrganizationDetail = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  members: Array<{ id: string; userId: string; role: string }>;
  subscriptions: Array<{ id: string; planCode: string; status: string; currentPeriodEnd?: string | null }>;
  usageCounters: Array<{ id: string; minutesUsed: number; callsUsed: number; periodStart: string; periodEnd: string }>;
};

export function AdminOrganizationDetail({ organizationId }: { organizationId: string }) {
  const [item, setItem] = useState<OrganizationDetail | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const latestUsage = useMemo(() => item?.usageCounters?.[0] ?? null, [item]);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const response = await fetch(`/api/admin/organizations/${organizationId}`, { cache: "no-store" });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload?.error?.message ?? "Failed to load organization");
        }

        if (mounted) {
          setItem(payload.data);
          setName(payload.data?.name ?? "");
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to load organization");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      mounted = false;
    };
  }, [organizationId]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/organizations/${organizationId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name })
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error?.message ?? "Failed to update organization");
      }

      setItem((previous) => (previous ? { ...previous, name: payload.data.name } : previous));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update organization");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Organization Detail</CardTitle>
          <CardDescription>Review and edit internal organization metadata.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <p className="text-sm text-muted-foreground">Loading organization...</p> : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {!loading && item ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-border/70 bg-secondary/25 p-4 text-sm">
                <p className="font-medium tracking-[-0.02em]">{item.name}</p>
                <p className="text-muted-foreground">
                  {item.slug} • {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
              <form onSubmit={onSubmit} className="flex flex-col gap-3 md:flex-row md:items-end">
                <FormField label="Organization name" htmlFor="organization-name" className="w-full md:max-w-md">
                  <Input id="organization-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required />
                </FormField>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Name"}
                </Button>
              </form>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {item?.members.map((member) => (
            <div key={member.id} className="flex items-center justify-between rounded-xl border border-border/70 bg-secondary/25 p-3 text-sm">
              <p className="font-mono">{member.userId}</p>
              <Badge variant="muted">{member.role}</Badge>
            </div>
          ))}
          {!item?.members.length ? <EmptyState title="No members found" description="Members assigned to the organization will appear here." /> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Subscription & Usage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {item?.subscriptions.map((subscription) => (
            <div key={subscription.id} className="flex items-center justify-between rounded-xl border border-border/70 bg-secondary/25 p-3">
              <p>
                {subscription.planCode} • {subscription.status}
              </p>
              <p className="text-muted-foreground">
                {subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd).toLocaleDateString() : "No period end"}
              </p>
            </div>
          ))}
          {!item?.subscriptions.length ? <EmptyState title="No subscriptions found" description="Subscription records will show up once billing is connected." /> : null}
          <div className="rounded-xl border border-border/70 bg-secondary/25 p-3">
            <p className="font-medium">Latest Usage Window</p>
            <p className="text-muted-foreground">
              {latestUsage
                ? `${latestUsage.minutesUsed} minutes / ${latestUsage.callsUsed} calls (${new Date(
                    latestUsage.periodStart
                  ).toLocaleDateString()} - ${new Date(latestUsage.periodEnd).toLocaleDateString()})`
                : "No usage counters found."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
