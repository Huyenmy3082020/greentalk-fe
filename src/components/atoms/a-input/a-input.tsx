import { cva } from "class-variance-authority";
import * as React from "react";

import { AFieldLabel } from "../a-field/a-field-label";

import type { AInputProps } from "./a-input.types";

import { INPUT_CONSTANTS } from "@/lib/constants/input";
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
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100 disabled:hover:border-input",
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
 * - IME composition support for Vietnamese and other languages
 * - Strict maxLength enforcement even during IME composition
 */
export const AInput = React.forwardRef<HTMLInputElement, AInputProps>(
  (
    {
      id,
      className,
      variant,
      label,
      classNames,
      required,
      maxLength = INPUT_CONSTANTS.DEFAULT_SEARCH_MAX_LENGTH,
      onKeyDown,
      onChange,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? (label ? generatedId : undefined);
    const isComposingRef = React.useRef(false);

    /**
     * Track composition state for IME
     */
    const handleCompositionStart = () => {
      isComposingRef.current = true;
    };

    const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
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
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const currentValue = e.target.value;

      // If composing and exceeds maxLength, truncate
      if (maxLength && currentValue.length > maxLength) {
        // Only truncate if not currently composing to avoid breaking IME
        // During composition, we let it exceed temporarily and fix on compositionend
        if (!isComposingRef.current) {
          e.target.value = currentValue.slice(0, maxLength);
        }
      }

      // Call parent onChange
      onChange?.(e);
    };

    /**
     * Handle key down with IME composition support
     * Prevents form submission while composing Vietnamese/Chinese/Japanese/Korean
     */
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      // If composing (e.g., typing Vietnamese), prevent default behavior for Enter
      if (e.key === "Enter" && e.nativeEvent.isComposing) {
        e.preventDefault();
        return;
      }

      // Call parent onKeyDown if provided
      onKeyDown?.(e);
    };

    return (
      <div
        className={cn(
          "relative w-full group",
          {
            "mt-2.5": !!label,
          },
          classNames?.wrapper,
        )}
      >
        {label && (
          <AFieldLabel
            htmlFor={inputId}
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
          maxLength={maxLength}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          {...props}
        />
      </div>
    );
  },
);

AInput.displayName = "AInput";
