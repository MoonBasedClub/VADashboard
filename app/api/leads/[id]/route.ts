export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { leadService } from "@/services/leads/lead.service";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireSessionContext();
    const lead = await leadService.getLead(session.organizationId, params.id);
    return ok(lead);
  } catch (error) {
    return fail(error);
  }
}
