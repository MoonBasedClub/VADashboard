import { LeadStatus } from "@prisma/client";

import { AppError } from "@/lib/http/errors";
import { prisma } from "@/lib/db/prisma";

function fallbackLeadParser(transcript?: string) {
  if (!transcript) {
    return {};
  }

  const email = transcript.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  const phone = transcript.match(/\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)?.[0];

  return {
    email,
    phone
  };
}

export class LeadService {
  async listLeads(organizationId: string) {
    return prisma.lead.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      include: { events: { orderBy: { createdAt: "desc" }, take: 20 } },
      take: 100
    });
  }

  async getLead(organizationId: string, leadId: string) {
    const lead = await prisma.lead.findFirst({
      where: { organizationId, id: leadId },
      include: { events: true }
    });

    if (!lead) {
      throw new AppError("LEAD_NOT_FOUND", "Lead not found", 404);
    }

    return lead;
  }

  async updateStatus(params: { organizationId: string; leadId: string; status: LeadStatus; note?: string; userId: string }) {
    const existing = await prisma.lead.findFirst({ where: { id: params.leadId, organizationId: params.organizationId } });

    if (!existing) {
      throw new AppError("LEAD_NOT_FOUND", "Lead not found", 404);
    }

    const lead = await prisma.lead.update({
      where: { id: params.leadId },
      data: { status: params.status }
    });

    await prisma.leadEvent.create({
      data: {
        organizationId: params.organizationId,
        leadId: params.leadId,
        fromStatus: existing.status,
        toStatus: params.status,
        note: params.note,
        changedByUserId: params.userId
      }
    });

    return lead;
  }

  async upsertLeadFromCall(params: {
    organizationId: string;
    callId: string;
    transcript?: string;
    retellAnalysis?: Record<string, unknown>;
  }) {
    const fallback = fallbackLeadParser(params.transcript);

    const fullName =
      typeof params.retellAnalysis?.full_name === "string" ? params.retellAnalysis.full_name : undefined;
    const serviceRequested =
      typeof params.retellAnalysis?.service_requested === "string"
        ? params.retellAnalysis.service_requested
        : undefined;

    const lead = await prisma.lead.upsert({
      where: { callId: params.callId },
      create: {
        organizationId: params.organizationId,
        callId: params.callId,
        fullName,
        phone: (fallback.phone as string | undefined) ?? undefined,
        email: (fallback.email as string | undefined) ?? undefined,
        serviceRequested,
        status: LeadStatus.new,
        source: "retell_call"
      },
      update: {
        fullName: fullName ?? undefined,
        phone: (fallback.phone as string | undefined) ?? undefined,
        email: (fallback.email as string | undefined) ?? undefined,
        serviceRequested: serviceRequested ?? undefined
      }
    });

    return lead;
  }
}

export const leadService = new LeadService();
