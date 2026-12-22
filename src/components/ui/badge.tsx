import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  // DS02: every badge is a fully rounded pill (never a rounded rectangle).
  "inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full border px-2 text-xs [&_svg]:size-4 [&_svg]:shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "text-foreground",
        success: "border-badge-success-border bg-badge-success text-badge-success-fg",
        danger: "border-badge-danger-border bg-badge-danger text-badge-danger-fg",
        info: "border-badge-info-border bg-badge-info text-badge-info-fg",
        pending: "border-badge-pending-border bg-badge-pending text-badge-pending-fg",
        active: "border-primary bg-primary/20 text-primary",
        neutral: "border-badge-neutral-border bg-badge-neutral text-badge-neutral-fg",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
