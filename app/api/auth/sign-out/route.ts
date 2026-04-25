export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/auth/supabase-server";

export async function POST(request: Request) {
  const supabase = createSupabaseServerClient();
  await supabase.auth.signOut();

  return NextResponse.redirect(new URL("/sign-in", request.url));
}
