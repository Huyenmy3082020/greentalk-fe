import { cva } from "class-variance-authority";
import * as React from "react";

import { AFieldLabel } from "../a-field/a-field-label";

import type { ATextareaProps } from "./a-textarea.types";

import { INPUT_CONSTANTS } from "@/lib/constants/input";
import { cn } from "@/lib/utils";

export const textareaVariants = cva(
  [
    "tracking-6",
    "hover:border-ring",
    "placeholder:text-muted-foreground",
    "selection:bg-primary selection:text-primary-foreground",
    "dark:bg-input/30 border-input",
    "w-full min-w-0 rounded-md border bg-transparent",
    "shadow-xs",
    "transition-[color,box-shadow] outline-none",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100 disabled:hover:border-input",
    "md:text-sm",
    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[2px]",
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    "aria-invalid:border-destructive",
    "resize-y",
  ].join(" "),
  {
    variants: {
      variant: {
        sm: "px-2.5 py-2 text-xs min-h-20",
        md: "px-3 py-2 text-sm min-h-24",
        lg: "px-4 py-2.5 text-base min-h-28",
        xl: "px-4 py-2.5 text-base min-h-31.5",
      },
    },
    defaultVariants: {
      variant: "xl",
    },
  },
);

/**
 * ATextarea
 *
 * Textarea with:
 * - Size variants driven by `textareaVariants`
 * - Optional floating label and required indicator
 * - Full-width layout and accessible label association
 * - IME composition support for Vietnamese and other languages
 * - Strict maxLength enforcement even during IME composition
 */
export const ATextarea = React.forwardRef<HTMLTextAreaElement, ATextareaProps>(
  (
    {
      id,
      className,
      variant,
      label,
      classNames,
      required,
      maxLength = INPUT_CONSTANTS.DEFAULT_SEARCH_MAX_LENGTH,
      onChange,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const textareaId = id ?? (label ? generatedId : undefined);
    const isComposingRef = React.useRef(false);

    /**
     * Track composition state for IME
     */
    const handleCompositionStart = () => {
      isComposingRef.current = true;
    };

    const handleCompositionEnd = (e: React.CompositionEvent<HTMLTextAreaElement>) => {
      isComposingRef.current = false;

      // Enforce maxLength after composition ends
      if (maxLength && e.currentTarget.value.length > maxLength) {
        e.currentTarget.value = e.currentTarget.value.slice(0, maxLength);

        // Trigger onChange to sync with parent state
        const changeEvent = new Event("input", { bubbles: true });
        e.currentTarget.dispatchEvent(changeEvent);
      }
    };

    /**
     * Handle change with strict maxLength enforcement
     * This prevents exceeding maxLength during IME composition
     */
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const currentValue = e.target.value;

      // If exceeds maxLength, truncate (but don't break IME composition)
      if (maxLength && currentValue.length > maxLength) {
        if (!isComposingRef.current) {
          e.target.value = currentValue.slice(0, maxLength);
        }
      }

      onChange?.(e);
    };

    return (
      <div className={cn("relative w-full group mt-2.5", classNames?.wrapper)}>
        {label && (
          <AFieldLabel
            htmlFor={textareaId}
            required={required}
            label={label}
            className={cn(
              "transition-colors",
              "group-focus-within:text-primary",
              "group-has-aria-invalid:text-destructive",
              "group-hover:text-primary",
              "group-has-[textarea[aria-invalid=true]:hover]:text-destructive",
              "in-data-[slot=card]:bg-card",
              "group-has-disabled:text-muted-foreground group-has-disabled:cursor-not-allowed",
              classNames?.label,
            )}
          />
        )}
        <textarea
          ref={ref}
          id={textareaId}
          data-slot="a-textarea"
          className={cn(textareaVariants({ variant }), className)}
          maxLength={maxLength}
          onChange={handleChange}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          {...props}
        />
      </div>
    );
  },
);

ATextarea.displayName = "ATextarea";
