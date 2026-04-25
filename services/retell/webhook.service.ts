import { CallOutcome, Prisma, WebhookDeliveryStatus } from "@prisma/client";

import { AppError } from "@/lib/http/errors";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";
import { leadService } from "@/services/leads/lead.service";
import { alertingService } from "@/services/alerting/alerting.service";

type RetellCallPayload = {
  event: string;
  data: {
    call_id: string;
    agent_id?: string;
    from_number?: string;
    to_number?: string;
    start_timestamp?: number;
    end_timestamp?: number;
    recording_url?: string;
    transcript?: string;
    call_analysis?: {
      call_successful?: boolean;
      user_sentiment?: string;
      call_summary?: string;
      custom_analysis_data?: Record<string, unknown>;
    };
  };
};

function validateRetellSignature(rawBody: string, signature: string | null) {
  const secret = process.env.RETELL_WEBHOOK_SECRET;

  if (!secret) {
    return true;
  }

  if (!signature) {
    throw new AppError("INVALID_WEBHOOK_SIGNATURE", "Missing webhook signature", 401);
  }

  const expected = Buffer.from(`${rawBody}${secret}`).toString("base64");

  if (signature !== expected) {
    throw new AppError("INVALID_WEBHOOK_SIGNATURE", "Invalid webhook signature", 401);
  }

  return true;
}

function parseRetellPayload(rawBody: string): RetellCallPayload {
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawBody);
  } catch {
    throw new AppError("INVALID_WEBHOOK_PAYLOAD", "Webhook payload is not valid JSON", 400);
  }

  const payload = parsed as RetellCallPayload;

  if (!payload?.event || !payload?.data?.call_id) {
    throw new AppError("INVALID_WEBHOOK_PAYLOAD", "Webhook payload missing required fields", 400);
  }

  return payload;
}

function getDeadLetterThreshold() {
  const raw = Number(process.env.WEBHOOK_DEAD_LETTER_MAX_ATTEMPTS ?? 5);
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 5;
}

function errorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }
  return "Unknown webhook processing error";
}

function errorCode(error: unknown) {
  if (error instanceof AppError) {
    return error.code;
  }
  return "UNHANDLED_WEBHOOK_ERROR";
}

export class WebhookService {
  async handleRetellCallEvent(rawBody: string, signature: string | null) {
    validateRetellSignature(rawBody, signature);

    const payload = parseRetellPayload(rawBody);

    const existingEvent = await prisma.webhookDelivery.findUnique({
      where: {
        provider_eventId: {
          provider: "retell",
          eventId: payload.data.call_id
        }
      }
    });

    if (existingEvent?.status === WebhookDeliveryStatus.processed) {
      return { deduped: true };
    }

    const organizationId = await this.resolveOrganizationId(payload);
    const delivery = await prisma.webhookDelivery.upsert({
      where: {
        provider_eventId: {
          provider: "retell",
          eventId: payload.data.call_id
        }
      },
      create: {
        provider: "retell",
        eventId: payload.data.call_id,
        organizationId,
        eventType: payload.event,
        rawPayloadJson: payload as Prisma.InputJsonValue,
        status: WebhookDeliveryStatus.received,
        attemptCount: 1
      },
      update: {
        attemptCount: { increment: 1 },
        organizationId,
        status: WebhookDeliveryStatus.received,
        rawPayloadJson: payload as Prisma.InputJsonValue,
        lastError: null,
        processedAt: null
      },
      select: {
        id: true,
        attemptCount: true,
        organizationId: true
      }
    });

    return this.processRetellDelivery({
      deliveryId: delivery.id,
      deliveryAttemptCount: delivery.attemptCount,
      payload,
      organizationId: delivery.organizationId
    });
  }

  async replayRetellDelivery(deliveryId: string) {
    const delivery = await prisma.webhookDelivery.findUnique({
      where: { id: deliveryId }
    });

    if (!delivery) {
      throw new AppError("WEBHOOK_NOT_FOUND", "Webhook delivery not found", 404);
    }

    if (delivery.provider !== "retell") {
      throw new AppError("REPLAY_UNSUPPORTED_PROVIDER", "Replay is only supported for Retell webhooks", 400);
    }

    if (delivery.status === WebhookDeliveryStatus.processed) {
      return { replayed: false, alreadyProcessed: true };
    }

    if (!delivery.rawPayloadJson) {
      throw new AppError("REPLAY_PAYLOAD_MISSING", "Webhook payload not stored for replay", 400);
    }

    await prisma.webhookDelivery.update({
      where: { id: deliveryId },
      data: {
        status: WebhookDeliveryStatus.received,
        attemptCount: { increment: 1 },
        lastError: null,
        processedAt: null
      }
    });

    const refreshedDelivery = await prisma.webhookDelivery.findUnique({
      where: { id: deliveryId },
      select: { attemptCount: true, organizationId: true, rawPayloadJson: true }
    });

    const payload = refreshedDelivery?.rawPayloadJson as RetellCallPayload | null;
    if (!payload) {
      throw new AppError("REPLAY_PAYLOAD_MISSING", "Webhook payload not stored for replay", 400);
    }

    return this.processRetellDelivery({
      deliveryId,
      deliveryAttemptCount: refreshedDelivery?.attemptCount ?? 1,
      payload,
      organizationId: refreshedDelivery?.organizationId ?? null
    });
  }

  private async resolveOrganizationId(payload: RetellCallPayload) {
    if (!payload.data.agent_id) {
      return null;
    }

    const organization = await prisma.voiceAgent.findFirst({
      where: { retellAgentId: payload.data.agent_id },
      select: { organizationId: true }
    });

    return organization?.organizationId ?? null;
  }

  private async processRetellDelivery(params: {
    deliveryId: string;
    deliveryAttemptCount: number;
    payload: RetellCallPayload;
    organizationId: string | null;
  }) {
    const organizationId = params.organizationId ?? (await this.resolveOrganizationId(params.payload));

    if (!organizationId) {
      const missingOrgError = new AppError("ORG_NOT_FOUND", "No organization found for incoming Retell call", 404);
      await this.markDeliveryFailure({
        deliveryId: params.deliveryId,
        attemptCount: params.deliveryAttemptCount,
        payload: params.payload,
        organizationId,
        error: missingOrgError
      });
      throw missingOrgError;
    }

    try {
      const organization = await prisma.voiceAgent.findFirst({
        where: { retellAgentId: params.payload.data.agent_id, organizationId },
        select: { id: true }
      });

      if (!organization) {
        throw new AppError("VOICE_AGENT_NOT_FOUND", "No voice agent found for webhook event", 404);
      }

    const call = await prisma.call.upsert({
      where: { retellCallId: params.payload.data.call_id },
      create: {
        organizationId,
        retellCallId: params.payload.data.call_id,
        agentId: organization.id,
        callerE164: params.payload.data.from_number,
        startedAt: new Date(params.payload.data.start_timestamp ?? Date.now()),
        endedAt: params.payload.data.end_timestamp ? new Date(params.payload.data.end_timestamp) : null,
        durationSec:
          params.payload.data.end_timestamp && params.payload.data.start_timestamp
            ? Math.max(Math.floor((params.payload.data.end_timestamp - params.payload.data.start_timestamp) / 1000), 0)
            : null,
        outcome: params.payload.data.call_analysis?.call_successful ? CallOutcome.qualified : CallOutcome.unknown,
        rawPayloadJson: params.payload as Prisma.InputJsonValue
      },
      update: {
        endedAt: params.payload.data.end_timestamp ? new Date(params.payload.data.end_timestamp) : undefined,
        durationSec:
          params.payload.data.end_timestamp && params.payload.data.start_timestamp
            ? Math.max(Math.floor((params.payload.data.end_timestamp - params.payload.data.start_timestamp) / 1000), 0)
            : undefined,
        outcome: params.payload.data.call_analysis?.call_successful ? CallOutcome.qualified : undefined,
        rawPayloadJson: params.payload as Prisma.InputJsonValue
      }
    });

    if (params.payload.data.transcript) {
      await prisma.callTranscript.upsert({
        where: { callId: call.id },
        create: {
          organizationId,
          callId: call.id,
          transcriptText: params.payload.data.transcript,
          summaryText: params.payload.data.call_analysis?.call_summary
        },
        update: {
          transcriptText: params.payload.data.transcript,
          summaryText: params.payload.data.call_analysis?.call_summary
        }
      });
    }

    if (params.payload.data.recording_url) {
      await prisma.callRecording.upsert({
        where: { callId: call.id },
        create: {
          organizationId,
          callId: call.id,
          recordingUrl: params.payload.data.recording_url,
          recordingDurationSec: call.durationSec
        },
        update: {
          recordingUrl: params.payload.data.recording_url,
          recordingDurationSec: call.durationSec
        }
      });
    }

    await leadService.upsertLeadFromCall({
      organizationId,
      callId: call.id,
      transcript: params.payload.data.transcript,
      retellAnalysis: params.payload.data.call_analysis?.custom_analysis_data
    });

    await prisma.webhookDelivery.update({
      where: { id: params.deliveryId },
      data: {
        organizationId,
        status: WebhookDeliveryStatus.processed,
        lastError: null,
        processedAt: new Date()
      }
    });

      logger.info("Processed Retell webhook", { eventType: params.payload.event, organizationId, callId: call.id });

      return { processed: true, callId: call.id };
    } catch (error) {
      await this.markDeliveryFailure({
        deliveryId: params.deliveryId,
        attemptCount: params.deliveryAttemptCount,
        payload: params.payload,
        organizationId,
        error
      });
      throw error;
    }
  }

  private async markDeliveryFailure(params: {
    deliveryId: string;
    attemptCount: number;
    payload: RetellCallPayload;
    organizationId: string | null;
    error: unknown;
  }) {
    const status =
      params.attemptCount >= getDeadLetterThreshold() ? WebhookDeliveryStatus.dead_letter : WebhookDeliveryStatus.failed;

    await prisma.webhookDelivery.update({
      where: { id: params.deliveryId },
      data: {
        organizationId: params.organizationId,
        status,
        lastError: errorMessage(params.error),
        rawPayloadJson: params.payload as Prisma.InputJsonValue,
        processedAt: null
      }
    });

    logger.error("Retell webhook failed", {
      provider: "retell",
      eventId: params.payload.data.call_id,
      status,
      organizationId: params.organizationId,
      attemptCount: params.attemptCount,
      errorCode: errorCode(params.error),
      errorMessage: errorMessage(params.error)
    });

    await alertingService.notifyWebhookFailure({
      provider: "retell",
      eventId: params.payload.data.call_id,
      eventType: params.payload.event,
      organizationId: params.organizationId,
      status,
      attemptCount: params.attemptCount,
      errorCode: errorCode(params.error),
      errorMessage: errorMessage(params.error),
      occurredAt: new Date().toISOString()
    });
  }
}

export const webhookService = new WebhookService();
