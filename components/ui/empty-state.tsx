import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  className,
  action
}: {
  title: string;
  description: string;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <div className={cn("rounded-xl border border-dashed border-border-strong/70 bg-secondary/35 p-6 text-center", className)}>
      <div className="mx-auto max-w-md space-y-2">
        <p className="text-base font-semibold tracking-[-0.03em] text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
