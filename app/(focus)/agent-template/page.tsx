import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default function AgentTemplatePage() {
  return (
    <main className="min-h-screen bg-background p-4 lg:p-8">
      <Card className="mx-auto max-w-5xl">
        <CardHeader>
          <CardTitle>Focus Mode: Agent Template</CardTitle>
          <CardDescription>Customize voice style, qualification flow, and booking behavior.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea className="min-h-[420px] font-mono text-sm" defaultValue="You are {{business_name}}'s phone assistant..." />
          <div className="flex gap-3">
            <Button>Save Template</Button>
            <Button variant="outline" asChild>
              <Link href="/settings">Back to Settings</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
