import { SubscriptionStatus } from "@prisma/client";

import { AppError } from "@/lib/http/errors";
import { prisma } from "@/lib/db/prisma";
import { createStripeClient } from "@/services/billing/stripe.client";

const PLAN_LIMITS: Record<string, number> = {
  base: 500,
  pro: 2000
};

export class BillingService {
  async createCheckout(params: { organizationId: string; customerEmail?: string; planCode: "base" | "pro" }) {
    const stripe = createStripeClient();
    const priceId = params.planCode === "base" ? process.env.STRIPE_BASE_PRICE_ID : process.env.STRIPE_PRO_PRICE_ID;

    if (!priceId) {
      throw new AppError("STRIPE_PRICE_MISSING", "Missing Stripe price ID", 500);
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?billing=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?billing=cancel`,
      customer_email: params.customerEmail,
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: {
        organizationId: params.organizationId,
        planCode: params.planCode
      }
    });

    return { url: session.url };
  }

  async createPortal(organizationId: string) {
    const stripe = createStripeClient();
    const subscription = await prisma.subscription.findFirst({ where: { organizationId } });

    if (!subscription?.stripeCustomerId) {
      throw new AppError("SUBSCRIPTION_NOT_FOUND", "No Stripe customer found for organization", 404);
    }

    const portal = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings`
    });

    return { url: portal.url };
  }

  async getUsage(organizationId: string) {
    const subscription = await prisma.subscription.findFirst({
      where: { organizationId },
      orderBy: { createdAt: "desc" }
    });

    const counter = await prisma.usageCounter.findFirst({
      where: { organizationId },
      orderBy: { periodEnd: "desc" }
    });

    const planCode = subscription?.planCode ?? "base";
    const includedMinutes = PLAN_LIMITS[planCode] ?? PLAN_LIMITS.base;
    const minutesUsed = counter?.minutesUsed ?? 0;

    return {
      planCode,
      includedMinutes,
      minutesUsed,
      remainingMinutes: Math.max(includedMinutes - minutesUsed, 0),
      overLimit: minutesUsed > includedMinutes
    };
  }

  async handleWebhook(event: { type: string; data: { object: Record<string, unknown> } }) {
    const object = event.data.object as {
      metadata?: { organizationId?: string; planCode?: string };
      customer?: string;
      subscription?: string;
    };

    if (event.type === "checkout.session.completed") {
      const organizationId = String(object.metadata?.organizationId ?? "");
      const planCode = String(object.metadata?.planCode ?? "base");

      if (!organizationId) {
        return;
      }

      await prisma.subscription.upsert({
        where: { stripeCustomerId: String(object.customer) },
        create: {
          organizationId,
          stripeCustomerId: String(object.customer),
          stripeSubscriptionId: String(object.subscription),
          planCode,
          status: SubscriptionStatus.active
        },
        update: {
          stripeSubscriptionId: String(object.subscription),
          planCode,
          status: SubscriptionStatus.active
        }
      });
    }
  }
}

export const billingService = new BillingService();
