import { redirect } from "next/navigation";

import { requireDashboardSession, requireSessionContext } from "@/lib/auth/session";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Topbar } from "@/components/layout/topbar";
import { onboardingService } from "@/services/onboarding/onboarding.service";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireDashboardSession();
  const session = await requireSessionContext();
  const completed = await onboardingService.isCompleted(session.organizationId);

  if (!completed) {
    redirect("/welcome");
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <AppSidebar />
        <div className="flex min-h-screen flex-1 flex-col">
          <Topbar />
          <main className="flex-1 px-4 py-6 lg:px-8">
            <div className="page-stack">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
