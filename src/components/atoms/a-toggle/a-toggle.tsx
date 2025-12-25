import { cva } from "class-variance-authority";
import * as React from "react";

import type { AToggleProps } from "./a-toggle.types";

import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";

export const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-transparent hover:bg-muted hover:text-muted-foreground data-[state=on]:bg-accent data-[state=on]:text-accent-foreground",
        outline:
          "border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground data-[state=on]:bg-accent data-[state=on]:text-accent-foreground",
        solid:
          "bg-primary text-primary-foreground hover:bg-primary/90 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground data-[state=on]:bg-muted data-[state=on]:text-foreground",
      },
      size: {
        sm: "h-8 px-1.5 min-w-8 text-xs",
        default: "h-9 px-2 min-w-9",
        lg: "h-10 px-2.5 min-w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

/**
 * AToggle
 *
 * Enhanced toggle component with variant and size support.
 * Built on top of Radix UI Toggle primitive.
 */
export const AToggle = React.forwardRef<HTMLButtonElement, AToggleProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <Toggle
        ref={ref}
        data-slot="toggle"
        className={cn(toggleVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);

AToggle.displayName = "AToggle";
