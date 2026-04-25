import { createSupabaseServerClient } from "@/lib/auth/supabase-server";
import { isInternalAdminEmail } from "@/lib/auth/internal-admin";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export async function Topbar() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const isAdmin = isInternalAdminEmail(user?.email);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/85 px-4 backdrop-blur lg:px-8">
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Voice Agent SaaS</p>
        <p className="text-sm font-semibold">Operations Console</p>
      </div>
      <form action="/api/auth/sign-out" method="post" className="flex items-center gap-3">
        {isAdmin ? (
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin">Admin</Link>
          </Button>
        ) : null}
        <span className="hidden text-sm text-muted-foreground md:inline">{user?.email ?? "anonymous"}</span>
        <Button variant="secondary" size="sm" type="submit">
          Sign out
        </Button>
      </form>
    </header>
  );
}
