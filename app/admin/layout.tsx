import { requireInternalAdminPageSession } from "@/lib/auth/internal-admin";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireInternalAdminPageSession();

  return (
    <div className="min-h-screen bg-background">
      <div className="page-shell page-stack">
        <div className="space-y-3 border-b border-border/70 pb-5">
          <p className="eyebrow">Internal Admin</p>
          <h1 className="section-title">Operations Console</h1>
          <AdminNav />
        </div>
        {children}
      </div>
    </div>
  );
}
