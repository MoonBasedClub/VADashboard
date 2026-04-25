import { PageTransition } from "@/components/layout/page-transition";
import { AdminOrganizationDetail } from "@/components/admin/admin-organization-detail";

export default function AdminOrganizationDetailPage({ params }: { params: { id: string } }) {
  return (
    <PageTransition>
      <AdminOrganizationDetail organizationId={params.id} />
    </PageTransition>
  );
}
