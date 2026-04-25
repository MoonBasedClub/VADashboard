import Stripe from "stripe";

import { AppError } from "@/lib/http/errors";

export function createStripeClient() {
  const apiKey = process.env.STRIPE_SECRET_KEY;

  if (!apiKey) {
    throw new AppError("STRIPE_CONFIG_MISSING", "Missing STRIPE_SECRET_KEY", 500);
  }

  return new Stripe(apiKey, {
    apiVersion: "2024-06-20"
  });
}
