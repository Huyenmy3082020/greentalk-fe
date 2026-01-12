import { cva } from "class-variance-authority";
import * as React from "react";

import { AFieldLabel } from "../a-field/a-field-label";

import type { AInputProps } from "./a-input.types";

import { cn } from "@/lib/utils";

export const inputVariants = cva(
  [
    "tracking-6",
    "hover:border-ring",
    "file:text-foreground placeholder:text-muted-foreground",
    "selection:bg-primary selection:text-primary-foreground",
    "dark:bg-input/30 border-input",
    "w-full min-w-0 rounded-md border bg-transparent",
    "py-1 shadow-xs",
    "transition-[color,box-shadow] outline-none",
    "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-input",
    "md:text-sm",
    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[2px]",
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    "aria-invalid:border-destructive",
  ].join(" "),
  {
    variants: {
      variant: {
        md: "h-9 px-3 text-sm file:pe-3 file:me-3",
        sm: "h-8 px-2.5 text-xs file:pe-2.5 file:me-2.5",
        lg: "h-10 px-4 text-base file:pe-4 file:me-4",
        xl: "h-11 px-4 text-base  file:pe-4 file:me-4",
      },
    },
    defaultVariants: {
      variant: "xl",
    },
  },
);

/**
 * AInput
 *
 * Text input with:
 * - Size variants driven by `inputVariants`
 * - Optional floating label and required indicator
 * - Full-width layout and accessible label association
 */
export const AInput = React.forwardRef<HTMLInputElement, AInputProps>(
  ({ id, className, variant, label, classNames, required, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? (label ? generatedId : undefined);

    return (
      <div className={cn("relative w-full group mt-2.5", classNames?.wrapper)}>
        {label && (
          <AFieldLabel
            htmlFor={id}
            required={required}
            label={label}
            className={cn(
              "transition-colors",
              "group-focus-within:text-primary",
              "group-has-aria-invalid:text-destructive",
              "group-hover:text-primary",
              "group-has-[input[aria-invalid=true]:hover]:text-destructive",
              "in-data-[slot=card]:bg-card",
              "group-has-disabled:text-muted-foreground group-has-disabled:cursor-not-allowed",
              classNames?.label,
            )}
          />
        )}
        <input
          ref={ref}
          id={inputId}
          data-slot="a-input"
          className={cn(inputVariants({ variant }), className)}
          {...props}
        />
      </div>
    );
  },
);

AInput.displayName = "AInput";
