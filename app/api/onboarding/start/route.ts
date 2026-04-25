export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { onboardingService } from "@/services/onboarding/onboarding.service";

export async function POST() {
  try {
    const session = await requireSessionContext();
    const result = await onboardingService.start(session.organizationId);
    return ok(result, 201);
  } catch (error) {
    return fail(error);
  }
}
