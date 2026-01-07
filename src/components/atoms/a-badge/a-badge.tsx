import { cva } from "class-variance-authority";
import * as React from "react";

import type { ABadgeProps } from "./a-badge.types";

import { Slot } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  `inline-flex items-center justify-center border w-fit whitespace-nowrap shrink-0 transition-[color,box-shadow] overflow-hidden [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive`,
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "border-transparent bg-destructive text-white [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline: "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        success: "border-transparent bg-green-600 text-white [a&]:hover:bg-green-700",
        warning: "border-transparent bg-yellow-600 text-white [a&]:hover:bg-yellow-700",
        info: "border-transparent bg-blue-600 text-white [a&]:hover:bg-blue-700",
      },
      size: {
        xl: "px-1 py-[3px] text-sm font-medium gap-1.5 [&_svg:not([class*='size-'])]:size-4! leading-[18px]",
        lg: "px-2 py-0.5 text-xs font-medium gap-1 [&_svg:not([class*='size-'])]:size-3.5! leading-[18px]",
        md: "px-1.5 py-0.5 text-[10px] font-medium gap-0.5 [&_svg:not([class*='size-'])]:size-3! leading-[18px]",
        sm: "px-1 py-[3px] text-sm font-medium gap-1 [&_svg:not([class*='size-'])]:size-3! leading-[18px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "xl",
    },
  },
);

/**
 * ABadge
 *
 * Enhanced badge component with variant and size support.
 */
export const ABadge = React.forwardRef<HTMLSpanElement, ABadgeProps>(
  ({ className, variant, size, asChild, ...props }, ref) => {
    const Comp = asChild ? Slot : "span";
    return (
      <Comp
        ref={ref}
        data-slot="badge"
        className={cn(badgeVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);

ABadge.displayName = "ABadge";
