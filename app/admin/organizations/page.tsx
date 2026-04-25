import { PageTransition } from "@/components/layout/page-transition";
import { AdminOrganizationsTable } from "@/components/admin/admin-organizations-table";

export default function AdminOrganizationsPage() {
  return (
    <PageTransition>
      <AdminOrganizationsTable />
    </PageTransition>
  );
}
