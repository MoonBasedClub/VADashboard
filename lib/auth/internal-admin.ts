import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/auth/supabase-server";
import { AppError } from "@/lib/http/errors";

export function getInternalAdminEmails() {
  return (process.env.INTERNAL_ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isInternalAdminEmail(email?: string | null) {
  if (!email) {
    return false;
  }

  return getInternalAdminEmails().includes(email.toLowerCase());
}

export async function requireInternalAdminApiUser() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    throw new AppError("UNAUTHORIZED", "You must be logged in", 401);
  }

  if (!isInternalAdminEmail(user.email)) {
    throw new AppError("FORBIDDEN", "Admin access required", 403);
  }

  return user;
}

export async function requireInternalAdminPageSession() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  if (!isInternalAdminEmail(user.email)) {
    redirect("/dashboard");
  }

  return user;
}
