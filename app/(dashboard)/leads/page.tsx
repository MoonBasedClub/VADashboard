import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/layout/page-transition";

const sampleLeads = [
  { name: "Alex Harper", service: "Emergency Plumbing", revenue: "$1,200", status: "new" },
  { name: "Nina Brooks", service: "HVAC Tune-up", revenue: "$580", status: "qualified" },
  { name: "Jordan Lane", service: "Roof Inspection", revenue: "$2,600", status: "booked" }
];

export default function LeadsPage() {
  return (
    <PageTransition>
      <Card>
        <CardHeader>
          <CardTitle>Leads</CardTitle>
          <CardDescription>Structured leads extracted from calls and follow-up statuses.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {sampleLeads.map((lead) => (
            <div key={lead.name} className="grid gap-2 rounded-md border p-4 md:grid-cols-4 md:items-center">
              <p className="font-medium">{lead.name}</p>
              <p className="text-sm text-muted-foreground">{lead.service}</p>
              <p className="text-sm font-semibold text-primary">{lead.revenue}</p>
              <Badge variant={lead.status === "booked" ? "success" : "muted"}>{lead.status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
