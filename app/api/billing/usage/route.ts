export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { billingService } from "@/services/billing/billing.service";

export async function GET() {
  try {
    const session = await requireSessionContext();
    const usage = await billingService.getUsage(session.organizationId);
    return ok(usage);
  } catch (error) {
    return fail(error);
  }
}
