export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { callService } from "@/services/calls/call.service";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireSessionContext();
    const call = await callService.getCall(session.organizationId, params.id);
    return ok(call);
  } catch (error) {
    return fail(error);
  }
}
