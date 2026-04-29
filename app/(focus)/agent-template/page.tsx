import Link from "next/link";
import { Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Textarea } from "@/components/ui/textarea";

export default function AgentTemplatePage() {
  return (
    <main className="min-h-screen bg-background px-4 py-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <SectionHeading
          eyebrow="Focus Mode"
          title="Agent Template"
          description="Customize voice style, qualification flow, and booking behavior in a high-density editor built for iteration."
          actions={
            <Button variant="outline" size="sm" asChild>
              <Link href="/settings">Back to Settings</Link>
            </Button>
          }
        />
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border/70 bg-secondary/30">
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-primary/10 bg-primary/10 p-2 text-primary">
                <Wand2 className="h-4 w-4" />
              </div>
              <div>
                <CardTitle>Prompt Workspace</CardTitle>
                <CardDescription>Work in the system prompt directly, then save back into the operational template.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 p-0">
            <Textarea
              className="min-h-[460px] rounded-none border-0 bg-transparent px-6 py-5 font-mono text-sm shadow-none focus-visible:border-transparent"
              defaultValue="You are {{business_name}}'s phone assistant..."
            />
            <div className="flex flex-wrap gap-3 border-t border-border/70 px-6 py-4">
              <Button>Save Template</Button>
              <Button variant="secondary">Preview Voice Behavior</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
