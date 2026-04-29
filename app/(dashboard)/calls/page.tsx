import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageTransition } from "@/components/layout/page-transition";

const sampleCalls = [
  { id: "call-1", caller: "+1 (555) 200-1234", outcome: "qualified", duration: "03:21" },
  { id: "call-2", caller: "+1 (555) 987-4021", outcome: "booked", duration: "05:08" },
  { id: "call-3", caller: "+1 (555) 321-9987", outcome: "follow_up", duration: "02:40" }
];

export default function CallsPage() {
  return (
    <PageTransition>
      <div className="page-stack">
        <SectionHeading
          eyebrow="Calls"
          title="Live Conversation Outcomes"
          description="Review captured call outcomes, surface follow-up opportunities, and scan duration alongside qualification status."
        />
        <Card>
          <CardHeader>
            <CardTitle>Call Queue</CardTitle>
            <CardDescription>Incoming calls, transcripts, recordings, and outcome states.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {sampleCalls.map((call) => (
              <div key={call.id} className="flex flex-col gap-3 rounded-xl border border-border/70 bg-secondary/25 p-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1">
                  <p className="font-medium tracking-[-0.02em]">{call.caller}</p>
                  <p className="text-sm text-muted-foreground">Duration: {call.duration}</p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Outcome</p>
                  <Badge variant={call.outcome === "booked" ? "success" : "default"}>{call.outcome.replace("_", " ")}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
