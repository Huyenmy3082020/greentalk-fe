import { cva } from "class-variance-authority";
import * as React from "react";

import type { ATextareaProps } from "./a-textarea.types";

import { cn } from "@/lib/utils";

export const textareaVariants = cva(
  "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content w-full rounded-md border bg-transparent shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "",
        ghost: "border-transparent shadow-none",
      },
      size: {
        sm: "px-2 py-1.5 text-xs min-h-12",
        default: "px-3 py-2 text-sm min-h-16",
        lg: "px-4 py-3 text-base min-h-20",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

/**
 * ATextarea
 *
 * Enhanced textarea component with variant and size support.
 */
export const ATextarea = React.forwardRef<HTMLTextAreaElement, ATextareaProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        data-slot="textarea"
        className={cn(textareaVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);

ATextarea.displayName = "ATextarea";
