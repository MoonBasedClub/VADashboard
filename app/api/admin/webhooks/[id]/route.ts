export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { createSupabaseServerClient } from "@/lib/auth/supabase-server";
import { adminService } from "@/services/admin/admin.service";
import { adminWebhookService } from "@/services/admin/admin-webhook.service";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    adminService.assertAdmin(user?.email);
    const delivery = await adminWebhookService.getDelivery(params.id);
    return ok(delivery);
  } catch (error) {
    return fail(error);
  }
}
