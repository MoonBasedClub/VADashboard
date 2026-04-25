import { beforeEach, describe, expect, it, vi } from "vitest";

import { AlertingService } from "@/services/alerting/alerting.service";

describe("AlertingService", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    delete process.env.ALERTING_PROVIDER;
    delete process.env.ALERTING_SLACK_WEBHOOK_URL;
  });

  it("no-ops when provider is none", async () => {
    process.env.ALERTING_PROVIDER = "none";
    const fetchSpy = vi.spyOn(global, "fetch");
    const service = new AlertingService();

    const result = await service.notifyWebhookFailure({
      provider: "retell",
      eventId: "call_1",
      attemptCount: 1,
      status: "failed",
      errorMessage: "boom",
      occurredAt: new Date().toISOString()
    });

    expect(result).toEqual({ sent: false, provider: "none" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("posts to slack when enabled", async () => {
    process.env.ALERTING_PROVIDER = "slack";
    process.env.ALERTING_SLACK_WEBHOOK_URL = "https://example.test/slack";
    const fetchSpy = vi
      .spyOn(global, "fetch")
      .mockResolvedValue({ ok: true, status: 200 } as unknown as Response);
    const service = new AlertingService();

    const result = await service.notifyWebhookFailure({
      provider: "retell",
      eventId: "call_2",
      eventType: "call_ended",
      organizationId: "org_1",
      attemptCount: 2,
      status: "dead_letter",
      errorCode: "ORG_NOT_FOUND",
      errorMessage: "No organization",
      occurredAt: new Date().toISOString()
    });

    expect(result).toEqual({ sent: true, provider: "slack" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith(
      "https://example.test/slack",
      expect.objectContaining({
        method: "POST",
        headers: { "content-type": "application/json" }
      })
    );
  });
});
