import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/layout/page-transition";

export default function AnalyticsPage() {
  return (
    <PageTransition>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Calls vs Leads</CardTitle>
            <CardDescription>Daily trend for pipeline health.</CardDescription>
          </CardHeader>
          <CardContent className="h-56 rounded-md bg-grid" />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Estimated Revenue</CardTitle>
            <CardDescription>Projected revenue from captured leads.</CardDescription>
          </CardHeader>
          <CardContent className="h-56 rounded-md bg-grid" />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Conversion Funnel</CardTitle>
            <CardDescription>New to qualified to booked.</CardDescription>
          </CardHeader>
          <CardContent className="h-56 rounded-md bg-grid" />
        </Card>
      </div>
    </PageTransition>
  );
}
