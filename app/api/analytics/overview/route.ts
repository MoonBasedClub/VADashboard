export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { analyticsService } from "@/services/analytics/analytics.service";

export async function GET() {
  try {
    const session = await requireSessionContext();
    const overview = await analyticsService.getOverview(session.organizationId);
    return ok(overview);
  } catch (error) {
    return fail(error);
  }
}
