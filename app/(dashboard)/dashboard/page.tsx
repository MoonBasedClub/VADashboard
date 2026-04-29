import { BentoMetrics } from "@/components/layout/bento-metrics";
import { SectionHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/layout/page-transition";

export default function DashboardPage() {
  return (
    <PageTransition>
      <div className="page-stack">
        <SectionHeading
          eyebrow="Overview"
          title="Operational Snapshot"
          description="Track live pipeline health, call conversion signals, and the next actions that need attention."
        />
        <BentoMetrics />
        <section className="grid gap-4 lg:grid-cols-3">
          <Card variant="interactive" className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Call Outcomes</CardTitle>
              <CardDescription>Track conversions and follow-up opportunities.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-border/70 bg-grid-fade p-5">
                <div className="grid gap-3 md:grid-cols-3">
                  <div className="panel-surface-subtle p-4">
                    <p className="eyebrow">Booked</p>
                    <p className="mt-2 text-xl font-semibold tracking-[-0.04em]">12 today</p>
                  </div>
                  <div className="panel-surface-subtle p-4">
                    <p className="eyebrow">Follow-up</p>
                    <p className="mt-2 text-xl font-semibold tracking-[-0.04em]">9 pending</p>
                  </div>
                  <div className="panel-surface-subtle p-4">
                    <p className="eyebrow">Escalations</p>
                    <p className="mt-2 text-xl font-semibold tracking-[-0.04em]">3 routed</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card variant="interactive">
            <CardHeader>
              <CardTitle>Lead Funnel</CardTitle>
              <CardDescription>New, qualified, and booked trends.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                ["New", "42"],
                ["Qualified", "18"],
                ["Booked", "11"]
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-lg border border-border/70 bg-secondary/35 px-4 py-3">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="text-lg font-semibold tracking-[-0.03em]">{value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </div>
    </PageTransition>
  );
}
