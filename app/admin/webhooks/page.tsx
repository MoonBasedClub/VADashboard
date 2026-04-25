import { PageTransition } from "@/components/layout/page-transition";
import { AdminWebhooksPanel } from "@/components/admin/admin-webhooks-panel";

export default function AdminWebhooksPage() {
  return (
    <PageTransition>
      <AdminWebhooksPanel />
    </PageTransition>
  );
}
