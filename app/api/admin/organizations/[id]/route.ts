export const dynamic = "force-dynamic";

import { fail, ok } from "@/lib/http/response";
import { createSupabaseServerClient } from "@/lib/auth/supabase-server";
import { AdminUpdateOrgSchema } from "@/lib/validation/routes";
import { adminService } from "@/services/admin/admin.service";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    adminService.assertAdmin(user?.email);
    const organization = await adminService.getOrganization(params.id);
    return ok(organization);
  } catch (error) {
    return fail(error);
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    adminService.assertAdmin(user?.email);
    const body = AdminUpdateOrgSchema.parse(await request.json());

    const organization = await adminService.updateOrganization(params.id, body);
    return ok(organization);
  } catch (error) {
    return fail(error);
  }
}
