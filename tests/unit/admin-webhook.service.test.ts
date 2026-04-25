import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    webhookDelivery: {
      findUnique: vi.fn(),
      count: vi.fn(),
      findMany: vi.fn()
    }
  }
}));

vi.mock("@/services/retell/webhook.service", () => ({
  webhookService: {
    replayRetellDelivery: vi.fn()
  }
}));

import { prisma } from "@/lib/db/prisma";
import { webhookService } from "@/services/retell/webhook.service";
import { AdminWebhookService } from "@/services/admin/admin-webhook.service";

describe("AdminWebhookService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("replays retell deliveries", async () => {
    vi.mocked(prisma.webhookDelivery.findUnique).mockResolvedValue({
      id: "wh_1",
      provider: "retell"
    } as never);
    vi.mocked(webhookService.replayRetellDelivery).mockResolvedValue({ processed: true } as never);
    const service = new AdminWebhookService();

    const result = await service.replay("wh_1");

    expect(result).toEqual({ processed: true });
    expect(webhookService.replayRetellDelivery).toHaveBeenCalledWith("wh_1");
  });

  it("returns payloadStored projection in list responses", async () => {
    vi.mocked(prisma.webhookDelivery.count).mockResolvedValue(1 as never);
    vi.mocked(prisma.webhookDelivery.findMany).mockResolvedValue(
      [
        {
          id: "wh_1",
          provider: "retell",
          eventId: "call_1",
          organizationId: "org_1",
          eventType: "call_ended",
          status: "failed",
          attemptCount: 2,
          lastError: "boom",
          receivedAt: new Date("2026-01-01T00:00:00Z"),
          processedAt: null,
          rawPayloadJson: { event: "call_ended" }
        }
      ] as never
    );
    const service = new AdminWebhookService();

    const response = await service.listDeliveries({
      page: 1,
      pageSize: 20
    });

    expect(response.items[0]?.payloadStored).toBe(true);
    expect(response.pagination.total).toBe(1);
  });
});
