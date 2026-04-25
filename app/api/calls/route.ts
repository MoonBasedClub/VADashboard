export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { callService } from "@/services/calls/call.service";

export async function GET() {
  try {
    const session = await requireSessionContext();
    const calls = await callService.listCalls(session.organizationId);
    return ok(calls);
  } catch (error) {
    return fail(error);
  }
}
