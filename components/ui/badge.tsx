import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em]", {
  variants: {
    variant: {
      default: "border-primary/15 bg-primary/10 text-primary",
      success: "border-success/20 bg-success/12 text-success",
      warning: "border-warning/22 bg-warning/12 text-warning",
      danger: "border-destructive/20 bg-destructive/10 text-destructive",
      muted: "border-border bg-secondary/70 text-secondary-foreground"
    }
  },
  defaultVariants: {
    variant: "default"
  }
});

export function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
