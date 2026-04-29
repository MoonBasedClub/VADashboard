import * as React from "react";

import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-md border border-input bg-card/84 px-3 py-2 text-sm text-foreground shadow-xs transition-all duration-base ease-standard placeholder:text-muted-foreground focus-visible:border-primary",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
