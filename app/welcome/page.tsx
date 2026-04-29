import { redirect } from "next/navigation";

import { PageTransition } from "@/components/layout/page-transition";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { requireDashboardSession, requireSessionContext } from "@/lib/auth/session";
import { onboardingService } from "@/services/onboarding/onboarding.service";

export default async function WelcomePage() {
  await requireDashboardSession();
  const session = await requireSessionContext();
  const completed = await onboardingService.isCompleted(session.organizationId);

  if (completed) {
    redirect("/dashboard");
  }

  return (
    <PageTransition>
      <div className="mx-auto w-full max-w-5xl px-4 py-8 lg:px-6">
        <OnboardingWizard />
      </div>
    </PageTransition>
  );
}
