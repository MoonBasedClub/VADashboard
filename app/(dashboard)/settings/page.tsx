import Link from "next/link";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageTransition } from "@/components/layout/page-transition";

export default function SettingsPage() {
  return (
    <PageTransition>
      <div className="page-stack">
        <SectionHeading
          eyebrow="Settings"
          title="Workspace Configuration"
          description="Manage subscription, team access, and the core voice agent behavior that powers your customer-facing calls."
        />
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <CardHeader>
              <CardTitle>Voice Agent Prompt</CardTitle>
              <CardDescription>Edit template behavior in the dedicated focus-mode editor.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-border/70 bg-grid-fade p-5">
                <p className="text-sm text-muted-foreground">
                  Use focus mode when you need longer prompt work, routing instructions, qualification logic, or booking behavior changes.
                </p>
                <Button variant="outline" size="sm" className="mt-4" asChild>
                  <Link href="/agent-template">Open Focus Mode</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
          <EmptyState
            title="Team and billing panels are ready for the redesign"
            description="The new system now provides the shared visual foundation. These configuration areas can be expanded next without reworking the primitives again."
          />
        </div>
      </div>
    </PageTransition>
  );
}
