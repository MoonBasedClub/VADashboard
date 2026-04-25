import { OnboardingStatus, Prisma } from "@prisma/client";

import { AppError } from "@/lib/http/errors";
import { prisma } from "@/lib/db/prisma";

export const onboardingSteps = [
  "business_profile",
  "services",
  "routing",
  "voice_style",
  "review"
] as const;

export class OnboardingService {
  async isCompleted(organizationId: string) {
    const completedSession = await prisma.onboardingSession.findFirst({
      where: { organizationId, status: OnboardingStatus.completed }
    });

    return Boolean(completedSession);
  }

  async start(organizationId: string) {
    const existing = await prisma.onboardingSession.findFirst({
      where: { organizationId, status: OnboardingStatus.in_progress },
      orderBy: { createdAt: "desc" }
    });

    if (existing) {
      return existing;
    }

    return prisma.onboardingSession.create({
      data: {
        organizationId,
        step: 1,
        status: OnboardingStatus.in_progress,
        payloadJson: {}
      }
    });
  }

  async saveStep(params: {
    organizationId: string;
    step: number;
    payload: Record<string, unknown>;
  }) {
    if (params.step < 1 || params.step > onboardingSteps.length) {
      throw new AppError("INVALID_STEP", "Invalid onboarding step", 400);
    }

    const session = await this.start(params.organizationId);
    const existingPayload = (session.payloadJson as Prisma.JsonObject | null) ?? {};
    const nextPayload: Prisma.InputJsonObject = {
      ...existingPayload,
      [String(params.step)]: params.payload as Prisma.InputJsonValue
    };

    return prisma.onboardingSession.update({
      where: { id: session.id },
      data: {
        step: Math.max(session.step, params.step),
        payloadJson: nextPayload
      }
    });
  }

  async complete(organizationId: string) {
    const session = await this.start(organizationId);

    const completed = await prisma.onboardingSession.update({
      where: { id: session.id },
      data: {
        step: onboardingSteps.length,
        status: OnboardingStatus.completed,
        completedAt: new Date()
      }
    });

    return completed;
  }
}

export const onboardingService = new OnboardingService();
