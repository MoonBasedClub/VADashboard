export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { onboardingService } from "@/services/onboarding/onboarding.service";

export async function POST() {
  try {
    const session = await requireSessionContext();
    const result = await onboardingService.complete(session.organizationId);
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}
