export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { createSupabaseServerClient } from "@/lib/auth/supabase-server";
import { AdminWebhookListQuerySchema } from "@/lib/validation/routes";
import { adminService } from "@/services/admin/admin.service";
import { adminWebhookService } from "@/services/admin/admin-webhook.service";

export async function GET(request: Request) {
  try {
    const supabase = createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    adminService.assertAdmin(user?.email);

    const url = new URL(request.url);
    const parsed = AdminWebhookListQuerySchema.parse({
      provider: url.searchParams.get("provider") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined
    });

    const deliveries = await adminWebhookService.listDeliveries(parsed);
    return ok(deliveries);
  } catch (error) {
    return fail(error);
  }
}
