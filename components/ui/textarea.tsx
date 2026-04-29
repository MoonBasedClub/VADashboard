import * as React from "react";

import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-[96px] w-full rounded-md border border-input bg-card/84 px-3 py-2 text-sm text-foreground shadow-xs transition-all duration-base ease-standard placeholder:text-muted-foreground focus-visible:border-primary",
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";
