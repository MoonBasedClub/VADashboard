export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { LeadStatusUpdateSchema } from "@/lib/validation/routes";
import { leadService } from "@/services/leads/lead.service";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireSessionContext();
    const body = LeadStatusUpdateSchema.parse(await request.json());

    const lead = await leadService.updateStatus({
      organizationId: session.organizationId,
      leadId: params.id,
      status: body.status,
      note: typeof body.note === "string" ? body.note : undefined,
      userId: session.userId
    });

    return ok(lead);
  } catch (error) {
    return fail(error);
  }
}
