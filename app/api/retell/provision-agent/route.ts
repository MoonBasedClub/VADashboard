export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { ProvisionAgentSchema } from "@/lib/validation/routes";
import { retellService } from "@/services/retell/retell.service";

export async function POST(request: Request) {
  try {
    const session = await requireSessionContext();
    const body = ProvisionAgentSchema.parse(await request.json());

    const result = await retellService.provisionAgent({
      organizationId: session.organizationId,
      templateVersion: body.templateVersion,
      dynamicVariables: body.dynamicVariables
    });

    return ok(result, 201);
  } catch (error) {
    return fail(error);
  }
}
