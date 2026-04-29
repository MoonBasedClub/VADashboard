"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

type WebhookItem = {
  id: string;
  provider: string;
  eventId: string;
  organizationId?: string | null;
  eventType: string;
  status: "received" | "processed" | "failed" | "dead_letter";
  attemptCount: number;
  lastError?: string | null;
  receivedAt: string;
  processedAt?: string | null;
  payloadStored: boolean;
};

type WebhookResponse = {
  items: WebhookItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

const statusVariant: Record<WebhookItem["status"], "default" | "success" | "warning" | "danger"> = {
  received: "default",
  processed: "success",
  failed: "warning",
  dead_letter: "danger"
};

export function AdminWebhooksPanel() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [data, setData] = useState<WebhookResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [replayingId, setReplayingId] = useState<string | null>(null);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    params.set("provider", "retell");
    params.set("pageSize", "50");
    if (statusFilter) {
      params.set("status", statusFilter);
    }
    return params.toString();
  }, [statusFilter]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/webhooks?${query}`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error?.message ?? "Failed to load webhooks");
      }
      setData(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load webhooks");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    void load();
  }, [load]);

  async function replay(id: string) {
    setReplayingId(id);
    setError(null);

    try {
      const response = await fetch(`/api/admin/webhooks/${id}/replay`, { method: "POST" });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error?.message ?? "Failed to replay webhook");
      }

      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to replay webhook");
    } finally {
      setReplayingId(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Webhook Deliveries</CardTitle>
        <CardDescription>Inspect failed/dead-letter deliveries and replay safely.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant={statusFilter === "" ? "default" : "secondary"} size="sm" onClick={() => setStatusFilter("")}>
            All
          </Button>
          <Button
            variant={statusFilter === "failed" ? "default" : "secondary"}
            size="sm"
            onClick={() => setStatusFilter("failed")}
          >
            Failed
          </Button>
          <Button
            variant={statusFilter === "dead_letter" ? "default" : "secondary"}
            size="sm"
            onClick={() => setStatusFilter("dead_letter")}
          >
            Dead letter
          </Button>
          <Button
            variant={statusFilter === "processed" ? "default" : "secondary"}
            size="sm"
            onClick={() => setStatusFilter("processed")}
          >
            Processed
          </Button>
        </div>

        {loading ? <p className="text-sm text-muted-foreground">Loading webhooks...</p> : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        {!loading && data ? (
          <div className="space-y-2">
            {data.items.map((item) => (
              <div key={item.id} className="space-y-2 rounded-xl border border-border/70 bg-secondary/25 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">
                      {item.provider} • {item.eventType}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.eventId} • {new Date(item.receivedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusVariant[item.status]}>{item.status}</Badge>
                    <Badge variant="muted">attempt {item.attemptCount}</Badge>
                    <Badge variant={item.payloadStored ? "success" : "warning"}>
                      {item.payloadStored ? "payload stored" : "no payload"}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => replay(item.id)}
                      disabled={replayingId === item.id || item.status === "processed"}
                    >
                      {replayingId === item.id ? "Replaying..." : "Replay"}
                    </Button>
                  </div>
                </div>
                {item.lastError ? <p className="text-xs text-warning">{item.lastError}</p> : null}
              </div>
            ))}
            {data.items.length === 0 ? (
              <EmptyState title="No webhook deliveries found" description="Filtered webhook deliveries will appear here when events start flowing through the admin queue." />
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
