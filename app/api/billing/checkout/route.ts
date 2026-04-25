export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { requireSessionContext } from "@/lib/auth/session";
import { CheckoutSchema } from "@/lib/validation/routes";
import { billingService } from "@/services/billing/billing.service";
import { createSupabaseServerClient } from "@/lib/auth/supabase-server";

export async function POST(request: Request) {
  try {
    const session = await requireSessionContext();
    const body = CheckoutSchema.parse(await request.json());

    const supabase = createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    const checkout = await billingService.createCheckout({
      organizationId: session.organizationId,
      customerEmail: user?.email,
      planCode: body.planCode
    });

    return ok(checkout, 201);
  } catch (error) {
    return fail(error);
  }
}
