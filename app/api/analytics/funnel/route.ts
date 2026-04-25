export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { analyticsService } from "@/services/analytics/analytics.service";

export async function GET() {
  try {
    const session = await requireSessionContext();
    const funnel = await analyticsService.getFunnel(session.organizationId);
    return ok(funnel);
  } catch (error) {
    return fail(error);
  }
}
