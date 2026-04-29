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
    <header className="sticky top-0 z-10 flex min-h-[4.5rem] items-center justify-between border-b border-border/70 bg-background/72 px-4 backdrop-blur lg:px-8">
      <div className="space-y-1">
        <p className="eyebrow">Voice Agent SaaS</p>
        <p className="text-sm font-semibold tracking-[-0.03em]">Operations Console</p>
      </div>
      <form action="/api/auth/sign-out" method="post" className="flex items-center gap-3">
        {isAdmin ? (
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin">Admin</Link>
          </Button>
        ) : null}
        <span className="hidden rounded-full border border-border bg-card/80 px-3 py-2 text-sm text-muted-foreground md:inline">
          {user?.email ?? "anonymous"}
        </span>
        <Button variant="secondary" size="sm" type="submit">
          Sign out
        </Button>
      </form>
    </header>
  );
}
