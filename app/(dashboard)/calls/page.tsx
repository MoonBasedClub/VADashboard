import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/layout/page-transition";

const sampleCalls = [
  { id: "call-1", caller: "+1 (555) 200-1234", outcome: "qualified", duration: "03:21" },
  { id: "call-2", caller: "+1 (555) 987-4021", outcome: "booked", duration: "05:08" },
  { id: "call-3", caller: "+1 (555) 321-9987", outcome: "follow_up", duration: "02:40" }
];

export default function CallsPage() {
  return (
    <PageTransition>
      <Card>
        <CardHeader>
          <CardTitle>Calls</CardTitle>
          <CardDescription>Incoming calls, transcripts, recordings, and outcomes.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {sampleCalls.map((call) => (
            <div key={call.id} className="flex items-center justify-between rounded-md border p-4">
              <div>
                <p className="font-medium">{call.caller}</p>
                <p className="text-sm text-muted-foreground">Duration: {call.duration}</p>
              </div>
              <Badge variant={call.outcome === "booked" ? "success" : "default"}>{call.outcome.replace("_", " ")}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
