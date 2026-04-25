export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { webhookService } from "@/services/retell/webhook.service";

export async function POST(request: Request) {
  try {
    const signature = request.headers.get("x-retell-signature");
    const rawBody = await request.text();

    const result = await webhookService.handleRetellCallEvent(rawBody, signature);
    return ok(result, 202);
  } catch (error) {
    return fail(error);
  }
}
