export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { billingService } from "@/services/billing/billing.service";

export async function POST() {
  try {
    const session = await requireSessionContext();
    const portal = await billingService.createPortal(session.organizationId);
    return ok(portal);
  } catch (error) {
    return fail(error);
  }
}
