export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { leadService } from "@/services/leads/lead.service";

export async function GET() {
  try {
    const session = await requireSessionContext();
    const leads = await leadService.listLeads(session.organizationId);
    return ok(leads);
  } catch (error) {
    return fail(error);
  }
}
