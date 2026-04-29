import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageTransition } from "@/components/layout/page-transition";

export default function AnalyticsPage() {
  return (
    <PageTransition>
      <div className="page-stack">
        <SectionHeading
          eyebrow="Analytics"
          title="Revenue and Conversion Trends"
          description="Use the system-wide view to understand call volume, lead quality, and projected revenue movement."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          <Card variant="interactive">
            <CardHeader>
              <CardTitle>Calls vs Leads</CardTitle>
              <CardDescription>Daily trend for pipeline health.</CardDescription>
            </CardHeader>
            <CardContent className="rounded-xl border border-border/70 bg-grid-fade p-5">
              <div className="space-y-3">
                <p className="eyebrow">7-day trend</p>
                <p className="text-3xl font-semibold tracking-[-0.05em]">+14.2%</p>
                <p className="text-sm text-muted-foreground">Lead capture is outpacing call growth, which suggests qualification flow is improving.</p>
              </div>
            </CardContent>
          </Card>
          <Card variant="interactive">
            <CardHeader>
              <CardTitle>Estimated Revenue</CardTitle>
              <CardDescription>Projected revenue from captured leads.</CardDescription>
            </CardHeader>
            <CardContent className="rounded-xl border border-border/70 bg-secondary/35 p-5">
              <p className="eyebrow">Current window</p>
              <p className="mt-2 text-3xl font-semibold tracking-[-0.05em]">$21,400</p>
              <p className="mt-3 text-sm text-muted-foreground">Top contributing segment: emergency jobs converted from after-hours call flows.</p>
            </CardContent>
          </Card>
          <Card variant="interactive">
            <CardHeader>
              <CardTitle>Conversion Funnel</CardTitle>
              <CardDescription>New to qualified to booked.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                ["New", "100%"],
                ["Qualified", "43%"],
                ["Booked", "26%"]
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-lg border border-border/70 px-4 py-3">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="font-semibold">{value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
