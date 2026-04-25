import { Prisma, WebhookDeliveryStatus } from "@prisma/client";

import { AppError } from "@/lib/http/errors";
import { prisma } from "@/lib/db/prisma";
import { webhookService } from "@/services/retell/webhook.service";

type ListWebhookParams = {
  provider?: string;
  status?: WebhookDeliveryStatus;
  from?: Date;
  to?: Date;
  page: number;
  pageSize: number;
};

export class AdminWebhookService {
  async listDeliveries(params: ListWebhookParams) {
    const where: Prisma.WebhookDeliveryWhereInput = {};

    if (params.provider) {
      where.provider = params.provider;
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.from || params.to) {
      where.receivedAt = {};
      if (params.from) {
        where.receivedAt.gte = params.from;
      }
      if (params.to) {
        where.receivedAt.lte = params.to;
      }
    }

    const [total, rows] = await Promise.all([
      prisma.webhookDelivery.count({ where }),
      prisma.webhookDelivery.findMany({
        where,
        orderBy: { receivedAt: "desc" },
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize
      })
    ]);

    return {
      items: rows.map((row) => ({
        id: row.id,
        provider: row.provider,
        eventId: row.eventId,
        organizationId: row.organizationId,
        eventType: row.eventType,
        status: row.status,
        attemptCount: row.attemptCount,
        lastError: row.lastError,
        receivedAt: row.receivedAt,
        processedAt: row.processedAt,
        payloadStored: Boolean(row.rawPayloadJson)
      })),
      pagination: {
        total,
        page: params.page,
        pageSize: params.pageSize,
        totalPages: Math.max(Math.ceil(total / params.pageSize), 1)
      }
    };
  }

  async getDelivery(deliveryId: string) {
    const row = await prisma.webhookDelivery.findUnique({
      where: { id: deliveryId }
    });

    if (!row) {
      throw new AppError("WEBHOOK_NOT_FOUND", "Webhook delivery not found", 404);
    }

    return {
      id: row.id,
      provider: row.provider,
      eventId: row.eventId,
      organizationId: row.organizationId,
      eventType: row.eventType,
      status: row.status,
      attemptCount: row.attemptCount,
      lastError: row.lastError,
      receivedAt: row.receivedAt,
      processedAt: row.processedAt,
      payloadStored: Boolean(row.rawPayloadJson),
      payload: row.rawPayloadJson
    };
  }

  async replay(deliveryId: string) {
    const row = await prisma.webhookDelivery.findUnique({
      where: { id: deliveryId }
    });

    if (!row) {
      throw new AppError("WEBHOOK_NOT_FOUND", "Webhook delivery not found", 404);
    }

    if (row.provider === "retell") {
      return webhookService.replayRetellDelivery(deliveryId);
    }

    throw new AppError("REPLAY_UNSUPPORTED_PROVIDER", `Replay not supported for provider ${row.provider}`, 400);
  }
}

export const adminWebhookService = new AdminWebhookService();
