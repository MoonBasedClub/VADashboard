export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { OnboardingStepSchema } from "@/lib/validation/routes";
import { onboardingService } from "@/services/onboarding/onboarding.service";

export async function POST(request: Request) {
  try {
    const session = await requireSessionContext();
    const body = OnboardingStepSchema.parse(await request.json());

    const result = await onboardingService.saveStep({
      organizationId: session.organizationId,
      step: body.step,
      payload: body.payload
    });

    return ok(result);
  } catch (error) {
    return fail(error);
  }
}
