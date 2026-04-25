import { redirect } from "next/navigation";

import { AppError } from "@/lib/http/errors";
import { createSupabaseServerClient } from "@/lib/auth/supabase-server";
import { orgService } from "@/services/org/org.service";

export type SessionContext = {
  userId: string;
  organizationId: string;
  role: "owner" | "admin" | "member";
};

export async function requireSessionContext(): Promise<SessionContext> {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    throw new AppError("UNAUTHORIZED", "You must be logged in", 401);
  }

  let membership = await orgService.resolveDefaultMembership(user.id);

  if (!membership) {
    await orgService.bootstrapOrganizationForUser({
      userId: user.id,
      businessName: user.user_metadata?.business_name
    });
    membership = await orgService.resolveDefaultMembership(user.id);
  }

  if (!membership) {
    throw new AppError("ORG_NOT_FOUND", "No organization found for user", 403);
  }

  return {
    userId: user.id,
    organizationId: membership.organizationId,
    role: membership.role
  };
}

export async function requireDashboardSession() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  return user;
}
