export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { callService } from "@/services/calls/call.service";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const session = await requireSessionContext();
    const recording = await callService.getRecording(session.organizationId, params.id);
    return ok(recording);
  } catch (error) {
    return fail(error);
  }
}
