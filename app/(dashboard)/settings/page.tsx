import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/layout/page-transition";

export default function SettingsPage() {
  return (
    <PageTransition>
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Manage subscription, team access, and voice agent templates.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border p-4">
            <p className="font-medium">Voice Agent Prompt</p>
            <p className="text-sm text-muted-foreground">Edit your template in focus mode.</p>
            <Button variant="outline" size="sm" className="mt-3" asChild>
              <Link href="/agent-template">Open Focus Mode</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  );
}
