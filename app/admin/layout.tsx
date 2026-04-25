import { requireInternalAdminPageSession } from "@/lib/auth/internal-admin";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireInternalAdminPageSession();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 lg:px-8">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Internal Admin</p>
          <h1 className="text-2xl font-semibold">Operations Console</h1>
          <AdminNav />
        </div>
        {children}
      </div>
    </div>
  );
}
