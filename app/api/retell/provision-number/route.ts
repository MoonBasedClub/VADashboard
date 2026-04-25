export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { ProvisionPhoneSchema } from "@/lib/validation/routes";
import { retellService } from "@/services/retell/retell.service";

export async function POST(request: Request) {
  try {
    const session = await requireSessionContext();
    const body = ProvisionPhoneSchema.parse(await request.json());

    const result = await retellService.provisionPhoneNumber({
      organizationId: session.organizationId,
      retellAgentId: body.retellAgentId,
      areaCode: body.areaCode
    });

    return ok(result, 201);
  } catch (error) {
    return fail(error);
  }
}
