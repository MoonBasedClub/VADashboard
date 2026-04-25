import { BentoMetrics } from "@/components/layout/bento-metrics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/layout/page-transition";

export default function DashboardPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <BentoMetrics />
        <section className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Call Outcomes</CardTitle>
              <CardDescription>Track conversions and follow-up opportunities.</CardDescription>
            </CardHeader>
            <CardContent className="h-56 rounded-md bg-grid" />
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Lead Funnel</CardTitle>
              <CardDescription>New, qualified, and booked trends.</CardDescription>
            </CardHeader>
            <CardContent className="h-56 rounded-md bg-grid" />
          </Card>
        </section>
      </div>
    </PageTransition>
  );
}
