export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { createSupabaseServerClient } from "@/lib/auth/supabase-server";
import { adminService } from "@/services/admin/admin.service";

export async function GET() {
  try {
    const supabase = createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    adminService.assertAdmin(user?.email);
    const organizations = await adminService.listOrganizations();

    return ok(organizations);
  } catch (error) {
    return fail(error);
  }
}
