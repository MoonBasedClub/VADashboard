import { ArrowUpRight, PhoneCall, TrendingUp, UserRoundCheck } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const cards = [
  { label: "Calls Today", value: "47", delta: "+12%", icon: PhoneCall },
  { label: "Qualified Leads", value: "18", delta: "+9%", icon: UserRoundCheck },
  { label: "Estimated Revenue", value: "$21,400", delta: "+15%", icon: TrendingUp }
];

export function BentoMetrics() {
  return (
    <section className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <Card key={card.label} variant="interactive" className="overflow-hidden border-primary/10">
            <CardHeader className="relative">
              <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-primary/0 via-primary/25 to-primary/0" />
              <CardTitle className="text-sm text-muted-foreground">{card.label}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-end justify-between">
              <div>
                <p className="metric-value">{card.value}</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-success">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  {card.delta}
                </p>
              </div>
              <div className="rounded-xl border border-primary/10 bg-primary/10 p-2.5 text-primary">
                <Icon className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
