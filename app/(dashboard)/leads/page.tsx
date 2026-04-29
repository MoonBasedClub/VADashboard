import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageTransition } from "@/components/layout/page-transition";

const sampleLeads = [
  { name: "Alex Harper", service: "Emergency Plumbing", revenue: "$1,200", status: "new" },
  { name: "Nina Brooks", service: "HVAC Tune-up", revenue: "$580", status: "qualified" },
  { name: "Jordan Lane", service: "Roof Inspection", revenue: "$2,600", status: "booked" }
];

export default function LeadsPage() {
  return (
    <PageTransition>
      <div className="page-stack">
        <SectionHeading
          eyebrow="Leads"
          title="Qualified Opportunities"
          description="Structured lead records extracted from calls, ready for routing, follow-up, and revenue forecasting."
        />
        <Card>
          <CardHeader>
            <CardTitle>Lead Registry</CardTitle>
            <CardDescription>Prioritize opportunities by service type, expected revenue, and booking state.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {sampleLeads.map((lead) => (
              <div key={lead.name} className="grid gap-3 rounded-xl border border-border/70 bg-secondary/25 p-4 md:grid-cols-[1.2fr_1fr_auto_auto] md:items-center">
                <div>
                  <p className="font-medium tracking-[-0.02em]">{lead.name}</p>
                  <p className="text-sm text-muted-foreground">{lead.service}</p>
                </div>
                <p className="text-sm text-muted-foreground">Expected job value</p>
                <p className="text-sm font-semibold text-primary">{lead.revenue}</p>
                <Badge variant={lead.status === "booked" ? "success" : "muted"}>{lead.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
