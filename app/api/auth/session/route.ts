export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";

export async function GET() {
  try {
    const session = await requireSessionContext();
    return ok(session);
  } catch (error) {
    return fail(error);
  }
}
