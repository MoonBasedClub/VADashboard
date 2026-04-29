"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { EmptyState } from "@/components/ui/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type OrganizationSummary = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  members: Array<unknown>;
  subscriptions: Array<{ planCode: string; status: string }>;
  usageCounters: Array<{ minutesUsed: number; periodEnd: string }>;
};

export function AdminOrganizationsTable() {
  const [items, setItems] = useState<OrganizationSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const response = await fetch("/api/admin/organizations", { cache: "no-store" });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload?.error?.message ?? "Failed to load organizations");
        }

        if (mounted) {
          setItems(payload.data ?? []);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to load organizations");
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
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organizations</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? <p className="text-sm text-muted-foreground">Loading organizations...</p> : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        {!loading && !error ? (
          <div className="space-y-2">
            {items.map((item) => {
              const latestUsage = item.usageCounters[0];
              const latestSub = item.subscriptions[0];

              return (
                <div key={item.id} className="flex flex-col gap-4 rounded-xl border border-border/70 bg-secondary/25 p-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-medium tracking-[-0.02em]">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.slug} • {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="muted">{item.members.length} members</Badge>
                    <Badge variant={latestSub?.status === "active" ? "success" : "default"}>
                      {latestSub ? `${latestSub.planCode} (${latestSub.status})` : "No plan"}
                    </Badge>
                    <Badge variant="default">{latestUsage ? `${latestUsage.minutesUsed} mins` : "No usage"}</Badge>
                    <Link href={`/admin/organizations/${item.id}`} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                      View
                    </Link>
                  </div>
                </div>
              );
            })}
            {items.length === 0 ? (
              <EmptyState title="No organizations found" description="Organizations will appear here once workspace provisioning has been completed." />
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
