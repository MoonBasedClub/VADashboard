export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { billingService } from "@/services/billing/billing.service";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    await billingService.handleWebhook(payload);
    return ok({ received: true }, 202);
  } catch (error) {
    return fail(error);
  }
}
